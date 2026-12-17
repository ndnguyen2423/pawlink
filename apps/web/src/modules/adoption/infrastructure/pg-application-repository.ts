import type pg from "pg";
import { clientOf, type Tx } from "../../../shared/db/transaction";
import type {
  AdoptionEvent,
  ApplicationDetail,
  ApplicationListItem,
  ApplicationReader,
  ApplicationRecord,
  ApplicationRepository,
  HistoryEntry,
  InformationRequest,
  NewApplication,
  ConclusionRecord,
  VisitOutcomeRecord,
} from "../application/ports";
import { POOL_PAGE_SIZE, type PoolQuery } from "../domain/pool-query";
import { TERMINAL_STATUSES } from "../domain/status";
import type { PoolEntry } from "../application/ports";

interface Row {
  id: string;
  user_id: string;
  pet_id: string;
  shelter_id: string;
  status: ApplicationRecord["status"];
  status_reason: string | null;
  contact_name: string;
  contact_phone: string;
  contact_address: string;
  housing_type: ApplicationRecord["housingType"];
  housing_notes: string | null;
  experience: string;
  care_plan: string;
  policy_version_id: string;
  policy_snapshot: string;
  acknowledged_at: Date;
  version: number;
  created_at: Date;
  updated_at: Date;
}

const COLUMNS = `id, user_id, pet_id, shelter_id, status, status_reason, contact_name, contact_phone,
  contact_address, housing_type, housing_notes, experience, care_plan, policy_version_id,
  policy_snapshot, acknowledged_at, version, created_at, updated_at`;

const toRecord = (r: Row): ApplicationRecord => ({
  id: r.id,
  userId: r.user_id,
  petId: r.pet_id,
  shelterId: r.shelter_id,
  status: r.status,
  statusReason: r.status_reason,
  contactName: r.contact_name,
  contactPhone: r.contact_phone,
  contactAddress: r.contact_address,
  housingType: r.housing_type,
  housingNotes: r.housing_notes,
  experience: r.experience,
  carePlan: r.care_plan,
  policyVersionId: r.policy_version_id,
  policySnapshot: r.policy_snapshot,
  acknowledgedAt: r.acknowledged_at,
  version: r.version,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const TERMINAL = [...TERMINAL_STATUSES];

interface InfoRow {
  id: string;
  application_id: string;
  question: string;
  asked_at: Date;
  answer: string | null;
  answered_at: Date | null;
}

const toInfo = (r: InfoRow): InformationRequest => ({
  id: r.id,
  applicationId: r.application_id,
  question: r.question,
  askedAt: r.asked_at,
  answer: r.answer,
  answeredAt: r.answered_at,
});

export class PgApplicationRepository implements ApplicationRepository {
  async insert(tx: Tx, a: NewApplication): Promise<string> {
    const r = await clientOf(tx).query<{ id: string }>(
      `INSERT INTO adoption_applications
         (user_id, pet_id, shelter_id, status, contact_name, contact_phone, contact_address,
          housing_type, housing_notes, experience, care_plan, policy_version_id, policy_snapshot,
          acknowledged_at)
       VALUES ($1,$2,$3,'Submitted',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
      [
        a.userId,
        a.petId,
        a.shelterId,
        a.contactName,
        a.contactPhone,
        a.contactAddress,
        a.housingType,
        a.housingNotes,
        a.experience,
        a.carePlan,
        a.policyVersionId,
        a.policySnapshot,
        a.acknowledgedAt,
      ],
    );
    return r.rows[0]!.id;
  }

  async existingActiveId(
    tx: Tx,
    userId: string,
    petId: string,
  ): Promise<string | null> {
    const r = await clientOf(tx).query<{ id: string }>(
      `SELECT id FROM adoption_applications
        WHERE user_id = $1 AND pet_id = $2 AND status <> ALL($3::text[]) LIMIT 1`,
      [userId, petId, TERMINAL],
    );
    return r.rows[0]?.id ?? null;
  }

  async petOfOwned(
    tx: Tx,
    applicationId: string,
    userId: string,
  ): Promise<string | null> {
    const r = await clientOf(tx).query<{ pet_id: string }>(
      "SELECT pet_id FROM adoption_applications WHERE id = $1 AND user_id = $2",
      [applicationId, userId],
    );
    return r.rows[0]?.pet_id ?? null;
  }

  async petOf(
    tx: Tx,
    applicationId: string,
  ): Promise<{ petId: string; shelterId: string } | null> {
    const r = await clientOf(tx).query<{ pet_id: string; shelter_id: string }>(
      "SELECT pet_id, shelter_id FROM adoption_applications WHERE id = $1",
      [applicationId],
    );
    return r.rows[0]
      ? { petId: r.rows[0].pet_id, shelterId: r.rows[0].shelter_id }
      : null;
  }

  async lockById(
    tx: Tx,
    applicationId: string,
  ): Promise<ApplicationRecord | null> {
    const r = await clientOf(tx).query<Row>(
      `SELECT ${COLUMNS} FROM adoption_applications WHERE id = $1 FOR UPDATE`,
      [applicationId],
    );
    return r.rows[0] ? toRecord(r.rows[0]) : null;
  }

  async lockActiveOfPet(
    tx: Tx,
    petId: string,
    excludeId?: string,
  ): Promise<ApplicationRecord[]> {
    const r = await clientOf(tx).query<Row>(
      `SELECT ${COLUMNS} FROM adoption_applications
        WHERE pet_id = $1 AND status <> ALL($2::text[]) AND ($3::uuid IS NULL OR id <> $3::uuid)
        ORDER BY id FOR UPDATE`,
      [petId, TERMINAL, excludeId ?? null],
    );
    return r.rows.map(toRecord);
  }

  async updateStatus(
    tx: Tx,
    applicationId: string,
    expected: ApplicationRecord["status"],
    to: ApplicationRecord["status"],
    reason: string | null,
  ): Promise<boolean> {
    const r = await clientOf(tx).query(
      `UPDATE adoption_applications
          SET status = $3, status_reason = $4, version = version + 1, updated_at = now()
        WHERE id = $1 AND status = $2`,
      [applicationId, expected, to, reason],
    );
    return (r.rowCount ?? 0) === 1;
  }

  async addEvent(tx: Tx, e: AdoptionEvent): Promise<void> {
    await clientOf(tx).query(
      `INSERT INTO adoption_events (application_id, actor_user_id, event_type, from_status, to_status, reason)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        e.applicationId,
        e.actorUserId,
        e.eventType,
        e.fromStatus,
        e.toStatus,
        e.reason,
      ],
    );
  }

  async addInformationRequest(
    tx: Tx,
    applicationId: string,
    question: string,
    askedBy: string,
  ): Promise<void> {
    await clientOf(tx).query(
      "INSERT INTO adoption_information_requests (application_id, question, asked_by) VALUES ($1,$2,$3)",
      [applicationId, question, askedBy],
    );
  }

  async openInformationRequest(
    tx: Tx,
    applicationId: string,
  ): Promise<InformationRequest | null> {
    const r = await clientOf(tx).query<InfoRow>(
      `SELECT id, application_id, question, asked_at, answer, answered_at
         FROM adoption_information_requests
        WHERE id = (SELECT id FROM adoption_information_requests
                     WHERE application_id = $1
                     ORDER BY asked_at DESC, id DESC LIMIT 1)
          AND answered_at IS NULL
        FOR UPDATE`,
      [applicationId],
    );
    return r.rows[0] ? toInfo(r.rows[0]) : null;
  }

  async answerInformationRequest(
    tx: Tx,
    applicationId: string,
    requestId: string,
    answer: string,
  ): Promise<boolean> {
    const r = await clientOf(tx).query(
      `UPDATE adoption_information_requests SET answer = $3, answered_at = now()
        WHERE id = $1 AND application_id = $2 AND answered_at IS NULL`,
      [requestId, applicationId, answer],
    );
    return (r.rowCount ?? 0) === 1;
  }

  async findVisitOutcome(
    tx: Tx,
    appointmentId: string,
  ): Promise<VisitOutcomeRecord | null> {
    const r = await clientOf(tx).query<OutcomeRow>(
      `SELECT application_id, appointment_id, outcome, reason, decided_by, decided_at
         FROM adoption_visit_outcomes WHERE appointment_id = $1`,
      [appointmentId],
    );
    return r.rows[0] ? toOutcome(r.rows[0]) : null;
  }

  async insertVisitOutcome(
    tx: Tx,
    o: Omit<VisitOutcomeRecord, "decidedAt">,
  ): Promise<void> {
    await clientOf(tx).query(
      `INSERT INTO adoption_visit_outcomes (application_id, appointment_id, outcome, reason, decided_by)
       VALUES ($1,$2,$3,$4,$5)`,
      [o.applicationId, o.appointmentId, o.outcome, o.reason, o.decidedBy],
    );
  }

  async openFurtherReviewVisit(
    tx: Tx,
    applicationId: string,
  ): Promise<VisitOutcomeRecord | null> {
    const r = await clientOf(tx).query<OutcomeRow>(
      `SELECT o.application_id, o.appointment_id, o.outcome, o.reason, o.decided_by, o.decided_at
         FROM adoption_visit_outcomes o
        WHERE o.application_id = $1 AND o.outcome = 'FurtherReview'
          AND NOT EXISTS (SELECT 1 FROM adoption_conclusions c WHERE c.application_id = o.application_id)
        ORDER BY o.decided_at DESC LIMIT 1`,
      [applicationId],
    );
    return r.rows[0] ? toOutcome(r.rows[0]) : null;
  }

  async findConclusion(
    tx: Tx,
    applicationId: string,
  ): Promise<ConclusionRecord | null> {
    const r = await clientOf(tx).query<ConclusionRow>(
      `SELECT application_id, visit_appointment_id, result, reason, decided_by, decided_at
         FROM adoption_conclusions WHERE application_id = $1`,
      [applicationId],
    );
    return r.rows[0] ? toConclusion(r.rows[0]) : null;
  }

  async insertConclusion(
    tx: Tx,
    c: Omit<ConclusionRecord, "decidedAt">,
  ): Promise<void> {
    await clientOf(tx).query(
      `INSERT INTO adoption_conclusions (application_id, visit_appointment_id, result, reason, decided_by)
       VALUES ($1,$2,$3,$4,$5)`,
      [c.applicationId, c.visitAppointmentId, c.result, c.reason, c.decidedBy],
    );
  }
}

interface OutcomeRow {
  application_id: string;
  appointment_id: string;
  outcome: VisitOutcomeRecord["outcome"];
  reason: string | null;
  decided_by: string;
  decided_at: Date;
}

const toOutcome = (r: OutcomeRow): VisitOutcomeRecord => ({
  applicationId: r.application_id,
  appointmentId: r.appointment_id,
  outcome: r.outcome,
  reason: r.reason,
  decidedBy: r.decided_by,
  decidedAt: r.decided_at,
});

interface ConclusionRow {
  application_id: string;
  visit_appointment_id: string;
  result: ConclusionRecord["result"];
  reason: string | null;
  decided_by: string;
  decided_at: Date;
}

const toConclusion = (r: ConclusionRow): ConclusionRecord => ({
  applicationId: r.application_id,
  visitAppointmentId: r.visit_appointment_id,
  result: r.result,
  reason: r.reason,
  decidedBy: r.decided_by,
  decidedAt: r.decided_at,
});

export class PgApplicationReader implements ApplicationReader {
  constructor(private readonly pool_: pg.Pool) {}

  async listForUser(userId: string): Promise<ApplicationListItem[]> {
    const r = await this.pool_.query<{
      id: string;
      pet_id: string;
      status: ApplicationRecord["status"];
      updated_at: Date;
      created_at: Date;
    }>(
      `SELECT id, pet_id, status, updated_at, created_at FROM adoption_applications
        WHERE user_id = $1 ORDER BY created_at DESC, id DESC`,
      [userId],
    );
    return r.rows.map((x) => ({
      id: x.id,
      petId: x.pet_id,
      status: x.status,
      updatedAt: x.updated_at,
      createdAt: x.created_at,
    }));
  }

  getForUser(
    applicationId: string,
    userId: string,
  ): Promise<ApplicationDetail | null> {
    return this.detail("a.id = $1 AND a.user_id = $2", [applicationId, userId]);
  }

  getForShelters(
    applicationId: string,
    shelterIds: readonly string[],
  ): Promise<ApplicationDetail | null> {
    return this.detail("a.id = $1 AND a.shelter_id = ANY($2::uuid[])", [
      applicationId,
      shelterIds,
    ]);
  }

  async pool(
    shelterIds: readonly string[],
    query: PoolQuery,
  ): Promise<{ items: PoolEntry[]; total: number }> {
    const conditions = ["shelter_id = ANY($1::uuid[])"];
    const params: unknown[] = [shelterIds];
    if (query.statuses.length > 0) {
      params.push(query.statuses);
      conditions.push(`status = ANY($${params.length}::text[])`);
    }
    if (query.from) {
      params.push(query.from);
      conditions.push(`created_at >= $${params.length}::date`);
    }
    if (query.to) {
      params.push(query.to);
      conditions.push(`created_at < ($${params.length}::date + 1)`);
    }
    const where = conditions.join(" AND ");
    const column = query.sort === "updated" ? "updated_at" : "created_at";
    const direction = query.descending ? "DESC" : "ASC";
    const count = await this.pool_.query<{ total: number }>(
      `SELECT count(*)::int AS total FROM adoption_applications WHERE ${where}`,
      params,
    );
    const limitIndex = params.length + 1;
    const rows = await this.pool_.query<{
      id: string;
      pet_id: string;
      status: ApplicationRecord["status"];
      contact_name: string;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT id, pet_id, status, contact_name, created_at, updated_at
         FROM adoption_applications WHERE ${where}
        ORDER BY ${column} ${direction}, id ${direction}
        LIMIT $${limitIndex} OFFSET $${limitIndex + 1}`,
      [...params, POOL_PAGE_SIZE, (query.page - 1) * POOL_PAGE_SIZE],
    );
    return {
      total: count.rows[0]?.total ?? 0,
      items: rows.rows.map((r) => ({
        id: r.id,
        petId: r.pet_id,
        status: r.status,
        contactName: r.contact_name,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      })),
    };
  }

  private async detail(
    where: string,
    params: unknown[],
  ): Promise<ApplicationDetail | null> {
    const applicationId = params[0] as string;
    const r = await this.pool_.query<Row & { policy_version: number }>(
      `SELECT a.id, a.user_id, a.pet_id, a.shelter_id, a.status, a.status_reason, a.contact_name,
              a.contact_phone, a.contact_address, a.housing_type, a.housing_notes, a.experience,
              a.care_plan, a.policy_version_id, a.policy_snapshot, a.acknowledged_at, a.version,
              a.created_at, a.updated_at, p.version AS policy_version
         FROM adoption_applications a
         JOIN shelter_policy_versions p ON p.id = a.policy_version_id
        WHERE ${where}`,
      params,
    );
    const row = r.rows[0];
    if (!row) return null;
    const history = await this.pool_.query<{
      event_type: string;
      from_status: HistoryEntry["fromStatus"];
      to_status: HistoryEntry["toStatus"];
      reason: string | null;
      created_at: Date;
    }>(
      `SELECT event_type, from_status, to_status, reason, created_at FROM adoption_events
        WHERE application_id = $1 ORDER BY created_at, id`,
      [applicationId],
    );
    const info = await this.pool_.query<InfoRow>(
      `SELECT id, application_id, question, asked_at, answer, answered_at
         FROM adoption_information_requests WHERE application_id = $1 ORDER BY asked_at, id`,
      [applicationId],
    );
    return {
      id: row.id,
      petId: row.pet_id,
      shelterId: row.shelter_id,
      status: row.status,
      statusReason: row.status_reason,
      contactName: row.contact_name,
      contactPhone: row.contact_phone,
      contactAddress: row.contact_address,
      housingType: row.housing_type,
      housingNotes: row.housing_notes,
      experience: row.experience,
      carePlan: row.care_plan,
      policyVersion: row.policy_version,
      policySnapshot: row.policy_snapshot,
      acknowledgedAt: row.acknowledged_at,
      createdAt: row.created_at,
      history: history.rows.map((h) => ({
        eventType: h.event_type,
        fromStatus: h.from_status,
        toStatus: h.to_status,
        reason: h.reason,
        createdAt: h.created_at,
      })),
      informationRequests: info.rows.map(toInfo),
      visitOutcomes: (
        await this.pool_.query<OutcomeRow>(
          `SELECT application_id, appointment_id, outcome, reason, decided_by, decided_at
             FROM adoption_visit_outcomes WHERE application_id = $1 ORDER BY decided_at`,
          [applicationId],
        )
      ).rows.map((o) => ({
        appointmentId: o.appointment_id,
        outcome: o.outcome,
        reason: o.reason,
        decidedBy: o.decided_by,
        decidedAt: o.decided_at,
      })),
      conclusion: await this.pool_
        .query<ConclusionRow>(
          `SELECT application_id, visit_appointment_id, result, reason, decided_by, decided_at
             FROM adoption_conclusions WHERE application_id = $1`,
          [applicationId],
        )
        .then((c) =>
          c.rows[0]
            ? {
                visitAppointmentId: c.rows[0].visit_appointment_id,
                result: c.rows[0].result,
                reason: c.rows[0].reason,
                decidedBy: c.rows[0].decided_by,
                decidedAt: c.rows[0].decided_at,
              }
            : null,
        ),
    };
  }
}
