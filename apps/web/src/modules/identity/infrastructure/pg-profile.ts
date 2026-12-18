import type pg from "pg";
import type { ProfileStore, Profile } from "../application/profile";
import type { PasswordStore } from "../application/change-password";

const activeUser = " WHERE id=$1 AND role='User' AND status='Active'";
export function profileStore(pool: pg.Pool): ProfileStore {
  return {
    async read(id) {
      const result = await pool.query<Profile>(
        'SELECT email,display_name AS "displayName" FROM users' + activeUser,
        [id],
      );
      return result.rows[0] ?? null;
    },
    async save(id, name) {
      const result = await pool.query(
        "UPDATE users SET display_name=$2" + activeUser,
        [id, name],
      );
      return result.rowCount === 1;
    },
  };
}

export function passwordStore(pool: pg.Pool): PasswordStore {
  return {
    async hashOf(id) {
      const result = await pool.query<{ hash: string }>(
        "SELECT password_hash AS hash FROM users" + activeUser,
        [id],
      );
      return result.rows[0]?.hash ?? null;
    },
    async replace(id, hash, keepTokenHash) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const updated = await client.query(
          "UPDATE users SET password_hash=$2" + activeUser,
          [id, hash],
        );
        if (updated.rowCount !== 1) {
          await client.query("ROLLBACK");
          return false;
        }
        await client.query(
          "DELETE FROM sessions WHERE user_id=$1 AND ($2::text IS NULL OR token_hash<>$2)",
          [id, keepTokenHash ?? null],
        );
        await client.query("COMMIT");
        return true;
      } catch (error) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw error;
      } finally {
        client.release();
      }
    },
  };
}
