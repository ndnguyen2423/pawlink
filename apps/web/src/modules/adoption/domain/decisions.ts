import type { ApplicationStatus } from "./status";

export type StaffDecision =
  | "start_review"
  | "request_information"
  | "approve_for_visit"
  | "reject"
  | "close";

/**
 * The decisions Staff may take on an application in a given status. The
 * screen offers only these, and every use case still re-checks at write time.
 * Approving needs a pet that is currently open to applications (BR04).
 */
export function staffDecisions(
  status: ApplicationStatus,
  petOpen: boolean,
): StaffDecision[] {
  switch (status) {
    case "Submitted":
      return ["start_review", "close"];
    case "Under Review":
      return petOpen
        ? ["request_information", "approve_for_visit", "reject", "close"]
        : ["request_information", "reject", "close"];
    case "Needs Information":
    case "Waitlisted":
    case "Approved for Handover":
      return ["close"];
    case "Approved for Visit":
      return ["reject", "close"];
    default:
      return [];
  }
}
