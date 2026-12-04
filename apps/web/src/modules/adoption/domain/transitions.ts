import type { ApplicationStatus } from "./status";

/**
 * The transition table of an adoption application (specification, "Transition
 * Rules"). It is the single source of what may follow what; use cases check it
 * under a lock and the database re-checks the status when writing.
 */
const ALLOWED: Record<ApplicationStatus, readonly ApplicationStatus[]> = {
  Submitted: ["Under Review", "Waitlisted", "Withdrawn", "Closed"],
  "Under Review": [
    "Needs Information",
    "Approved for Visit",
    "Waitlisted",
    "Rejected",
    "Withdrawn",
    "Closed",
  ],
  "Needs Information": ["Under Review", "Waitlisted", "Withdrawn", "Closed"],
  Waitlisted: ["Under Review", "Withdrawn", "Closed"],
  "Approved for Visit": [
    "Approved for Handover",
    "Rejected",
    "Withdrawn",
    "Closed",
  ],
  "Approved for Handover": ["Completed", "Withdrawn", "Closed"],
  Rejected: [],
  Withdrawn: [],
  Closed: [],
  Completed: [],
};

export function nextStatuses(
  from: ApplicationStatus,
): readonly ApplicationStatus[] {
  return ALLOWED[from];
}

export function canTransition(
  from: ApplicationStatus,
  to: ApplicationStatus,
): boolean {
  return ALLOWED[from].includes(to);
}
