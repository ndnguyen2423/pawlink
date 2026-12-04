import type { Tx } from "../../../shared/db/transaction";

/** The shelter policy text an applicant reads and acknowledges (OP04). */
export interface ShelterPolicy {
  versionId: string;
  version: number;
  content: string;
}

/** Stable contract: the policy currently published by a shelter. */
export interface ShelterPolicyReader {
  current(tx: Tx, shelterId: string): Promise<ShelterPolicy | null>;
  /** Read outside a transaction, for showing the form. */
  currentOf(shelterId: string): Promise<ShelterPolicy | null>;
}
