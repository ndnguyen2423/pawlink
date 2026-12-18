import type pg from "pg";
import { clientOf, type Tx } from "../../../shared/db/transaction";
import type {
  AppointmentEvent,
  AppointmentReader,
  AppointmentRecord,
  AppointmentRepository,
  AppointmentView,
  NewAppointment,
} from "../application/ports";

interface Row {
  id: string;
  adoption_application_id: string | null;
  intake_request_id: string | null;
  request_id: string;
  owner_user_id: string;
  shelter_id: string;
  type: AppointmentRecord["type"];
  status: AppointmentRecord["status"];
  proposed_by_user_id: string;
  proposed_by_role: AppointmentRecord["proposedByRole"];
  starts_at: Date;
  location: string;
  replaces_appointment_id: string | null;
  reason: string | null;
  absent_party: AppointmentRecord["absentParty"];
  created_at: Date;
  updated_at: Date;
}

const COLUMNS = `id, adoption_application_id, intake_request_id, request_id, owner_user_id,
  shelter_id, type, status, proposed_by_user_id, proposed_by_role, starts_at, location,
  replaces_appointment_id, reason, absent_party, created_at, updated_at`;

const toRecord = (r: Row): AppointmentRecord => ({
  id: r.id,
  adoptionApplicationId: r.adoption_application_id,
  intakeRequestId: r.intake_request_id,
  requestId: r.request_id,
  ownerUserId: r.owner_user_id,
  shelterId: r.shelter_id,
  type: r.type,
  status: r.status,
  proposedByUserId: r.proposed_by_user_id,
  proposedByRole: r.proposed_by_role,
  startsAt: r.starts_at,
  location: r.location,
  replacesAppointmentId: r.replaces_appointment_id,
  reason: r.reason,
  absentParty: r.absent_party,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class PgAppointmentRepository implements AppointmentRepository {
  async insert(tx: Tx, a: NewAppointment): Promise<string> {
    const r = await clientOf(tx).query<{ id: string }>(
      `INSERT INTO appointments
         (adoption_application_id, intake_request_id, owner_user_id, shelter_id, type, status,
          proposed_by_user_id, proposed_by_role, starts_at, location, replaces_appointment_id)
       VALUES ($1, $2, $3, $4, $5, 'Pending Confirmation', $6, $7, $8, $9, $10)
       RETURNING id`,
      [
        a.adoptionApplicationId,
        a.intakeRequestId,
        a.ownerUserId,
        a.shelterId,
        a.type,
        a.proposedByUserId,
        a.proposedByRole,
        a.startsAt,
        a.location,
        a.replacesAppointmentId,
      ],
    );
    return r.rows[0]!.id;
  }

  async requestOf(tx: Tx, appointmentId: string) {
    if (!UUID.test(appointmentId)) return null;
    const r = await clientOf(tx).query<{
      adoption_application_id: string | null;
      request_id: string;
    }>(
      "SELECT adoption_application_id, request_id FROM appointments WHERE id = $1",
      [appointmentId],
    );
    const row = r.rows[0];
    if (!row) return null;
    return {
      kind: row.adoption_application_id
        ? ("adoption" as const)
        : ("intake" as const),
      requestId: row.request_id,
    };
  }

  async lockById(tx: Tx, id: string) {
    const r = await clientOf(tx).query<Row>(
      `SELECT ${COLUMNS} FROM appointments WHERE id = $1 FOR UPDATE`,
      [id],
    );
    return r.rows[0] ? toRecord(r.rows[0]) : null;
  }

  async lockOpenOfRequest(tx: Tx, requestId: string) {
    const r = await clientOf(tx).query<Row>(
      `SELECT ${COLUMNS} FROM appointments
        WHERE request_id = $1 AND status IN ('Pending Confirmation', 'Confirmed')
        ORDER BY id FOR UPDATE`,
      [requestId],
    );
    return r.rows.map(toRecord);
  }

  async hasConfirmed(
    tx: Tx,
    requestId: string,
    type: AppointmentRecord["type"],
  ) {
    const r = await clientOf(tx).query(
      "SELECT 1 FROM appointments WHERE request_id = $1 AND type = $2 AND status = 'Confirmed'",
      [requestId, type],
    );
    return (r.rowCount ?? 0) > 0;
  }

  async updateStatus(
    tx: Tx,
    id: string,
    expected: AppointmentRecord["status"],
    to: AppointmentRecord["status"],
    extra: {
      reason?: string | null;
      absentParty?: AppointmentRecord["absentParty"];
    } = {},
  ) {
    const r = await clientOf(tx).query(
      `UPDATE appointments
          SET status = $3, reason = COALESCE($4, reason), absent_party = COALESCE($5, absent_party),
              version = version + 1, updated_at = now()
        WHERE id = $1 AND status = $2`,
      [id, expected, to, extra.reason ?? null, extra.absentParty ?? null],
    );
    return (r.rowCount ?? 0) === 1;
  }

  async addEvent(tx: Tx, e: AppointmentEvent) {
    await clientOf(tx).query(
      `INSERT INTO appointment_events (appointment_id, actor_user_id, event_type, from_status, to_status, reason, caused_by_appointment_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        e.appointmentId,
        e.actorUserId,
        e.eventType,
        e.fromStatus,
        e.toStatus,
        e.reason,
        e.causedByAppointmentId ?? null,
      ],
    );
  }
}

export class PgAppointmentReader implements AppointmentReader {
  constructor(private readonly pool: pg.Pool) {}

  private async load(
    where: string,
    params: unknown[],
  ): Promise<AppointmentView[]> {
    const rows = await this.pool.query<Row>(
      `SELECT ${COLUMNS} FROM appointments WHERE ${where} ORDER BY created_at, id`,
      params,
    );
    if (rows.rowCount === 0) return [];
    const ids = rows.rows.map((r) => r.id);
    const events = await this.pool.query<{
      appointment_id: string;
      event_type: string;
      to_status: AppointmentRecord["status"] | null;
      reason: string | null;
      created_at: Date;
    }>(
      `SELECT appointment_id, event_type, to_status, reason, created_at
         FROM appointment_events WHERE appointment_id = ANY($1::uuid[]) ORDER BY created_at, id`,
      [ids],
    );
    return rows.rows.map((r) => ({
      ...toRecord(r),
      history: events.rows
        .filter((e) => e.appointment_id === r.id)
        .map((e) => ({
          eventType: e.event_type,
          toStatus: e.to_status,
          reason: e.reason,
          createdAt: e.created_at,
        })),
    }));
  }

  forRequestOfOwner(requestId: string, ownerUserId: string) {
    if (!UUID.test(requestId)) return Promise.resolve([]);
    return this.load("request_id = $1 AND owner_user_id = $2", [
      requestId,
      ownerUserId,
    ]);
  }

  forRequestOfShelters(requestId: string, shelterIds: readonly string[]) {
    if (!UUID.test(requestId) || shelterIds.length === 0)
      return Promise.resolve([]);
    return this.load("request_id = $1 AND shelter_id = ANY($2::uuid[])", [
      requestId,
      shelterIds,
    ]);
  }
}
