import type { Tx } from "../../../shared/db/transaction";
import {
  conflict,
  notFound,
  unauthenticated,
  validation,
  type Failure,
} from "../../../shared/result";
import { isStaffOf, type Actor } from "../../identity/application/contracts";
import type { PetLock } from "../../pet/application/contracts";
import type {
  AdoptionOutcomeContract,
  OutcomeResult,
  RequestForAppointment,
  VisitOutcome,
} from "./contracts";
import { endApplication, releaseHold, StaleStateError } from "./ending";
import { REASONS, SUMMARIES } from "./messages";
import type { AdoptionDeps, ApplicationRecord } from "./ports";
import { UUID } from "./queries";

const REASON_MAX = 500;

/** Pet row first, then the application row (design D5). */
async function lockPetThenApplication(
  deps: AdoptionDeps,
  tx: Tx,
  applicationId: string,
): Promise<{ pet: PetLock; app: ApplicationRecord } | null> {
  const info = await deps.repo.petOf(tx, applicationId);
  if (!info) return null;
  const pet = await deps.pets.lockForUpdate(tx, info.petId);
  const app = await deps.repo.lockById(tx, applicationId);
  return pet && app ? { pet, app } : null;
}

const cleanReason = (raw: string | null | undefined) => (raw ?? "").trim();

/**
 * Adoption-side effects of visit and handover events (UC22). Implements the
 * contract the appointment context calls inside its own transaction.
 */
export function createOutcomeContract(
  deps: AdoptionDeps,
): AdoptionOutcomeContract {
  return {
    async getRequestForAppointment(tx, actor, applicationId) {
      if (!UUID.test(applicationId)) return null;
      // Pet row first, then the application, so a concurrent outcome cannot deadlock with this read.
      const locked = await lockPetThenApplication(deps, tx, applicationId);
      if (!locked) return null;
      const allowed =
        actor.userId === locked.app.userId ||
        isStaffOf(actor, locked.app.shelterId);
      if (!allowed) return null;
      return toRequestFacts(deps, tx, locked.app);
    },
    applyVisitOutcome: (tx, input) => applyVisitOutcome(deps, tx, input),
    completeHandover: (tx, input) => completeHandover(deps, tx, input),
  };
}

async function toRequestFacts(
  deps: AdoptionDeps,
  tx: Tx,
  app: ApplicationRecord,
): Promise<RequestForAppointment> {
  const furtherReview = await deps.repo.openFurtherReviewVisit(tx, app.id);
  const conclusion = await deps.repo.findConclusion(tx, app.id);
  const holder =
    app.status === "Approved for Visit" ||
    app.status === "Approved for Handover";
  return {
    applicationId: app.id,
    ownerUserId: app.userId,
    shelterId: app.shelterId,
    petId: app.petId,
    status: app.status,
    isHolder: holder,
    hasSuitableDecision:
      app.status === "Approved for Handover" ||
      app.status === "Completed" ||
      conclusion?.result === "Suitable",
    furtherReviewUnresolved:
      app.status === "Approved for Visit" && furtherReview !== null,
  };
}

async function applyVisitOutcome(
  deps: AdoptionDeps,
  tx: Tx,
  input: {
    actor: Actor;
    applicationId: string;
    appointmentId: string;
    outcome: VisitOutcome;
    reason?: string | null;
  },
): Promise<OutcomeResult> {
  const { actor, applicationId, appointmentId, outcome } = input;
  if (actor.role !== "Staff" || !UUID.test(applicationId)) return notFound();
  const locked = await lockPetThenApplication(deps, tx, applicationId);
  if (!locked || !isStaffOf(actor, locked.app.shelterId)) return notFound();
  const { pet, app } = locked;

  // A repeated recording returns the saved outcome without repeating any effect.
  const saved = await deps.repo.findVisitOutcome(tx, appointmentId);
  if (saved) {
    if (saved.applicationId !== applicationId) return notFound();
    return saved.outcome === outcome
      ? { kind: "ok", repeated: true }
      : conflict("outcome_already_recorded", { outcome: saved.outcome });
  }

  if (app.status !== "Approved for Visit")
    return conflict("not_visit_holder", { status: app.status });
  const reason = cleanReason(input.reason);
  if (outcome === "NotSuitable") {
    if (reason === "") return validation({ reason: "Vui lòng ghi lý do." });
    if (reason.length > REASON_MAX)
      return validation({ reason: `Tối đa ${REASON_MAX} ký tự.` });
  }

  await deps.repo.insertVisitOutcome(tx, {
    applicationId,
    appointmentId,
    outcome,
    reason: outcome === "NotSuitable" ? reason : null,
    decidedBy: actor.userId,
  });

  if (outcome === "Suitable") {
    await moveToHandover(
      deps,
      tx,
      app,
      pet,
      actor.userId,
      "visit_suitable",
      appointmentId,
    );
  } else if (outcome === "NotSuitable") {
    await endApplication(deps, tx, app, pet, {
      to: "Rejected",
      reason,
      actorUserId: actor.userId,
    });
  } else {
    await deps.repo.addEvent(tx, {
      applicationId,
      actorUserId: actor.userId,
      eventType: "visit_further_review",
      fromStatus: "Approved for Visit",
      toStatus: "Approved for Visit",
      reason: null,
    });
  }
  return { kind: "ok", repeated: false };
}

async function moveToHandover(
  deps: AdoptionDeps,
  tx: Tx,
  app: ApplicationRecord,
  pet: PetLock,
  actorUserId: string,
  eventType: "visit_suitable" | "conclusion_suitable",
  evidenceId: string,
): Promise<void> {
  if (
    !(await deps.repo.updateStatus(
      tx,
      app.id,
      "Approved for Visit",
      "Approved for Handover",
      null,
    ))
  ) {
    throw new StaleStateError(app.id);
  }
  await deps.repo.addEvent(tx, {
    applicationId: app.id,
    actorUserId,
    eventType,
    fromStatus: "Approved for Visit",
    toStatus: "Approved for Handover",
    reason: null,
  });
  await deps.notifications.publish(tx, [
    {
      type: "application_handover_approved",
      recipient: { kind: "user", userId: app.userId },
      summary: SUMMARIES.handoverApproved(pet.name),
      targetType: "adoption_application",
      targetId: app.id,
      dedupeKey: `app:${app.id}:handover-approved:${evidenceId}`,
    },
  ]);
}

export type ConclusionResult = { kind: "ok"; repeated: boolean } | Failure;

/**
 * UC22-A2: one final conclusion on the holder after a visit that was marked
 * Further review needed. It cites that visit, keeps the original outcome, and
 * at most one conclusion takes effect even when two Staff act at once.
 */
export async function concludeAfterVisit(
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
  input: {
    visitAppointmentId: string;
    result: "Suitable" | "NotSuitable";
    reason?: string;
  },
): Promise<ConclusionResult> {
  if (!actor) return unauthenticated();
  if (
    actor.role !== "Staff" ||
    !UUID.test(applicationId) ||
    !UUID.test(input.visitAppointmentId)
  ) {
    return notFound();
  }
  const reason = cleanReason(input.reason);
  if (input.result === "NotSuitable") {
    if (reason === "") return validation({ reason: "Vui lòng ghi lý do." });
    if (reason.length > REASON_MAX)
      return validation({ reason: `Tối đa ${REASON_MAX} ký tự.` });
  }
  try {
    return await deps.run(async (tx): Promise<ConclusionResult> => {
      const locked = await lockPetThenApplication(deps, tx, applicationId);
      if (!locked || !isStaffOf(actor, locked.app.shelterId)) return notFound();
      const { pet, app } = locked;

      const existing = await deps.repo.findConclusion(tx, applicationId);
      if (existing) {
        return existing.result === input.result &&
          existing.visitAppointmentId === input.visitAppointmentId
          ? { kind: "ok", repeated: true }
          : conflict("already_concluded", { result: existing.result });
      }
      // A withdrawn, closed, rejected, or completed application cannot take a conclusion;
      // a pet that went Not Ready closed the application, so this also covers D2-A.
      if (
        app.status !== "Approved for Visit" ||
        pet.availability !== "On Hold"
      ) {
        return conflict("not_concludable", { status: app.status });
      }
      const visit = await deps.repo.findVisitOutcome(
        tx,
        input.visitAppointmentId,
      );
      // The visit must belong to this application and still be awaiting a conclusion.
      if (!visit || visit.applicationId !== applicationId)
        return conflict("wrong_visit");
      if (visit.outcome !== "FurtherReview") return conflict("wrong_visit");

      await deps.repo.insertConclusion(tx, {
        applicationId,
        visitAppointmentId: input.visitAppointmentId,
        result: input.result,
        reason: input.result === "NotSuitable" ? reason : null,
        decidedBy: actor.userId,
      });
      if (input.result === "Suitable") {
        await moveToHandover(
          deps,
          tx,
          app,
          pet,
          actor.userId,
          "conclusion_suitable",
          input.visitAppointmentId,
        );
      } else {
        await endApplication(deps, tx, app, pet, {
          to: "Rejected",
          reason,
          actorUserId: actor.userId,
        });
      }
      return { kind: "ok", repeated: false };
    });
  } catch (error) {
    if (error instanceof StaleStateError) return conflict("stale");
    throw error;
  }
}

async function completeHandover(
  deps: AdoptionDeps,
  tx: Tx,
  input: { actor: Actor; applicationId: string; appointmentId: string },
): Promise<OutcomeResult> {
  const { actor, applicationId, appointmentId } = input;
  if (actor.role !== "Staff" || !UUID.test(applicationId)) return notFound();
  const locked = await lockPetThenApplication(deps, tx, applicationId);
  if (!locked || !isStaffOf(actor, locked.app.shelterId)) return notFound();
  const { pet, app } = locked;

  if (app.status === "Completed") return { kind: "ok", repeated: true };
  // Handover needs the holder in Approved for Handover, i.e. a Suitable decision exists.
  if (
    app.status !== "Approved for Handover" ||
    pet.availability !== "On Hold"
  ) {
    return conflict("handover_gate", { status: app.status });
  }

  if (
    !(await deps.repo.updateStatus(
      tx,
      app.id,
      "Approved for Handover",
      "Completed",
      null,
    ))
  ) {
    throw new StaleStateError(app.id);
  }
  await deps.repo.addEvent(tx, {
    applicationId,
    actorUserId: actor.userId,
    eventType: "completed",
    fromStatus: "Approved for Handover",
    toStatus: "Completed",
    reason: null,
  });
  if (!(await deps.pets.markAdopted(tx, app.petId)))
    throw new StaleStateError(app.id);
  // Other open appointments of the holder end; the confirmed handover was completed by the caller.
  await deps.appointments.cancelActive(
    tx,
    { kind: "adoption", id: applicationId },
    REASONS.petAdopted,
    actor.userId,
  );
  // The pet is Adopted now, so the waitlist is closed with a reason (not returned to review).
  const waitlistEvents = await releaseHold(
    deps,
    tx,
    app,
    { ...pet, availability: "Adopted" },
    actor.userId,
  );
  await deps.notifications.publish(tx, [
    {
      type: "application_completed",
      recipient: { kind: "user", userId: app.userId },
      summary: SUMMARIES.completed(pet.name),
      targetType: "adoption_application",
      targetId: applicationId,
      dedupeKey: `app:${applicationId}:completed:${appointmentId}`,
    },
    ...waitlistEvents,
  ]);
  return { kind: "ok", repeated: false };
}
