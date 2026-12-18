import { createHash, randomBytes } from "node:crypto";
import type pg from "pg";
import { isUniqueViolation } from "../../../shared/db/transaction";
import type {
  MembershipReader,
  PasswordHasher,
  SessionRepository,
  SessionTokens,
  UserRecord,
  UserRepository,
} from "../application/ports";
import { hashPassword, verifyPassword } from "./password-hash.mjs";

export const scryptHasher: PasswordHasher = {
  hash: hashPassword,
  verify: verifyPassword,
};

const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex");

/** 32 random bytes as the token; only its SHA-256 is stored. */
export const sessionTokens: SessionTokens = {
  generate() {
    const token = randomBytes(32).toString("base64url");
    return { token, hash: sha256(token) };
  },
  hashOf: sha256,
};

interface UserRow {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
  role: "User" | "Staff" | "Admin";
  status: "Active" | "Disabled";
}

const toUser = (row: UserRow): UserRecord => ({
  id: row.id,
  email: row.email,
  displayName: row.display_name,
  passwordHash: row.password_hash,
  role: row.role,
  status: row.status,
});

const USER_COLUMNS = "id, email, display_name, password_hash, role, status";

export class PgUserRepository implements UserRepository {
  constructor(private readonly pool: pg.Pool) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    const r = await this.pool.query<UserRow>(
      `SELECT ${USER_COLUMNS} FROM users WHERE lower(email) = lower($1)`,
      [email],
    );
    return r.rows[0] ? toUser(r.rows[0]) : null;
  }

  async findById(id: string): Promise<UserRecord | null> {
    const r = await this.pool.query<UserRow>(
      `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
      [id],
    );
    return r.rows[0] ? toUser(r.rows[0]) : null;
  }

  async insertUser(input: {
    email: string;
    displayName: string;
    passwordHash: string;
  }): Promise<{ id: string } | null> {
    try {
      const r = await this.pool.query<{ id: string }>(
        `INSERT INTO users (email, display_name, password_hash, role)
         VALUES ($1, $2, $3, 'User') RETURNING id`,
        [input.email, input.displayName, input.passwordHash],
      );
      return { id: r.rows[0]!.id };
    } catch (error) {
      if (isUniqueViolation(error, "users_email_lower_key")) return null;
      throw error;
    }
  }
}

export class PgSessionRepository implements SessionRepository {
  constructor(private readonly pool: pg.Pool) {}

  async create(input: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
  }): Promise<void> {
    await this.pool.query(
      "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
      [input.tokenHash, input.userId, input.expiresAt],
    );
  }

  async findActive(
    tokenHash: string,
    now: Date,
  ): Promise<{ userId: string } | null> {
    const r = await this.pool.query<{ user_id: string }>(
      "SELECT user_id FROM sessions WHERE token_hash = $1 AND expires_at > $2",
      [tokenHash, now],
    );
    return r.rows[0] ? { userId: r.rows[0].user_id } : null;
  }

  async delete(tokenHash: string): Promise<void> {
    await this.pool.query("DELETE FROM sessions WHERE token_hash = $1", [
      tokenHash,
    ]);
  }
}

export class PgMembershipReader implements MembershipReader {
  constructor(private readonly pool: pg.Pool) {}

  async activeShelterIds(userId: string): Promise<string[]> {
    const r = await this.pool.query<{ shelter_id: string }>(
      `SELECT shelter_id FROM staff_memberships
        WHERE user_id = $1 AND revoked_at IS NULL ORDER BY shelter_id`,
      [userId],
    );
    return r.rows.map((row) => row.shelter_id);
  }
}
