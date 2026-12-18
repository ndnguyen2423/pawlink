import type { NotificationEvent } from "../../identity/application/contracts";
import type { PetLock } from "../../pet/application/contracts";
import type { Tx } from "../../../shared/db/transaction";
import { isHolder, type ApplicationStatus } from "../domain/status";
import { REASONS, SUMMARIES } from "./messages";
import type { AdoptionDeps, ApplicationRecord } from "./ports";

export type EndingStatus = "Withdrawn" | "Rejected" | "Closed";

/** Thrown inside a transaction when a guarded write finds the state already changed. */
export class StaleStateError extends Error {
  constructor(readonly applicationId: string) {
    super("The application changed before this write.");
  }
}

const eventTypes: Record<EndingStatus, string> = {
  Withdrawn: "withdrawn",
  Rejected: "rejected",
  Closed: "closed",
};

function applicantSummary(to: EndingStatus, pet: string): string {
  return to === "Rejected" ? SUMMARIES.rejected(pet) : SUMMARIES.closed(pet);
}

/**
 * Ends an application (withdrawn, rejected, or closed) as one operation:
 * saves the status and the event, cancels its open appointments, releases the
 * pet when the application held it, and notifies each party for their own
 * scope (design D5, spec "Releasing the hold").
 *
 * The caller has locked the pet row first and then this application, and has
 * checked ownership or shelter scope and that the transition is allowed.
 */
export async function endApplication(
  deps: AdoptionDeps,
  tx: Tx,
  app: ApplicationRecord,
  pet: PetLock,
  input: { to: EndingStatus; reason: string | null; actorUserId: string },
): Promise<void> {
  const wasHolder = isHolder(app.status);
  const from: ApplicationStatus = app.status;
  const updated = await deps.repo.updateStatus(
    tx,
    app.id,
    from,
    input.to,
    input.reason,
  );
  if (!updated) throw new StaleStateError(app.id);
  await deps.repo.addEvent(tx, {
    applicationId: app.id,
    actorUserId: input.actorUserId,
    eventType: eventTypes[input.to],
    fromStatus: from,
    toStatus: input.to,
    reason: input.reason,
  });
  await deps.appointments.cancelActive(
    tx,
    { kind: "adoption", id: app.id },
    input.reason ?? REASONS.withdrawnDefault,
    input.actorUserId,
  );

  const events: NotificationEvent[] = [];
  if (input.to === "Withdrawn") {
    events.push({
      type: "application_withdrawn",
      recipient: { kind: "shelter", shelterId: app.shelterId },
      summary: SUMMARIES.withdrawnShelter(pet.name),
      targetType: "adoption_application",
      targetId: app.id,
      dedupeKey: `app:${app.id}:withdrawn`,
    });
  } else {
    events.push({
      type: `application_${eventTypes[input.to]}`,
      recipient: { kind: "user", userId: app.userId },
      summary: applicantSummary(input.to, pet.name),
      targetType: "adoption_application",
      targetId: app.id,
      dedupeKey: `app:${app.id}:${eventTypes[input.to]}`,
    });
  }

  if (wasHolder) {
    events.push(...(await releaseHold(deps, tx, app, pet, input.actorUserId)));
  }
  await deps.notifications.publish(tx, events);
}

/**
 * The holder ended before handover. A pet that is still On Hold returns to
 * Available and Waitlisted applications go back to Under Review, with no
 * automatic new holder. A pet that is no longer eligible keeps its real state
 * and the Waitlisted applications are closed with a reason.
 */
export async function releaseHold(
  deps: AdoptionDeps,
  tx: Tx,
  holder: ApplicationRecord,
  pet: PetLock,
  actorUserId: string,
): Promise<NotificationEvent[]> {
  const events: NotificationEvent[] = [];
  const waiting = (
    await deps.repo.lockActiveOfPet(tx, holder.petId, holder.id)
  ).filter((a) => a.status === "Waitlisted");
  const stillEligible = pet.availability === "On Hold";
  if (stillEligible) {
    await deps.pets.release(tx, holder.petId);
  }
  for (const other of waiting) {
    if (stillEligible) {
      const ok = await deps.repo.updateStatus(
        tx,
        other.id,
        "Waitlisted",
        "Under Review",
        null,
      );
      if (!ok) throw new StaleStateError(other.id);
      await deps.repo.addEvent(tx, {
        applicationId: other.id,
        actorUserId,
        eventType: "released_to_review",
        fromStatus: "Waitlisted",
        toStatus: "Under Review",
        reason: null,
      });
      events.push({
        type: "application_released",
        recipient: { kind: "user", userId: other.userId },
        summary: SUMMARIES.releasedToReview(pet.name),
        targetType: "adoption_application",
        targetId: other.id,
        dedupeKey: `app:${other.id}:released:${holder.id}`,
      });
    } else {
      const reason =
        pet.availability === "Adopted"
          ? REASONS.petAdopted
          : REASONS.petNotReady;
      const ok = await deps.repo.updateStatus(
        tx,
        other.id,
        "Waitlisted",
        "Closed",
        reason,
      );
      if (!ok) throw new StaleStateError(other.id);
      await deps.repo.addEvent(tx, {
        applicationId: other.id,
        actorUserId,
        eventType: "closed_pet_unavailable",
        fromStatus: "Waitlisted",
        toStatus: "Closed",
        reason,
      });
      await deps.appointments.cancelActive(
        tx,
        { kind: "adoption", id: other.id },
        reason,
        actorUserId,
      );
      events.push({
        type: "application_closed",
        recipient: { kind: "user", userId: other.userId },
        summary:
          pet.availability === "Adopted"
            ? SUMMARIES.closedPetAdopted(pet.name)
            : SUMMARIES.closedPetNotReady(pet.name),
        targetType: "adoption_application",
        targetId: other.id,
        dedupeKey: `app:${other.id}:closed`,
      });
    }
  }
  return events;
}
