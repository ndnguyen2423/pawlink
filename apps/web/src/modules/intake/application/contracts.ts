import type { Tx } from "../../../shared/db/transaction";
import type { Actor } from "../../identity/application/contracts";

/** What the appointment context may know about an intake request (stable contract). */
export interface IntakeForAppointment {
  intakeId: string;
  ownerUserId: string;
  shelterId: string;
  status: string;
  animalName: string;
}

export interface IntakeGateway {
  /**
   * Locks the intake row and returns it only to its owner or to Staff of its
   * shelter; null otherwise, which callers treat as not found.
   */
  getForAppointment(
    tx: Tx,
    actor: Actor,
    intakeId: string,
  ): Promise<IntakeForAppointment | null>;
}
