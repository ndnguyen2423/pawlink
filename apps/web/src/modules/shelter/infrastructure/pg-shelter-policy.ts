import type pg from "pg";
import { clientOf, type Tx } from "../../../shared/db/transaction";
import type {
  ShelterPolicy,
  ShelterPolicyReader,
} from "../application/contracts";

interface Row {
  id: string;
  version: number;
  content: string;
}

const SQL = `SELECT id, version, content FROM shelter_policy_versions
              WHERE shelter_id = $1 ORDER BY version DESC LIMIT 1`;

const toPolicy = (row: Row): ShelterPolicy => ({
  versionId: row.id,
  version: row.version,
  content: row.content,
});

export class PgShelterPolicyReader implements ShelterPolicyReader {
  constructor(private readonly pool: pg.Pool) {}

  async current(tx: Tx, shelterId: string): Promise<ShelterPolicy | null> {
    const r = await clientOf(tx).query<Row>(SQL, [shelterId]);
    return r.rows[0] ? toPolicy(r.rows[0]) : null;
  }

  async currentOf(shelterId: string): Promise<ShelterPolicy | null> {
    const r = await this.pool.query<Row>(SQL, [shelterId]);
    return r.rows[0] ? toPolicy(r.rows[0]) : null;
  }
}
