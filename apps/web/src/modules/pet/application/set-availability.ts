import type { TransactionRunner } from "../../../shared/db/transaction";
import {
  conflict,
  notFound,
  unauthenticated,
  type Failure,
} from "../../../shared/result";
import { isStaffOf, type Actor } from "../../identity/application/contracts";
import type { PetAvailabilityContract, PetNotReadyHook } from "./contracts";

export type SetAvailabilityResult = { kind: "ok"; repeated: boolean } | Failure;

export interface SetAvailabilityDeps {
  run: TransactionRunner;
  pets: PetAvailabilityContract;
  onNotReady: PetNotReadyHook;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Interim staff control for D2-A (design D13): move a pet of the Staff's own
 * shelter to Not Ready or back to Available. An Adopted pet cannot be changed.
 * A pet On Hold that becomes Not Ready first closes its active applications in
 * the same transaction through the adoption hook; returning to Available
 * never reopens them.
 */
export async function setPetAvailability(
  deps: SetAvailabilityDeps,
  actor: Actor | null,
  petId: string,
  target: "Not Ready" | "Available",
): Promise<SetAvailabilityResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "Staff" || !UUID.test(petId)) return notFound();

  return deps.run(async (tx): Promise<SetAvailabilityResult> => {
    const pet = await deps.pets.lockForUpdate(tx, petId);
    // Another shelter's pet looks the same as a missing one.
    if (!pet || !isStaffOf(actor, pet.shelterId)) return notFound();
    if (pet.availability === target) return { kind: "ok", repeated: true };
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
    return { kind: "ok", repeated: false };
  });
}
