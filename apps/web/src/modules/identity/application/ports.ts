import type { Role } from "../domain/actor";

export interface UserRecord {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  role: Role;
  status: "Active" | "Disabled";
}

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
  /** Inserts a User-role account. Returns null when the email is already taken. */
  insertUser(input: {
    email: string;
    displayName: string;
    passwordHash: string;
  }): Promise<{ id: string } | null>;
}

export interface SessionRepository {
  create(input: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
  }): Promise<void>;
  /** The user id of an unexpired session, or null. */
  findActive(tokenHash: string, now: Date): Promise<{ userId: string } | null>;
  delete(tokenHash: string): Promise<void>;
}

export interface MembershipReader {
  /** Shelter ids of the user's active (not revoked) staff memberships. */
  activeShelterIds(userId: string): Promise<string[]>;
}

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(password: string, stored: string): Promise<boolean>;
}

export interface SessionTokens {
  /** A fresh random token and the hash that is stored instead of it. */
  generate(): { token: string; hash: string };
  hashOf(token: string): string;
}

export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
