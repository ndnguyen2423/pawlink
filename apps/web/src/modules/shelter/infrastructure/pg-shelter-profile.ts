import type pg from "pg";
import type {
  ShelterProfile,
  ShelterProfileReader,
} from "../application/contracts";

export class PgShelterProfileReader implements ShelterProfileReader {
  constructor(private readonly pool: pg.Pool) {}

  async profile(shelterId: string): Promise<ShelterProfile | null> {
    const r = await this.pool.query<{
      id: string;
      name: string;
      timezone: string;
    }>("SELECT id, name, timezone FROM shelters WHERE id = $1", [shelterId]);
    const row = r.rows[0];
    return row
      ? { shelterId: row.id, name: row.name, timezone: row.timezone }
      : null;
  }
}
