import type { Tx } from "../../../shared/db/transaction";
import type { PolicyTopic } from "../domain/policy";

/** The shelter policy text an applicant reads and acknowledges (OP04). */
export interface ShelterPolicy {
  versionId: string;
  version: number;
  content: string;
}

/** Stable contract: the policy currently published by a shelter. */
export interface ShelterPolicyReader {
  current(
    tx: Tx,
    shelterId: string,
    topic?: PolicyTopic,
  ): Promise<ShelterPolicy | null>;
  /** Read outside a transaction, for showing the form. */
  currentOf(
    shelterId: string,
    topic?: PolicyTopic,
  ): Promise<ShelterPolicy | null>;
}

/** Name and time zone of a shelter: where intake handovers happen and how times are shown (PAW-52 D5). */
export interface ShelterProfile {
  shelterId: string;
  name: string;
  timezone: string;
}

export interface ShelterProfileReader {
  profile(shelterId: string): Promise<ShelterProfile | null>;
}
