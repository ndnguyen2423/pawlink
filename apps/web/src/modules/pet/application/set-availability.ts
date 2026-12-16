import type { Tx, TransactionRunner } from "../../../shared/db/transaction";
import type { PetLock } from "./contracts";
import {
  conflict,
  validation,
  notFound,
  unauthenticated,
  type Failure,
} from "../../../shared/result";
import { isStaffOf, type Actor } from "../../identity/application/contracts";
import type { PetAvailabilityContract, PetNotReadyHook } from "./contracts";

export type SetAvailabilityResult = { kind: "ok"; repeated: boolean } | Failure;

export interface SetAvailabilityDeps {
  run: TransactionRunner;
  pets: PetAvailabilityContract & {
    recordChange(
      tx: Tx,
      pet: PetLock,
      actorId: string,
      target: "Not Ready" | "Available",
      reason: string,
    ): Promise<void>;
  };
  onNotReady: PetNotReadyHook;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Staff control for D2-A (design D13): move a pet of the Staff's own
 * shelter to Not Ready or back to Available. An Adopted pet cannot be changed.
 * A pet On Hold that becomes Not Ready first closes its active applications in
 * the same transaction through the adoption hook; returning to Available
 * never reopens them.
 */
export async function setPetAvailability(
  deps: SetAvailabilityDeps,
  actor: Actor | null,
  petId: string,
  target: string,
  reason = "",
  version?: string,
): Promise<SetAvailabilityResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "Staff" || !UUID.test(petId)) return notFound();

  return deps.run(async (tx): Promise<SetAvailabilityResult> => {
    const pet = await deps.pets.lockForUpdate(tx, petId);
    // Another shelter's pet looks the same as a missing one.
    if (!pet || !isStaffOf(actor, pet.shelterId)) return notFound();
    if (version !== undefined && pet.version !== version)
      return conflict("stale");
    if (target !== "Available" && target !== "Not Ready")
      return conflict("invalid_transition");
    if (pet.availability === target) return { kind: "ok", repeated: true };
    if (
      reason.includes("\u0000") ||
      reason.length > 500 ||
      (pet.availability === "On Hold" &&
        target === "Not Ready" &&
        !reason.trim())
    )
      return validation({ reason: "Cần ghi lý do hợp lệ, tối đa 500 ký tự." });
    if (pet.availability === "Adopted") return conflict("adopted");

    if (target === "Not Ready") {
      if (pet.availability === "On Hold") {
        await deps.onNotReady.onNotReadyWhileOnHold(tx, petId, actor.userId);
      }
      if (!(await deps.pets.markNotReady(tx, petId))) return conflict("stale");
    } else {
      if (!(await deps.pets.markAvailable(tx, petId)))
        return conflict("invalid_transition");
    }
    await deps.pets.recordChange(tx, pet, actor.userId, target, reason.trim());
    return { kind: "ok", repeated: false };
  });
}
