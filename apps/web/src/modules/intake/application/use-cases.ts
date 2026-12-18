import {
  conflict,
  notFound,
  unauthenticated,
  validation,
  type Failure,
} from "../../../shared/result";
import type { Actor } from "../../identity/application/contracts";
import { isStaffOf } from "../../identity/application/contracts";
import {
  validateIntakeForm,
  validateText,
  type IntakeFormInput,
} from "../domain/intake-form";
import {
  availableDecisions,
  canReceive,
  canWithdraw,
  DECISION_TARGET,
  needsReason,
  type StaffDecision,
} from "../domain/status";
import type {
  IntakeDeps,
  IntakeDetail,
  IntakeListItem,
  IntakeRecord,
} from "./ports";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const REASON_MAX = 500;

export type ViewResult = { kind: "ok"; intake: IntakeDetail } | Failure;

/** The owner and Staff of the request's shelter only; everyone else gets the same not-found as a missing id. */
export async function viewIntake(
  deps: IntakeDeps,
  actor: Actor | null,
  id: string,
): Promise<ViewResult> {
  if (!actor) return unauthenticated();
  if (!UUID.test(id)) return notFound();
  const found =
    actor.role === "Staff"
      ? await deps.reader.getForShelters(id, actor.shelterIds)
      : await deps.reader.getForUser(id, actor.userId);
  return found ? { kind: "ok", intake: found } : notFound();
}

export async function listIntake(
  deps: IntakeDeps,
  actor: Actor,
): Promise<IntakeListItem[]> {
  return actor.role === "Staff"
    ? deps.reader.listForShelters(actor.shelterIds)
    : deps.reader.listForUser(actor.userId);
}

export type ReceiveResult =
  { kind: "ok"; petId: string; repeated: boolean } | Failure;

const SUMMARY_RECEIVED = (name: string) =>
  `Trạm đã xác nhận tiếp nhận ${name}. Cảm ơn bạn đã tin tưởng PawLink.`;

/**
 * Thrown inside the receipt transaction once something was already written, so
 * the runner rolls everything back; `confirmReceived` maps it to the refusal.
 */
class ReceiptRefused extends Error {
  constructor(readonly failure: Failure) {
    super("receipt refused");
  }
}

/**
 * UC23. Only Staff of the shelter, only on Accepted for Handover, and only by
 * this explicit action (a Confirmed appointment or a passed time does nothing).
 * One all-or-nothing transaction: Received with actor and time, the Intake
 * Handover appointment Completed, exactly one Not Ready and Draft pet, and a
 * notification. If any step refuses or fails, nothing stays written. A repeat
 * returns the saved receipt and the same pet.
 */
export async function confirmReceived(
  deps: IntakeDeps,
  actor: Actor | null,
  intakeId: string,
): Promise<ReceiveResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "Staff" || !UUID.test(intakeId)) return notFound();
  intakeId = canonicalId(intakeId);
  try {
    return await deps.run(async (tx): Promise<ReceiveResult> => {
      const intake = await deps.repo.lockById(tx, intakeId);
      if (!intake || !isStaffOf(actor, intake.shelterId)) return notFound();

      if (intake.status === "Received") {
        const petId = await deps.repo.petOf(tx, intakeId);
        return petId
          ? { kind: "ok", petId, repeated: true }
          : conflict("receipt_without_pet");
      }
      if (!canReceive(intake.status))
        return conflict("not_receivable", { status: intake.status });

      // Nothing is written yet: refuse inconsistent linked appointments first.
      if (
        !(await deps.appointments.intakeScopeConsistent(tx, {
          intakeId,
          shelterId: intake.shelterId,
        }))
      )
        return notFound();

      if (
        !(await deps.repo.updateStatus(
          tx,
          intakeId,
          "Accepted for Handover",
          "Received",
          {
            receivedBy: actor.userId,
          },
        ))
      )
        return conflict("stale");
      await deps.repo.addEvent(tx, {
        intakeId,
        actorUserId: actor.userId,
        eventType: "received",
        fromStatus: "Accepted for Handover",
        toStatus: "Received",
        reason: null,
      });
      const completed = await deps.appointments.completeIntakeHandover(tx, {
        actor,
        intakeId,
      });
      if (completed.kind !== "ok") throw new ReceiptRefused(completed);
      const pet = await deps.pets.createFromIntake(tx, {
        intakeRequestId: intakeId,
        shelterId: intake.shelterId,
        species: intake.species,
      });
      await deps.notifications.publish(tx, [
        {
          type: "intake_received",
          recipient: { kind: "user", userId: intake.userId },
          summary: SUMMARY_RECEIVED(intake.animalName),
          targetType: "intake_request",
          targetId: intakeId,
          dedupeKey: `intake:${intakeId}:received`,
        },
      ]);
      return { kind: "ok", petId: pet.petId, repeated: false };
    });
  } catch (error) {
    if (error instanceof ReceiptRefused) return error.failure;
    throw error;
  }
}

/** Ids reach the database as lowercase text, so every comparison and key uses that form. */
function canonicalId(id: string): string {
  return id.toLowerCase();
}

export type WithdrawIntakeResult = { kind: "ok"; repeated: boolean } | Failure;

/** UC25. The owner withdraws before receipt; appointments end, no pet is created. */
export async function withdrawIntake(
  deps: IntakeDeps,
  actor: Actor | null,
  intakeId: string,
  rawReason?: string,
): Promise<WithdrawIntakeResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "User" || !UUID.test(intakeId)) return notFound();
  intakeId = canonicalId(intakeId);
  const reason = (rawReason ?? "").trim().slice(0, REASON_MAX) || null;
  return deps.run(async (tx): Promise<WithdrawIntakeResult> => {
    const intake: IntakeRecord | null = await deps.repo.lockById(tx, intakeId);
    if (!intake || intake.userId !== actor.userId) return notFound();
    if (intake.status === "Withdrawn") return { kind: "ok", repeated: true };
    if (!canWithdraw(intake.status))
      return conflict("not_withdrawable", { status: intake.status });
    if (
      !(await deps.repo.updateStatus(tx, intakeId, intake.status, "Withdrawn", {
        reason,
      }))
    )
      return conflict("stale");
    await deps.repo.addEvent(tx, {
      intakeId,
      actorUserId: actor.userId,
      eventType: "withdrawn",
      fromStatus: intake.status,
      toStatus: "Withdrawn",
      reason,
    });
    await deps.appointments.cancelActive(
      tx,
      { kind: "intake", id: intakeId },
      reason ?? "Chủ yêu cầu đã rút lại",
      actor.userId,
    );
    await deps.notifications.publish(tx, [
      {
        type: "intake_withdrawn",
        recipient: { kind: "shelter", shelterId: intake.shelterId },
        summary: `Chủ yêu cầu đã rút lại yêu cầu tiếp nhận ${intake.animalName}.`,
        targetType: "intake_request",
        targetId: intakeId,
        dedupeKey: `intake:${intakeId}:withdrawn`,
      },
    ]);
    return { kind: "ok", repeated: false };
  });
}

export type SubmitIntakeResult = { kind: "ok"; intakeId: string } | Failure;

/**
 * UC12. A signed-in User sends one request to one shelter. The form is checked
 * on the server, the shelter must take intake, and the request starts as
 * Submitted with a history entry and a notice for the shelter. No pet exists yet.
 */
export async function submitIntake(
  deps: IntakeDeps,
  actor: Actor | null,
  input: IntakeFormInput,
): Promise<SubmitIntakeResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "User") return notFound();
  const checked = validateIntakeForm(input);
  if (!checked.ok) return validation(checked.fields);
  const form = checked.value;
  return deps.run(async (tx): Promise<SubmitIntakeResult> => {
    if (!(await deps.repo.shelterAccepts(tx, form.shelterId)))
      return validation({
        shelterId: "Trạm này hiện không nhận yêu cầu tiếp nhận.",
      });
    const policy = await deps.policies.current(tx, form.shelterId, "intake");
    const intakeId = await deps.repo.insert(
      tx,
      actor.userId,
      form,
      policy?.versionId ?? null,
    );
    if (!intakeId)
      return validation({
        foundTime: "Thời điểm tìm thấy không thể nằm trong tương lai.",
      });
    await deps.repo.addEvent(tx, {
      intakeId,
      actorUserId: actor.userId,
      eventType: "submitted",
      fromStatus: null,
      toStatus: "Submitted",
      reason: null,
    });
    await deps.notifications.publish(tx, [
      {
        type: "intake_submitted",
        recipient: { kind: "shelter", shelterId: form.shelterId },
        summary: `Có yêu cầu tiếp nhận mới (${
          form.kind === "Owner Surrender" ? "bàn giao thú" : "thú nhặt được"
        }): ${form.animalName}.`,
        targetType: "intake_request",
        targetId: intakeId,
        dedupeKey: `intake:${intakeId}:submitted`,
      },
    ]);
    return { kind: "ok", intakeId };
  });
}

export type DecideIntakeResult =
  { kind: "ok"; status: string; repeated: boolean } | Failure;

const DECISION_EVENT: Record<StaffDecision, string> = {
  start_review: "review_started",
  ask: "information_requested",
  accept: "accepted",
  decline: "declined",
  close: "closed",
};

const DECISION_NOTICE: Record<StaffDecision, (name: string) => string> = {
  start_review: (n) => `Trạm đã bắt đầu xem xét yêu cầu tiếp nhận ${n}.`,
  ask: (n) => `Trạm cần bạn bổ sung thông tin cho yêu cầu tiếp nhận ${n}.`,
  accept: (n) =>
    `Trạm đã chấp nhận yêu cầu tiếp nhận ${n}. Hãy chờ trạm đề xuất lịch bàn giao.`,
  decline: (n) =>
    `Trạm đã từ chối yêu cầu tiếp nhận ${n}. Xem lý do trong chi tiết.`,
  close: (n) =>
    `Trạm đã đóng yêu cầu tiếp nhận ${n}. Xem lý do trong chi tiết.`,
};

const NOTICE_TYPE: Record<StaffDecision, string> = {
  start_review: "intake_review_started",
  ask: "intake_information_requested",
  accept: "intake_accepted",
  decline: "intake_declined",
  close: "intake_closed",
};

/**
 * UC21. Staff of the request's shelter take one decision. The decision must be
 * available from the status read under the row lock, so a stale screen or a
 * second Staff acting at the same time gets a conflict. Repeating a decision
 * that already holds returns ok without a second history entry or notice.
 * Decline and close need a reason; asking needs a question; closing ends the
 * request's open appointments.
 */
export async function decideIntake(
  deps: IntakeDeps,
  actor: Actor | null,
  intakeId: string,
  decision: StaffDecision,
  input: { reason?: unknown; question?: unknown },
): Promise<DecideIntakeResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "Staff" || !UUID.test(intakeId)) return notFound();
  intakeId = canonicalId(intakeId);
  if (!(decision in DECISION_TARGET)) return notFound();

  let reason: string | null = null;
  let question: string | null = null;
  if (needsReason(decision)) {
    const r = validateText(input.reason, REASON_MAX, "lý do");
    if (!r.ok) return validation({ reason: r.message });
    reason = r.value;
  }
  if (decision === "ask") {
    const q = validateText(input.question, 500, "câu hỏi");
    if (!q.ok) return validation({ question: q.message });
    question = q.value;
  }

  const target = DECISION_TARGET[decision];
  return deps.run(async (tx): Promise<DecideIntakeResult> => {
    const intake = await deps.repo.lockById(tx, intakeId);
    if (!intake || !isStaffOf(actor, intake.shelterId)) return notFound();
    if (intake.status === target && decision !== "ask")
      return { kind: "ok", status: intake.status, repeated: true };
    if (!availableDecisions(intake.status).includes(decision))
      return conflict("decision_unavailable", { status: intake.status });
    if (
      !(await deps.repo.updateStatus(tx, intakeId, intake.status, target, {
        reason,
      }))
    )
      return conflict("stale");
    const questionId = question
      ? await deps.repo.addQuestion(tx, intakeId, question, actor.userId)
      : null;
    await deps.repo.addEvent(tx, {
      intakeId,
      actorUserId: actor.userId,
      eventType: DECISION_EVENT[decision],
      fromStatus: intake.status,
      toStatus: target,
      reason: reason ?? question,
    });
    if (decision === "close")
      await deps.appointments.cancelActive(
        tx,
        { kind: "intake", id: intakeId },
        reason ?? "Trạm đã đóng yêu cầu",
        actor.userId,
      );
    await deps.notifications.publish(tx, [
      {
        type: NOTICE_TYPE[decision],
        recipient: { kind: "user", userId: intake.userId },
        summary: DECISION_NOTICE[decision](intake.animalName),
        targetType: "intake_request",
        targetId: intakeId,
        // Each question is its own notice; other decisions are unique per transition.
        dedupeKey: `intake:${intakeId}:${DECISION_EVENT[decision]}:${questionId ?? intake.status}`,
      },
    ]);
    return { kind: "ok", status: target, repeated: false };
  });
}

export type SupplyIntakeResult = { kind: "ok" } | Failure;

/** Thrown after the answer was written, so the transaction rolls back. */
class AnswerRefused extends Error {}

/**
 * UC10. The owner answers the question the owner was shown, which returns the
 * request to Under Review. Only while the request is Needs Information; the
 * posted question id must equal the open question, read under the request
 * lock, so a stale screen can never answer a newer question. A repeated, late
 * or stale answer is a conflict and changes nothing.
 */
export async function supplyIntake(
  deps: IntakeDeps,
  actor: Actor | null,
  intakeId: string,
  rawAnswer: unknown,
  questionId: unknown,
): Promise<SupplyIntakeResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "User" || !UUID.test(intakeId)) return notFound();
  intakeId = canonicalId(intakeId);
  const checked = validateText(rawAnswer, 1000, "thông tin bổ sung");
  if (!checked.ok) return validation({ answer: checked.message });
  try {
    return await deps.run(async (tx): Promise<SupplyIntakeResult> => {
      const intake = await deps.repo.lockById(tx, intakeId);
      if (!intake || intake.userId !== actor.userId) return notFound();
      if (intake.status !== "Needs Information")
        return conflict("not_awaiting_information", { status: intake.status });
      const open = await deps.repo.latestQuestion(tx, intakeId);
      if (!open || open.answeredAt)
        return conflict("not_awaiting_information", { status: intake.status });
      if (
        typeof questionId !== "string" ||
        !UUID.test(questionId) ||
        questionId.toLowerCase() !== open.id
      )
        return conflict("question_changed");
      if (
        !(await deps.repo.answerQuestion(tx, intakeId, open.id, checked.value))
      )
        return conflict("stale");
      if (
        !(await deps.repo.updateStatus(
          tx,
          intakeId,
          "Needs Information",
          "Under Review",
          { reason: null },
        ))
      )
        throw new AnswerRefused();
      await deps.repo.addEvent(tx, {
        intakeId,
        actorUserId: actor.userId,
        eventType: "information_provided",
        fromStatus: "Needs Information",
        toStatus: "Under Review",
        reason: null,
      });
      await deps.notifications.publish(tx, [
        {
          type: "intake_information_provided",
          recipient: { kind: "shelter", shelterId: intake.shelterId },
          summary: `Chủ yêu cầu đã bổ sung thông tin cho yêu cầu tiếp nhận ${intake.animalName}.`,
          targetType: "intake_request",
          targetId: intakeId,
          dedupeKey: `intake:${intakeId}:information_provided:${open.id}`,
        },
      ]);
      return { kind: "ok" };
    });
  } catch (error) {
    if (error instanceof AnswerRefused) return conflict("stale");
    throw error;
  }
}
