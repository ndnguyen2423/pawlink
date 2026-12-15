import type { Actor } from "../../identity/application/contracts";
import {
  allowedActions,
  isTypeEligible,
  type AppointmentAction,
  type EligibilityRequest,
  type Party,
} from "../domain/appointment";
import { formatInZone, toZonedFields } from "../domain/time";
import type { AppointmentDeps, AppointmentView } from "./ports";
import { UUID } from "./scope";

const ANSWERS: readonly AppointmentAction[] = [
  "confirm",
  "counter",
  "reschedule",
];

export interface AppointmentItem extends AppointmentView {
  /** Start time shown with the shelter's zone, identical for both parties. */
  startsAtText: string;
  /** Form prefill for a changed time, in the shelter zone. */
  startsAtFields: { date: string; time: string };
  actions: AppointmentAction[];
  /** The party of the viewer, used by the panel for wording. */
  viewer: Party;
}

/**
 * Appointments of one request for the signed-in owner or for Staff of the
 * request's shelter. With `request`, answers that the request no longer allows are not offered. The query itself filters by owner or shelter, so another
 * person's request yields an empty list, the same as a missing one.
 */
export async function listAppointments(
  deps: AppointmentDeps,
  actor: Actor,
  requestId: string,
  zone: string,
  request?: EligibilityRequest,
): Promise<AppointmentItem[]> {
  if (!UUID.test(requestId)) return [];
  const party: Party = actor.role === "Staff" ? "Staff" : "User";
  const rows =
    party === "Staff"
      ? await deps.reader.forRequestOfShelters(requestId, actor.shelterIds)
      : await deps.reader.forRequestOfOwner(requestId, actor.userId);
  return rows.map((a) => ({
    ...a,
    startsAtText: formatInZone(a.startsAt, zone),
    startsAtFields: toZonedFields(a.startsAt, zone),
    actions: allowedActions(a.status, party, a.proposedByRole).filter(
      // Hide answers the server would refuse because the request has moved on.
      (action) =>
        !request ||
        !ANSWERS.includes(action) ||
        isTypeEligible(request, a.type),
    ),
    viewer: party,
  }));
}
