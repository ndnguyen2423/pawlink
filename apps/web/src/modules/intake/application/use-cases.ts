import {
  conflict,
  notFound,
  unauthenticated,
  type Failure,
} from "../../../shared/result";
import type { Actor } from "../../identity/application/contracts";
import { isStaffOf } from "../../identity/application/contracts";
import { canReceive, canWithdraw } from "../domain/status";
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
 * UC23. Only Staff of the shelter, only on Accepted for Handover, and only by
 * this explicit action (a Confirmed appointment or a passed time does nothing).
 * One transaction: Received with actor and time, the Intake Handover appointment
 * Completed, exactly one Not Ready and Draft pet, and a notification. A repeat
 * returns the saved receipt and the same pet.
 */
export async function confirmReceived(
  deps: IntakeDeps,
  actor: Actor | null,
  intakeId: string,
): Promise<ReceiveResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "Staff" || !UUID.test(intakeId)) return notFound();
  return deps.run(async (tx): Promise<ReceiveResult> => {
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
    const completed = await deps.appointments.completeIntakeHandover(tx, {
      actor,
      intakeId,
    });
    if (completed.kind !== "ok") return completed;
    const pet = await deps.pets.createFromIntake(tx, {
      intakeRequestId: intakeId,
      shelterId: intake.shelterId,
      name: intake.animalName,
      species: intake.species,
      description: intake.description,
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
