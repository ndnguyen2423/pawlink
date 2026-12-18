import type { Tx } from "../../../shared/db/transaction";
import type { AgeGroup, Size, Species } from "../domain/values";

/** The complete eligible pool for UC13. No contact, intake or staff-only fields. */
export interface MatchingCandidate {
  id: string;
  name: string;
  species: Species;
  ageGroup: AgeGroup | null;
  size: Size | null;
  /** Recorded breed text, used to tell a parrot from a rabbit within species Other. */
  breed?: string | null;
  traits: string[];
}

export interface MatchingCandidateReader {
  eligibleCandidates(): Promise<MatchingCandidate[]>;
}

/**
 * Stable contracts the `pet` context exposes to other contexts. Every
 * operation runs inside the caller's transaction (design D6) and fails closed:
 * it changes nothing unless the pet is in an allowed source state.
 */
export interface PetLock {
  version: string;
  petId: string;
  shelterId: string;
  name: string;
  availability: "Not Ready" | "Available" | "On Hold" | "Adopted";
  /** True when the pet is Published and Available, i.e. open to new applications (BR02). */
  openToApplications: boolean;
}

export interface PetAvailabilityContract {
  /** Row lock shared with other applicants, exclusive against a hold change. */
  lockForApplication(tx: Tx, petId: string): Promise<PetLock | null>;
  /** Exclusive row lock for hold, release, adoption, and Not Ready changes. */
  lockForUpdate(tx: Tx, petId: string): Promise<PetLock | null>;
  /** Available to On Hold. False when the pet was not Available. */
  hold(tx: Tx, petId: string): Promise<boolean>;
  /** On Hold to Available. False when the pet was not On Hold. */
  release(tx: Tx, petId: string): Promise<boolean>;
  /** On Hold to Adopted. False when the pet was not On Hold. */
  markAdopted(tx: Tx, petId: string): Promise<boolean>;
  /** Available or On Hold to Not Ready. False when already Not Ready or Adopted. */
  markNotReady(tx: Tx, petId: string): Promise<boolean>;
  /** Not Ready to Available. False when the pet was not Not Ready. */
  markAvailable(tx: Tx, petId: string): Promise<boolean>;
}

export interface PetSummaryView {
  id: string;
  name: string;
  /** Whether the public pet page may be linked (Published and Available). */
  publiclyVisible: boolean;
}

export interface PetSummaryReader {
  summaries(petIds: readonly string[]): Promise<PetSummaryView[]>;
}

/**
 * Implemented by the adoption context and called inside the pet transaction
 * when a pet that is On Hold becomes Not Ready (D2-A), before the pet changes.
 */
export interface PetNotReadyHook {
  onNotReadyWhileOnHold(
    tx: Tx,
    petId: string,
    actorUserId: string,
  ): Promise<void>;
}

/**
 * Stable contract for UC23: the internal pet record created when an intake
 * request is received. The pet starts Not Ready and Draft with no photos, so
 * it is never public. The unique link to the intake makes a second record
 * impossible; a repeat returns the existing one.
 */
export interface PetIntakeContract {
  /** UC23 transfers identifiers and species only. Staff author public text in UC18. */
  createFromIntake(
    tx: Tx,
    input: {
      intakeRequestId: string;
      shelterId: string;
      species: "Dog" | "Cat" | "Other";
    },
  ): Promise<{ petId: string; created: boolean }>;
}
