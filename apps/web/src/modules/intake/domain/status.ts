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

const WITHDRAWABLE: readonly IntakeStatus[] = [
  "Submitted",
  "Under Review",
  "Needs Information",
  "Accepted for Handover",
];

/** UC25: the owner may withdraw until the animal is received. */
export const canWithdraw = (s: IntakeStatus): boolean =>
  WITHDRAWABLE.includes(s);

/** UC23: receipt is confirmed only on an accepted request. */
export const canReceive = (s: IntakeStatus): boolean =>
  s === "Accepted for Handover";
