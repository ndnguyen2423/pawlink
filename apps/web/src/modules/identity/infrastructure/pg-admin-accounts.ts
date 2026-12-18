import type pg from "pg";
import { isUniqueViolation } from "../../../shared/db/transaction";
import type {
  AdminAccountStore,
  AdminUserRow,
} from "../application/admin-accounts";

const FOREIGN_KEY_VIOLATION = "23503";
const isForeignKeyViolation = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  (error as { code?: string }).code === FOREIGN_KEY_VIOLATION;

export function adminAccountStore(pool: pg.Pool): AdminAccountStore {
  return {
    async list() {
      const result = await pool.query<AdminUserRow>(
        `SELECT u.id, u.email, u.display_name AS "displayName", u.role, u.status,
                u.created_at AS "createdAt",
                COALESCE(array_agg(m.shelter_id::text ORDER BY m.created_at)
                  FILTER (WHERE m.id IS NOT NULL), '{}') AS "shelterIds"
           FROM users u
           LEFT JOIN staff_memberships m ON m.user_id = u.id AND m.revoked_at IS NULL
          GROUP BY u.id
          ORDER BY (u.role = 'Admin') DESC, u.role, lower(u.display_name), u.id`,
      );
      return result.rows;
    },

    async setStatus(userId, status) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const updated = await client.query(
          "UPDATE users SET status=$2 WHERE id=$1 AND role IN ('User','Staff')",
          [userId, status],
        );
        if (updated.rowCount !== 1) {
          await client.query("ROLLBACK");
          return false;
        }
        // A disabled account loses its sessions at once.
        if (status === "Disabled")
          await client.query("DELETE FROM sessions WHERE user_id=$1", [userId]);
        await client.query("COMMIT");
        return true;
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    },

    async createStaff(input) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const user = await client.query<{ id: string }>(
          `INSERT INTO users (email, display_name, password_hash, role)
           VALUES ($1, $2, $3, 'Staff') RETURNING id`,
          [input.email, input.displayName, input.passwordHash],
        );
        await client.query(
          "INSERT INTO staff_memberships (user_id, shelter_id) VALUES ($1, $2)",
          [user.rows[0]!.id, input.shelterId],
        );
        await client.query("COMMIT");
        return "created";
      } catch (error) {
        await client.query("ROLLBACK");
        if (isUniqueViolation(error)) return "email_taken";
        if (isForeignKeyViolation(error)) return "no_shelter";
        throw error;
      } finally {
        client.release();
      }
    },

    async addMembership(userId, shelterId) {
      const user = await pool.query(
        "SELECT 1 FROM users WHERE id=$1 AND role='Staff'",
        [userId],
      );
      if (user.rowCount !== 1) return "not_staff";
      try {
        await pool.query(
          "INSERT INTO staff_memberships (user_id, shelter_id) VALUES ($1, $2)",
          [userId, shelterId],
        );
        return "added";
      } catch (error) {
        if (isUniqueViolation(error)) return "exists";
        if (isForeignKeyViolation(error)) return "no_shelter";
        throw error;
      }
    },

    async revokeMembership(userId, shelterId) {
      const result = await pool.query(
        `UPDATE staff_memberships SET revoked_at = now()
          WHERE user_id=$1 AND shelter_id=$2 AND revoked_at IS NULL`,
        [userId, shelterId],
      );
      return result.rowCount === 1;
    },
  };
}
