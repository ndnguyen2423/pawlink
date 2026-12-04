import {
  conflict,
  notFound,
  unauthenticated,
  type Failure,
} from "../../../shared/result";
import type { Actor } from "../../identity/application/contracts";
import { isTerminal } from "../domain/status";
import { canTransition } from "../domain/transitions";
import { endApplication, StaleStateError } from "./ending";
import type { AdoptionDeps } from "./ports";
import { UUID } from "./queries";

export type WithdrawResult = { kind: "ok"; repeated: boolean } | Failure;

const REASON_MAX = 500;

/**
 * UC11. The owner withdraws an application in any non-terminal status,
 * including Waitlisted, Approved for Visit, and Approved for Handover. A
 * non-holder leaves the holder and the queue untouched; a holder follows the
 * release rules. Lock order is pet row first, then the application.
 */
export async function withdrawApplication(
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
  rawReason?: string,
): Promise<WithdrawResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "User" || !UUID.test(applicationId)) return notFound();
  const reason = (rawReason ?? "").trim().slice(0, REASON_MAX) || null;

  try {
    return await deps.run(async (tx): Promise<WithdrawResult> => {
      const petId = await deps.repo.petOfOwned(tx, applicationId, actor.userId);
      if (!petId) return notFound();
      const pet = await deps.pets.lockForUpdate(tx, petId);
      const app = await deps.repo.lockById(tx, applicationId);
      if (!pet || !app || app.userId !== actor.userId) return notFound();

      // A repeated confirmation returns the saved outcome without repeating effects.
      if (app.status === "Withdrawn") return { kind: "ok", repeated: true };
      if (isTerminal(app.status) || !canTransition(app.status, "Withdrawn")) {
        return conflict("already_terminal", { status: app.status });
      }
      await endApplication(deps, tx, app, pet, {
        to: "Withdrawn",
        reason,
        actorUserId: actor.userId,
      });
      return { kind: "ok", repeated: false };
    });
  } catch (error) {
    if (error instanceof StaleStateError) return conflict("stale");
    throw error;
  }
}
