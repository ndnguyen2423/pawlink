import type { Tx } from "../../../shared/db/transaction";
import { isStaffOf, type Actor } from "../../identity/application/contracts";
import type { Party } from "../domain/appointment";
import type { RequestForAppointment } from "../../adoption/application/contracts";
import type { AppointmentDeps } from "./ports";

export const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type RequestKind = "adoption" | "intake";

export interface RequestFacts {
  kind: RequestKind;
  requestId: string;
  ownerUserId: string;
  shelterId: string;
  status: string;
  /** Pet or animal name, for notifications to the recipient's own scope. */
  subject: string;
  adoption: RequestForAppointment | null;
}

/**
 * Loads the request through its context's contract, which locks the request
 * (pet row, then request row) and returns it only to its owner or to Staff of
 * its shelter. Null covers missing, foreign, and malformed ids alike.
 */
export async function loadRequest(
  deps: AppointmentDeps,
  tx: Tx,
  actor: Actor,
  kind: RequestKind,
  requestId: string,
): Promise<RequestFacts | null> {
  if (!UUID.test(requestId)) return null;
  if (kind === "adoption") {
    const a = await deps.adoption.getRequestForAppointment(
      tx,
      actor,
      requestId,
    );
    if (!a) return null;
    const pet = (await deps.petSummaries.summaries([a.petId]))[0];
    return {
      kind,
      requestId,
      ownerUserId: a.ownerUserId,
      shelterId: a.shelterId,
      status: a.status,
      subject: pet?.name ?? "thú cưng",
      adoption: a,
    };
  }
  const i = await deps.intake.getForAppointment(tx, actor, requestId);
  if (!i) return null;
  return {
    kind,
    requestId,
    ownerUserId: i.ownerUserId,
    shelterId: i.shelterId,
    status: i.status,
    subject: i.animalName,
    adoption: null,
  };
}

/** Which side the actor is on for this request, from server-side identity only. */
export function partyOf(
  actor: Actor,
  req: { ownerUserId: string; shelterId: string },
): Party | null {
  if (actor.role === "User" && actor.userId === req.ownerUserId) return "User";
  if (actor.role === "Staff" && isStaffOf(actor, req.shelterId)) return "Staff";
  return null;
}
