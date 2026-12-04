export const APPLICATION_STATUSES = [
  "Submitted",
  "Under Review",
  "Needs Information",
  "Approved for Visit",
  "Waitlisted",
  "Approved for Handover",
  "Rejected",
  "Withdrawn",
  "Closed",
  "Completed",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/** Terminal statuses have no ordinary transitions (BR05). */
export const TERMINAL_STATUSES: readonly ApplicationStatus[] = [
  "Rejected",
  "Withdrawn",
  "Closed",
  "Completed",
];

/** The holder of a pet is in one of these statuses (BR04). */
export const HOLDER_STATUSES: readonly ApplicationStatus[] = [
  "Approved for Visit",
  "Approved for Handover",
];

/** Competing applications that Waitlist when a holder is chosen. */
export const COMPETING_STATUSES: readonly ApplicationStatus[] = [
  "Submitted",
  "Under Review",
  "Needs Information",
];

export const isTerminal = (status: ApplicationStatus): boolean =>
  TERMINAL_STATUSES.includes(status);

export const isHolder = (status: ApplicationStatus): boolean =>
  HOLDER_STATUSES.includes(status);

/** Active means not terminal: the application can still change. */
export const isActive = (status: ApplicationStatus): boolean =>
  !isTerminal(status);
