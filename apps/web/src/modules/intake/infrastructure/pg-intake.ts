import type pg from "pg";
import { clientOf, type Tx } from "../../../shared/db/transaction";
import type { Actor } from "../../identity/application/contracts";
import { isStaffOf } from "../../identity/application/contracts";
import type {
  IntakeForAppointment,
  IntakeGateway,
} from "../application/contracts";
import type {
  IntakeDetail,
  IntakeListItem,
  IntakeReader,
  IntakeRecord,
  IntakeRepository,
} from "../application/ports";
import type { IntakeStatus } from "../domain/status";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface Row {
  id: string;
  user_id: string;
  shelter_id: string;
  kind: IntakeRecord["kind"];
  status: IntakeStatus;
  animal_name: string;
  species: IntakeRecord["species"];
  description: string | null;
  simulated: boolean;
  status_reason: string | null;
  received_at: Date | null;
  received_by: string | null;
  created_at: Date;
}

const toRecord = (r: Row): IntakeRecord => ({
  id: r.id,
  userId: r.user_id,
  shelterId: r.shelter_id,
  kind: r.kind,
  status: r.status,
  animalName: r.animal_name,
  species: r.species,
  description: r.description,
  simulated: r.simulated,
  statusReason: r.status_reason,
  receivedAt: r.received_at,
  receivedBy: r.received_by,
  createdAt: r.created_at,
});

const COLUMNS = `id, user_id, shelter_id, kind, status, animal_name, species, description,
  simulated, status_reason, received_at, received_by, created_at`;

export class PgIntakeRepository implements IntakeRepository {
  async lockById(tx: Tx, id: string) {
    if (!UUID.test(id)) return null;
    const r = await clientOf(tx).query<Row>(
      `SELECT ${COLUMNS} FROM intake_requests WHERE id = $1 FOR UPDATE`,
      [id],
    );
    return r.rows[0] ? toRecord(r.rows[0]) : null;
  }

  async updateStatus(
    tx: Tx,
    id: string,
    expected: IntakeStatus,
    to: IntakeStatus,
    extra: { reason?: string | null; receivedBy?: string | null },
  ) {
    const received = to === "Received";
    const r = await clientOf(tx).query(
      `UPDATE intake_requests
          SET status = $3, status_reason = $4,
              received_at = CASE WHEN $5 THEN now() ELSE received_at END,
              received_by = CASE WHEN $5 THEN $6::uuid ELSE received_by END,
              updated_at = now()
        WHERE id = $1 AND status = $2`,
      [
        id,
        expected,
        to,
        extra.reason ?? null,
        received,
        extra.receivedBy ?? null,
      ],
    );
    return (r.rowCount ?? 0) === 1;
  }

  async petOf(tx: Tx, intakeId: string) {
    const r = await clientOf(tx).query<{ id: string }>(
      "SELECT id FROM pets WHERE intake_request_id = $1",
      [intakeId],
    );
    return r.rows[0]?.id ?? null;
  }
}

/** The appointment context's view of an intake request: locked, and only for its owner or its shelter's Staff. */
export class PgIntakeGateway implements IntakeGateway {
  async getForAppointment(
    tx: Tx,
    actor: Actor,
    intakeId: string,
  ): Promise<IntakeForAppointment | null> {
    const record = await new PgIntakeRepository().lockById(tx, intakeId);
    if (!record) return null;
    const allowed =
      (actor.role === "User" && actor.userId === record.userId) ||
      (actor.role === "Staff" && isStaffOf(actor, record.shelterId));
    return allowed
      ? {
          intakeId: record.id,
          ownerUserId: record.userId,
          shelterId: record.shelterId,
          status: record.status,
          animalName: record.animalName,
        }
      : null;
  }
}

const LIST = `SELECT id, kind, status, animal_name, simulated, created_at FROM intake_requests`;
const toItem = (r: Row): IntakeListItem => ({
  id: r.id,
  kind: r.kind,
  status: r.status,
  animalName: r.animal_name,
  simulated: r.simulated,
  createdAt: r.created_at,
});

const DETAIL = `SELECT i.id, i.user_id, i.shelter_id, i.kind, i.status, i.animal_name, i.species,
    i.description, i.simulated, i.status_reason, i.received_at, i.received_by, i.created_at,
    s.name AS shelter_name, s.timezone, p.id AS pet_id
  FROM intake_requests i
  JOIN shelters s ON s.id = i.shelter_id
  LEFT JOIN pets p ON p.intake_request_id = i.id`;

type DetailRow = Row & {
  shelter_name: string;
  timezone: string;
  pet_id: string | null;
};

const toDetail = (r: DetailRow): IntakeDetail => ({
  ...toItem(r),
  shelterId: r.shelter_id,
  shelterName: r.shelter_name,
  timezone: r.timezone,
  species: r.species,
  description: r.description,
  statusReason: r.status_reason,
  receivedAt: r.received_at,
  petId: r.pet_id,
});

export class PgIntakeReader implements IntakeReader {
  constructor(private readonly pool: pg.Pool) {}

  async listForUser(userId: string) {
    const r = await this.pool.query<Row>(
      `${LIST} WHERE user_id = $1 ORDER BY created_at DESC, id`,
      [userId],
    );
    return r.rows.map(toItem);
  }

  async listForShelters(shelterIds: readonly string[]) {
    if (shelterIds.length === 0) return [];
    const r = await this.pool.query<Row>(
      `${LIST} WHERE shelter_id = ANY($1::uuid[]) ORDER BY created_at DESC, id`,
      [shelterIds],
    );
    return r.rows.map(toItem);
  }

  async getForUser(id: string, userId: string) {
    if (!UUID.test(id)) return null;
    const r = await this.pool.query<DetailRow>(
      `${DETAIL} WHERE i.id = $1 AND i.user_id = $2`,
      [id, userId],
    );
    return r.rows[0] ? toDetail(r.rows[0]) : null;
  }

  async getForShelters(id: string, shelterIds: readonly string[]) {
    if (!UUID.test(id) || shelterIds.length === 0) return null;
    const r = await this.pool.query<DetailRow>(
      `${DETAIL} WHERE i.id = $1 AND i.shelter_id = ANY($2::uuid[])`,
      [id, shelterIds],
    );
    return r.rows[0] ? toDetail(r.rows[0]) : null;
  }
}
