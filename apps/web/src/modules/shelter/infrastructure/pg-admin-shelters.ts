import { randomUUID } from "node:crypto";
import type pg from "pg";
import type {
  AdminShelterRow,
  AdminShelterStore,
} from "../application/admin-shelters";

export function adminShelterStore(pool: pg.Pool): AdminShelterStore {
  return {
    async list() {
      const result = await pool.query<AdminShelterRow>(
        `SELECT id, name, COALESCE(public_phone,'') AS phone,
                COALESCE(public_email,'') AS email, COALESCE(address,'') AS address,
                accepts_intake AS "acceptsIntake"
           FROM shelters ORDER BY lower(name), id`,
      );
      return result.rows;
    },
    async create(name) {
      const id = randomUUID();
      await pool.query("INSERT INTO shelters (id, name) VALUES ($1, $2)", [
        id,
        name,
      ]);
      return id;
    },
    async rename(id, name) {
      const result = await pool.query(
        "UPDATE shelters SET name=$2, profile_revision=profile_revision+1, profile_updated_at=now() WHERE id=$1",
        [id, name],
      );
      return result.rowCount === 1;
    },
  };
}
