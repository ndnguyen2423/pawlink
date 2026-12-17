import type pg from "pg";
import type { ShelterDirectory } from "../application/guidance";

export class PgShelterDirectory implements ShelterDirectory {
  constructor(private readonly pool: pg.Pool) {}
  async list() {
    const result = await this.pool.query<{ id: string; name: string }>(
      "SELECT id,name FROM shelters ORDER BY name,id",
    );
    return result.rows;
  }
}
