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
   * Read-only check before a receipt writes anything: true when every open
   * appointment of the intake request is an Intake Handover of the same shelter.
   * It changes nothing and never repairs inconsistent data.
   */
  intakeScopeConsistent(
    tx: Tx,
    input: { intakeId: string; shelterId: string },
  ): Promise<boolean>;
  /**
   * UC23. Completes the Confirmed Intake Handover of the intake request, when
   * there is one, and cancels its other open appointments. Staff of the
   * intake's shelter only. Every open appointment must belong to that
   * shelter and every update must apply; otherwise it returns a failure and
   * the caller rolls its own writes back.
   */
  completeIntakeHandover(
    tx: Tx,
    input: { actor: Actor; intakeId: string },
  ): Promise<{ kind: "ok"; appointmentId: string | null } | Failure>;
}
