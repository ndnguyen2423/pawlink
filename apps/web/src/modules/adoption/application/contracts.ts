import type { Tx } from "../../../shared/db/transaction";
import type { Failure } from "../../../shared/result";
import type { Actor } from "../../identity/application/contracts";
import type { ApplicationStatus } from "../domain/status";

/**
 * Stable contracts the `adoption` context exposes to the appointment context
 * (design D6). All run inside the caller's transaction.
 *
 * Lock order: these methods take the pet row lock first and then the
 * application row lock. The caller MUST call them before it locks any
 * appointment row, and MUST set the visit or handover appointment to
 * Completed before calling, so that ending the application does not cancel the
 * very appointment being recorded.
 */
export type VisitOutcome = "Suitable" | "NotSuitable" | "FurtherReview";

export interface RequestForAppointment {
  applicationId: string;
  ownerUserId: string;
  shelterId: string;
  petId: string;
  status: ApplicationStatus;
  /** The application currently holds the pet (Approved for Visit or Approved for Handover). */
  isHolder: boolean;
  /** A Suitable decision exists (at the visit or by conclusion): handover may be scheduled. */
  hasSuitableDecision: boolean;
  /** A visit was marked Further review needed and no conclusion exists yet. */
  furtherReviewUnresolved: boolean;
}

export type OutcomeResult = { kind: "ok"; repeated: boolean } | Failure;

export interface AdoptionOutcomeContract {
  /** Eligibility facts for scheduling. Null unless the actor is the owner or Staff of the shelter. */
  getRequestForAppointment(
    tx: Tx,
    actor: Actor,
    applicationId: string,
  ): Promise<RequestForAppointment | null>;
  /** Applies a visit outcome. Staff of the application's shelter only. */
  applyVisitOutcome(
    tx: Tx,
    input: {
      actor: Actor;
      applicationId: string;
      appointmentId: string;
      outcome: VisitOutcome;
      reason?: string | null;
    },
  ): Promise<OutcomeResult>;
  /** Confirms the physical handover. Staff of the application's shelter only. */
  completeHandover(
    tx: Tx,
    input: { actor: Actor; applicationId: string; appointmentId: string },
  ): Promise<OutcomeResult>;
}
