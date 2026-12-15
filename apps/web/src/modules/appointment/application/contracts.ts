import type { Tx } from "../../../shared/db/transaction";
import type { Failure } from "../../../shared/result";
import type { Actor } from "../../identity/application/contracts";

export type RequestRef = { kind: "adoption" | "intake"; id: string };

/**
 * Stable contract the appointment context offers the request contexts.
 * Both run inside the caller's transaction, after the caller locked its own
 * request row (pet row, request row, then appointment rows).
 */
export interface AppointmentLifecycle {
  /** Cancels Pending Confirmation and Confirmed appointments of the request. Final ones are kept. */
  cancelActive(
    tx: Tx,
    request: RequestRef,
    reason: string,
    actorUserId: string,
  ): Promise<void>;
  /**
   * UC23. Completes the Confirmed Intake Handover of the intake request, when
   * there is one, and cancels its other open appointments. Staff of the
   * intake's shelter only.
   */
  completeIntakeHandover(
    tx: Tx,
    input: { actor: Actor; intakeId: string },
  ): Promise<{ kind: "ok"; appointmentId: string | null } | Failure>;
}
