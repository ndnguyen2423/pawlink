import type { Tx } from "../../../shared/db/transaction";
import {
  conflict,
  notFound,
  unauthenticated,
  validation,
  type Failure,
} from "../../../shared/result";
import { isStaffOf, type Actor } from "../../identity/application/contracts";
import { COMPETING_STATUSES, isHolder } from "../domain/status";
import { canTransition } from "../domain/transitions";
import { endApplication, StaleStateError, type EndingStatus } from "./ending";
import { REASONS, SUMMARIES } from "./messages";
import type { AdoptionDeps } from "./ports";
import { UUID } from "./queries";

export type ReviewResult = { kind: "ok"; repeated: boolean } | Failure;

export const REASON_MAX = 500;
export const QUESTION_MAX = 1000;

/** Staff act only on applications of shelters they are an active member of (BR01). */
async function inScope(
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
): Promise<
  | { ok: true; actor: Actor; petId: string; shelterId: string }
  | { ok: false; failure: Failure }
> {
  if (!actor) return { ok: false, failure: unauthenticated() };
  if (actor.role !== "Staff" || !UUID.test(applicationId))
    return { ok: false, failure: notFound() };
  const info = await deps.run((tx) => deps.repo.petOf(tx, applicationId));
  // Missing, malformed and another shelter's application all give not_found.
  if (!info || !isStaffOf(actor, info.shelterId))
    return { ok: false, failure: notFound() };
  return { ok: true, actor, petId: info.petId, shelterId: info.shelterId };
}

const reasonText = (raw: string | undefined) => (raw ?? "").trim();

/** Submitted to Under Review. */
export async function startReview(
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
): Promise<ReviewResult> {
  const scope = await inScope(deps, actor, applicationId);
  if (!scope.ok) return scope.failure;
  try {
    return await deps.run(async (tx): Promise<ReviewResult> => {
      const app = await deps.repo.lockById(tx, applicationId);
      if (!app || !isStaffOf(scope.actor, app.shelterId)) return notFound();
      if (app.status === "Under Review") return { kind: "ok", repeated: true };
      if (app.status !== "Submitted")
        return conflict("not_submitted", { status: app.status });
      const [pet] = await deps.petSummaries.summaries([app.petId]);
      if (
        !(await deps.repo.updateStatus(
          tx,
          app.id,
          "Submitted",
          "Under Review",
          null,
        ))
      ) {
        throw new StaleStateError(app.id);
      }
      await deps.repo.addEvent(tx, {
        applicationId: app.id,
        actorUserId: scope.actor.userId,
        eventType: "review_started",
        fromStatus: "Submitted",
        toStatus: "Under Review",
        reason: null,
      });
      await deps.notifications.publish(tx, [
        {
          type: "application_review_started",
          recipient: { kind: "user", userId: app.userId },
          summary: SUMMARIES.reviewStarted(pet?.name ?? "thú cưng"),
          targetType: "adoption_application",
          targetId: app.id,
          dedupeKey: `app:${app.id}:review-started`,
        },
      ]);
      return { kind: "ok", repeated: false };
    });
  } catch (error) {
    if (error instanceof StaleStateError) return conflict("stale");
    throw error;
  }
}

/** Under Review to Needs Information with a recorded question. */
export async function requestInformation(
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
  rawQuestion: string,
): Promise<ReviewResult> {
  const scope = await inScope(deps, actor, applicationId);
  if (!scope.ok) return scope.failure;
  const question = reasonText(rawQuestion);
  if (question === "")
    return validation({ question: "Vui lòng nhập câu hỏi cho người nộp." });
  if (question.length > QUESTION_MAX)
    return validation({ question: `Tối đa ${QUESTION_MAX} ký tự.` });
  try {
    return await deps.run(async (tx): Promise<ReviewResult> => {
      const app = await deps.repo.lockById(tx, applicationId);
      if (!app || !isStaffOf(scope.actor, app.shelterId)) return notFound();
      if (app.status === "Needs Information")
        return { kind: "ok", repeated: true };
      if (app.status !== "Under Review")
        return conflict("not_under_review", { status: app.status });
      const [pet] = await deps.petSummaries.summaries([app.petId]);
      if (
        !(await deps.repo.updateStatus(
          tx,
          app.id,
          "Under Review",
          "Needs Information",
          null,
        ))
      ) {
        throw new StaleStateError(app.id);
      }
      await deps.repo.addInformationRequest(
        tx,
        app.id,
        question,
        scope.actor.userId,
      );
      await deps.repo.addEvent(tx, {
        applicationId: app.id,
        actorUserId: scope.actor.userId,
        eventType: "information_requested",
        fromStatus: "Under Review",
        toStatus: "Needs Information",
        reason: question,
      });
      await deps.notifications.publish(tx, [
        {
          type: "information_requested",
          recipient: { kind: "user", userId: app.userId },
          summary: SUMMARIES.informationRequested(pet?.name ?? "thú cưng"),
          targetType: "adoption_application",
          targetId: app.id,
          dedupeKey: `app:${app.id}:info-requested:${scope.actor.userId}:${app.version}`,
        },
      ]);
      return { kind: "ok", repeated: false };
    });
  } catch (error) {
    if (error instanceof StaleStateError) return conflict("stale");
    throw error;
  }
}

/**
 * Selects the exclusive holder (UC20, BR04): the application becomes Approved
 * for Visit, the pet On Hold, and every other Submitted, Under Review, and
 * Needs Information application Waitlisted, all in one transaction under the
 * pet row lock. Of two simultaneous approvals exactly one succeeds.
 */
export async function approveForVisit(
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
): Promise<ReviewResult> {
  const scope = await inScope(deps, actor, applicationId);
  if (!scope.ok) return scope.failure;
  try {
    return await deps.run(async (tx): Promise<ReviewResult> => {
      const pet = await deps.pets.lockForUpdate(tx, scope.petId);
      if (!pet) return notFound();
      const active = await deps.repo.lockActiveOfPet(tx, scope.petId);
      const target = active.find((a) => a.id === applicationId);
      if (!target || !isStaffOf(scope.actor, target.shelterId)) {
        // Ended in the meantime: show the saved state instead of failing silently.
        const saved = await deps.repo.lockById(tx, applicationId);
        if (!saved || !isStaffOf(scope.actor, saved.shelterId))
          return notFound();
        return conflict("not_under_review", { status: saved.status });
      }
      // A repeated approval of the current holder returns the saved result.
      if (target.status === "Approved for Visit")
        return { kind: "ok", repeated: true };
      if (active.some((a) => isHolder(a.status)))
        return conflict("already_held");
      if (!pet.openToApplications) return conflict("pet_unavailable");
      if (target.status !== "Under Review")
        return conflict("not_under_review", { status: target.status });

      if (!(await deps.pets.hold(tx, scope.petId)))
        throw new StaleStateError(target.id);
      if (
        !(await deps.repo.updateStatus(
          tx,
          target.id,
          "Under Review",
          "Approved for Visit",
          null,
        ))
      ) {
        throw new StaleStateError(target.id);
      }
      await deps.repo.addEvent(tx, {
        applicationId: target.id,
        actorUserId: scope.actor.userId,
        eventType: "selected_for_visit",
        fromStatus: "Under Review",
        toStatus: "Approved for Visit",
        reason: null,
      });
      const events = [
        {
          type: "application_selected",
          recipient: { kind: "user" as const, userId: target.userId },
          summary: SUMMARIES.selected(pet.name),
          targetType: "adoption_application" as const,
          targetId: target.id,
          dedupeKey: `app:${target.id}:selected`,
        },
      ];
      for (const other of active) {
        if (
          other.id === target.id ||
          !COMPETING_STATUSES.includes(other.status)
        )
          continue;
        if (!canTransition(other.status, "Waitlisted")) continue;
        if (
          !(await deps.repo.updateStatus(
            tx,
            other.id,
            other.status,
            "Waitlisted",
            null,
          ))
        ) {
          throw new StaleStateError(other.id);
        }
        await deps.repo.addEvent(tx, {
          applicationId: other.id,
          actorUserId: scope.actor.userId,
          eventType: "waitlisted",
          fromStatus: other.status,
          toStatus: "Waitlisted",
          reason: null,
        });
        events.push({
          type: "application_waitlisted",
          recipient: { kind: "user", userId: other.userId },
          summary: SUMMARIES.waitlisted(pet.name),
          targetType: "adoption_application",
          targetId: other.id,
          dedupeKey: `app:${other.id}:waitlisted:${target.id}`,
        });
      }
      await deps.notifications.publish(tx, events);
      return { kind: "ok", repeated: false };
    });
  } catch (error) {
    if (error instanceof StaleStateError) return conflict("stale");
    throw error;
  }
}

async function endByStaff(
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
  to: Exclude<EndingStatus, "Withdrawn">,
  rawReason: string,
): Promise<ReviewResult> {
  const scope = await inScope(deps, actor, applicationId);
  if (!scope.ok) return scope.failure;
  const reason = reasonText(rawReason);
  if (reason === "") return validation({ reason: "Vui lòng ghi lý do." });
  if (reason.length > REASON_MAX)
    return validation({ reason: `Tối đa ${REASON_MAX} ký tự.` });
  try {
    return await deps.run(async (tx): Promise<ReviewResult> => {
      // Lock order: pet row first, then the application.
      const pet = await deps.pets.lockForUpdate(tx, scope.petId);
      const app = await deps.repo.lockById(tx, applicationId);
      if (!pet || !app || !isStaffOf(scope.actor, app.shelterId))
        return notFound();
      if (app.status === to) return { kind: "ok", repeated: true };
      if (!canTransition(app.status, to))
        return conflict("invalid_transition", { status: app.status });
      await endApplication(deps, tx, app, pet, {
        to,
        reason,
        actorUserId: scope.actor.userId,
      });
      return { kind: "ok", repeated: false };
    });
  } catch (error) {
    if (error instanceof StaleStateError) return conflict("stale");
    throw error;
  }
}

/** Rejected is a suitability decision; it needs a reason. */
export const rejectApplication = (
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
  reason: string,
) => endByStaff(deps, actor, applicationId, "Rejected", reason);

/** Closed is an operational ending; it needs a reason. */
export const closeApplication = (
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
  reason: string,
) => endByStaff(deps, actor, applicationId, "Closed", reason);

/**
 * D2-A: a pet On Hold becomes Not Ready. Every active application of the pet
 * is closed with a reason, its open appointments are cancelled, and each
 * applicant is told privately. Called by the pet context inside its transaction,
 * before the pet is marked Not Ready. Later availability never reopens them.
 */
export async function closeApplicationsForNotReady(
  deps: AdoptionDeps,
  tx: Tx,
  petId: string,
  actorUserId: string,
): Promise<void> {
  const active = await deps.repo.lockActiveOfPet(tx, petId);
  if (active.length === 0) return;
  const [pet] = await deps.petSummaries.summaries([petId]);
  const events = [];
  for (const app of active) {
    if (
      !(await deps.repo.updateStatus(
        tx,
        app.id,
        app.status,
        "Closed",
        REASONS.petNotReady,
      ))
    ) {
      throw new StaleStateError(app.id);
    }
    await deps.repo.addEvent(tx, {
      applicationId: app.id,
      actorUserId,
      eventType: "closed_pet_not_ready",
      fromStatus: app.status,
      toStatus: "Closed",
      reason: REASONS.petNotReady,
    });
    await deps.appointments.cancelActive(
      tx,
      { kind: "adoption", id: app.id },
      REASONS.petNotReady,
      actorUserId,
    );
    events.push({
      type: "application_closed",
      recipient: { kind: "user" as const, userId: app.userId },
      summary: SUMMARIES.closedPetNotReady(pet?.name ?? "thú cưng"),
      targetType: "adoption_application" as const,
      targetId: app.id,
      dedupeKey: `app:${app.id}:closed-not-ready`,
    });
  }
  await deps.notifications.publish(tx, events);
}
