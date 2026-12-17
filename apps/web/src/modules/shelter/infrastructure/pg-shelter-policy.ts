import type pg from "pg";
import type { PolicyTopic } from "../domain/policy";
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
              WHERE shelter_id = $1 AND topic=$2 ORDER BY version DESC LIMIT 1`;

const toPolicy = (row: Row): ShelterPolicy => ({
  versionId: row.id,
  version: row.version,
  content: row.content,
});

export class PgShelterPolicyReader implements ShelterPolicyReader {
  constructor(private readonly pool: pg.Pool) {}

  async lock(tx: Tx, shelterId: string) {
    const r = await clientOf(tx).query(
      "SELECT id FROM shelters WHERE id=$1 FOR UPDATE",
      [shelterId],
    );
    return r.rowCount === 1;
  }

  async append(
    tx: Tx,
    id: string,
    topic: PolicyTopic,
    version: number,
    content: string,
    actorId: string,
  ) {
    const r = await clientOf(tx).query<Row>(
      `INSERT INTO shelter_policy_versions (shelter_id,topic,version,content,published_by)
     VALUES ($1,$2,$3,$4,$5) RETURNING id,version,content`,
      [id, topic, version, content, actorId],
    );
    return toPolicy(r.rows[0]!);
  }

  async current(
    tx: Tx,
    shelterId: string,
    topic: PolicyTopic = "adoption",
  ): Promise<ShelterPolicy | null> {
    // Keep the policy stable until submission commits. Read after any waiting publisher.
    await clientOf(tx).query("SELECT id FROM shelters WHERE id=$1 FOR SHARE", [
      shelterId,
    ]);
    const r = await clientOf(tx).query<Row>(SQL, [shelterId, topic]);
    return r.rows[0] ? toPolicy(r.rows[0]) : null;
  }

  async currentOf(
    shelterId: string,
    topic: PolicyTopic = "adoption",
  ): Promise<ShelterPolicy | null> {
    const r = await this.pool.query<Row>(SQL, [shelterId, topic]);
    return r.rows[0] ? toPolicy(r.rows[0]) : null;
  }
}
