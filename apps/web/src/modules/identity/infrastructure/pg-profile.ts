import type pg from "pg";
import type { ProfileStore, Profile } from "../application/profile";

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
