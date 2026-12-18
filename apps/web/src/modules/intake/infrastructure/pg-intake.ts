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
  IntakeEventInput,
  IntakeHistoryEntry,
  IntakeListItem,
  IntakeQuestion,
  IntakeReader,
  IntakeShelterOption,
  IntakeRecord,
  IntakeRepository,
} from "../application/ports";
import type { IntakeSubmission } from "../domain/intake-form";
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
  carer_name?: string | null;
  surrender_reason?: string | null;
  found_at?: Date | null;
  found_location?: string | null;
  identifying_features?: string | null;
  observed_condition?: string | null;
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

interface QuestionRow {
  id: string;
  question: string;
  asked_at: Date;
  answer: string | null;
  answered_at: Date | null;
}

const toQuestion = (r: QuestionRow): IntakeQuestion => ({
  id: r.id,
  question: r.question,
  askedAt: r.asked_at,
  answer: r.answer,
  answeredAt: r.answered_at,
});

export class PgIntakeRepository implements IntakeRepository {
  async shelterAccepts(tx: Tx, shelterId: string) {
    const r = await clientOf(tx).query(
      "SELECT 1 FROM shelters WHERE id = $1 AND accepts_intake",
      [shelterId],
    );
    return (r.rowCount ?? 0) === 1;
  }

  async insert(
    tx: Tx,
    userId: string,
    s: IntakeSubmission,
    policyVersionId: string | null,
  ) {
    const common = [userId, s.shelterId, s.kind, s.animalName, s.species];
    if (s.kind === "Owner Surrender") {
      const r = await clientOf(tx).query<{ id: string }>(
        `INSERT INTO intake_requests
           (user_id, shelter_id, kind, status, animal_name, species, description,
            carer_name, surrender_reason, simulated, policy_version_id)
         VALUES ($1, $2, $3, 'Submitted', $4, $5, $6, $7, $8, false, $9)
         RETURNING id`,
        [
          ...common,
          s.description,
          s.carerName,
          s.surrenderReason,
          policyVersionId,
        ],
      );
      return r.rows[0]!.id;
    }
    // The found time is read in the shelter's time zone and must not be in the future.
    const r = await clientOf(tx).query<{ id: string }>(
      `INSERT INTO intake_requests
         (user_id, shelter_id, kind, status, animal_name, species, description,
          found_at, found_location, identifying_features, observed_condition, simulated, policy_version_id)
       SELECT $1, $2, $3, 'Submitted', $4, $5, $6,
              ($7::date + $8::time) AT TIME ZONE sh.timezone, $9, $10, $11, false, $12
         FROM shelters sh
        WHERE sh.id = $2
          AND ($7::date + $8::time) AT TIME ZONE sh.timezone <= now()
       RETURNING id`,
      [
        ...common,
        s.description,
        s.foundDate,
        s.foundTime,
        s.foundLocation,
        s.identifyingFeatures,
        s.observedCondition,
        policyVersionId,
      ],
    );
    return r.rows[0]?.id ?? null;
  }

  async addEvent(tx: Tx, e: IntakeEventInput) {
    await clientOf(tx).query(
      `INSERT INTO intake_events
         (intake_request_id, actor_user_id, event_type, from_status, to_status, reason)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        e.intakeId,
        e.actorUserId,
        e.eventType,
        e.fromStatus,
        e.toStatus,
        e.reason,
      ],
    );
  }

  async latestQuestion(tx: Tx, intakeId: string) {
    const r = await clientOf(tx).query<QuestionRow>(
      `SELECT id, question, asked_at, answer, answered_at
         FROM intake_information_requests
        WHERE intake_request_id = $1 ORDER BY asked_at DESC, id LIMIT 1`,
      [intakeId],
    );
    return r.rows[0] ? toQuestion(r.rows[0]) : null;
  }

  async addQuestion(
    tx: Tx,
    intakeId: string,
    question: string,
    askedBy: string,
  ) {
    const r = await clientOf(tx).query<{ id: string }>(
      `INSERT INTO intake_information_requests (intake_request_id, question, asked_by)
       VALUES ($1, $2, $3) RETURNING id`,
      [intakeId, question, askedBy],
    );
    return r.rows[0]!.id;
  }

  async answerQuestion(
    tx: Tx,
    intakeId: string,
    questionId: string,
    answer: string,
  ) {
    const r = await clientOf(tx).query(
      `UPDATE intake_information_requests SET answer = $3, answered_at = now()
        WHERE id = $1 AND intake_request_id = $2 AND answered_at IS NULL`,
      [questionId, intakeId, answer],
    );
    return (r.rowCount ?? 0) === 1;
  }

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
    i.carer_name, i.surrender_reason, i.found_at, i.found_location,
    i.identifying_features, i.observed_condition,
    CASE WHEN v.id IS NOT NULL THEN json_build_object('version', v.version, 'content', v.content) END AS policy,
    s.name AS shelter_name, s.timezone, p.id AS pet_id
  FROM intake_requests i
  JOIN shelters s ON s.id = i.shelter_id
  LEFT JOIN shelter_policy_versions v ON v.id=i.policy_version_id AND v.shelter_id=i.shelter_id AND v.topic='intake'
  LEFT JOIN pets p ON p.intake_request_id = i.id`;

type DetailRow = Row & {
  policy: IntakeDetail["policy"];
  shelter_name: string;
  timezone: string;
  pet_id: string | null;
};

const toDetail = (
  r: DetailRow,
  history: IntakeHistoryEntry[],
  questions: IntakeQuestion[],
): IntakeDetail => ({
  ...toItem(r),
  policy: r.policy,
  carerName: r.carer_name ?? null,
  surrenderReason: r.surrender_reason ?? null,
  foundAt: r.found_at ?? null,
  foundLocation: r.found_location ?? null,
  identifyingFeatures: r.identifying_features ?? null,
  observedCondition: r.observed_condition ?? null,
  history,
  questions,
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

  async listShelters() {
    const r = await this.pool.query<IntakeShelterOption>(
      `SELECT s.id, s.name, EXISTS (
         SELECT 1 FROM shelter_policy_versions v
         WHERE v.shelter_id = s.id AND v.topic = 'intake'
       ) AS "hasIntakePolicy"
       FROM shelters s WHERE s.accepts_intake ORDER BY s.name, s.id`,
    );
    return r.rows;
  }

  /** History and questions of a request that the caller was already allowed to see. */
  private async withExtras(row: DetailRow): Promise<IntakeDetail> {
    const events = await this.pool.query<{
      event_type: string;
      from_status: IntakeStatus | null;
      to_status: IntakeStatus | null;
      reason: string | null;
      created_at: Date;
    }>(
      `SELECT event_type, from_status, to_status, reason, created_at
         FROM intake_events WHERE intake_request_id = $1 ORDER BY created_at, id`,
      [row.id],
    );
    const questions = await this.pool.query<QuestionRow>(
      `SELECT id, question, asked_at, answer, answered_at
         FROM intake_information_requests
        WHERE intake_request_id = $1 ORDER BY asked_at, id`,
      [row.id],
    );
    return toDetail(
      row,
      events.rows.map((e) => ({
        eventType: e.event_type,
        fromStatus: e.from_status,
        toStatus: e.to_status,
        reason: e.reason,
        createdAt: e.created_at,
      })),
      questions.rows.map(toQuestion),
    );
  }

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
    return r.rows[0] ? this.withExtras(r.rows[0]) : null;
  }

  async getForShelters(id: string, shelterIds: readonly string[]) {
    if (!UUID.test(id) || shelterIds.length === 0) return null;
    const r = await this.pool.query<DetailRow>(
      `${DETAIL} WHERE i.id = $1 AND i.shelter_id = ANY($2::uuid[])`,
      [id, shelterIds],
    );
    return r.rows[0] ? this.withExtras(r.rows[0]) : null;
  }
}
