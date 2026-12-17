import type pg from "pg";
import type { ProfileStore, StaffProfile } from "../application/profiles";
import type { PublicDetails } from "../domain/profile";

export class PgProfiles implements ProfileStore {
  constructor(private readonly pool: pg.Pool) {}
  async list(ids: readonly string[]) {
    const r = await this.pool.query<{ id: string; name: string }>(
      "SELECT id, name FROM shelters WHERE id = ANY($1::uuid[]) ORDER BY name, id",
      [ids],
    );
    return r.rows;
  }
  async read(id: string) {
    const r = await this.pool.query<StaffProfile>(
      `SELECT id, name, accepts_intake AS "acceptsIntake", profile_revision AS revision,
         COALESCE(public_email,'') AS email, COALESCE(public_phone,'') AS phone,
         COALESCE(address,'') AS address, COALESCE(introduction,'') AS introduction,
         COALESCE(opening_hours,'') AS hours
    FROM shelters WHERE id = $1`,
      [id],
    );
    return r.rows[0] ?? null;
  }
  async update(
    id: string,
    revision: number,
    v: PublicDetails,
    actorId: string,
  ) {
    const r = await this.pool.query(
      `UPDATE shelters SET name=$3, public_phone=$4, public_email=$5, address=$6,
        introduction=$7, opening_hours=$8, profile_revision=profile_revision+1,
        profile_updated_by=$9, profile_updated_at=now()
    WHERE id=$1 AND profile_revision=$2`,
      [
        id,
        revision,
        v.name,
        v.phone || null,
        v.email || null,
        v.address,
        v.introduction || null,
        v.hours || null,
        actorId,
      ],
    );
    return r.rowCount === 1;
  }
}
