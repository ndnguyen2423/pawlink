export const INTAKE_STATUSES = [
  "Submitted",
  "Under Review",
  "Needs Information",
  "Accepted for Handover",
  "Received",
  "Declined",
  "Withdrawn",
  "Closed",
] as const;
export type IntakeStatus = (typeof INTAKE_STATUSES)[number];
export type IntakeKind = "Owner Surrender" | "Found Animal";

/** The approved transition rules of an intake request (specification, "Transition Rules"). */
export const TRANSITIONS: Record<IntakeStatus, readonly IntakeStatus[]> = {
  Submitted: ["Under Review", "Withdrawn", "Closed"],
  "Under Review": [
    "Needs Information",
    "Accepted for Handover",
    "Declined",
    "Withdrawn",
    "Closed",
  ],
  "Needs Information": ["Under Review", "Withdrawn", "Closed"],
  "Accepted for Handover": ["Received", "Withdrawn", "Closed"],
  Received: [],
  Declined: [],
  Withdrawn: [],
  Closed: [],
};

export const canTransition = (from: IntakeStatus, to: IntakeStatus): boolean =>
  TRANSITIONS[from].includes(to);

/** UC25: the owner may withdraw until the animal is received. */
export const canWithdraw = (s: IntakeStatus): boolean =>
  canTransition(s, "Withdrawn");

/** UC23: receipt is confirmed only on an accepted request. */
export const canReceive = (s: IntakeStatus): boolean =>
  canTransition(s, "Received");

/** The decisions Staff can take on a request, by name. */
export type StaffDecision =
  "start_review" | "ask" | "accept" | "decline" | "close";

export const DECISION_TARGET: Record<StaffDecision, IntakeStatus> = {
  start_review: "Under Review",
  ask: "Needs Information",
  accept: "Accepted for Handover",
  decline: "Declined",
  close: "Closed",
};

/** Declined and Closed always need a reason (BR13). */
export const needsReason = (d: StaffDecision): boolean =>
  d === "decline" || d === "close";

/**
 * Staff decisions available now. `ask`, `accept` and `decline` need a request
 * under review; closing is possible in every non-final state. Used by the
 * server and by the screen so they agree.
 */
export function availableDecisions(s: IntakeStatus): StaffDecision[] {
  return (Object.keys(DECISION_TARGET) as StaffDecision[]).filter(
    (d) =>
      canTransition(s, DECISION_TARGET[d]) &&
      // Only the owner's answer takes a request back from Needs Information.
      !(d === "start_review" && s !== "Submitted"),
  );
}
