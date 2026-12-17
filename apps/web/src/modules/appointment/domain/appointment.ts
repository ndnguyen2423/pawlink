export const APPOINTMENT_TYPES = [
  "Adoption Visit",
  "Adoption Handover",
  "Intake Handover",
] as const;
export type AppointmentType = (typeof APPOINTMENT_TYPES)[number];

export const APPOINTMENT_STATUSES = [
  "Pending Confirmation",
  "Confirmed",
  "Declined",
  "Cancelled",
  "Completed",
  "No-show",
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

/** The two sides of every appointment: the request owner and the shelter's Staff. */
export type Party = "User" | "Staff";

export const isAppointmentType = (v: unknown): v is AppointmentType =>
  typeof v === "string" && (APPOINTMENT_TYPES as readonly string[]).includes(v);

/** Statuses an appointment can still change out of. */
export const isOpen = (s: AppointmentStatus): boolean =>
  s === "Pending Confirmation" || s === "Confirmed";

export const otherParty = (p: Party): Party =>
  p === "User" ? "Staff" : "User";

/** What a party may do with one appointment. The UI and every use case read this one function (design D3). */
export type AppointmentAction =
  | "confirm"
  | "decline"
  | "counter"
  | "reschedule"
  | "cancel"
  | "record_outcome"
  | "no_show";

/**
 * Allowed actions. A proposal is answered only by the other party; either
 * party may cancel an open appointment or ask for another time; only Staff
 * record what happened at a Confirmed appointment. Completed, No-show,
 * Declined and Cancelled are final.
 */
export function allowedActions(
  status: AppointmentStatus,
  actor: Party,
  proposer: Party,
): AppointmentAction[] {
  if (status === "Pending Confirmation") {
    return actor === proposer
      ? ["cancel"]
      : ["confirm", "decline", "counter", "cancel"];
  }
  if (status === "Confirmed") {
    return actor === "Staff"
      ? ["reschedule", "cancel", "record_outcome", "no_show"]
      : ["reschedule", "cancel"];
  }
  return [];
}

/** The status each action leads to (counter and reschedule also create a linked proposal). */
export const resultOf: Record<AppointmentAction, AppointmentStatus> = {
  confirm: "Confirmed",
  decline: "Declined",
  counter: "Declined",
  reschedule: "Cancelled",
  cancel: "Cancelled",
  record_outcome: "Completed",
  no_show: "No-show",
};

/** The status transitions the specification allows, derived from the action table. */
export function allowedNextStatuses(
  status: AppointmentStatus,
  actor: Party,
  proposer: Party,
): AppointmentStatus[] {
  return [
    ...new Set(allowedActions(status, actor, proposer).map((a) => resultOf[a])),
  ];
}

const ENDED_ADOPTION = ["Rejected", "Withdrawn", "Closed", "Completed"];
const ENDED_INTAKE = ["Received", "Declined", "Withdrawn", "Closed"];

/**
 * Whether the request has ended, so none of its appointments may change any
 * more (spec "An ended request refuses decline and cancel"). This is not the
 * eligibility of a type: an active request whose visit is no longer eligible
 * still allows decline and cancel (AC18).
 */
export function isRequestEnded(
  kind: "adoption" | "intake",
  status: string,
): boolean {
  return (kind === "adoption" ? ENDED_ADOPTION : ENDED_INTAKE).includes(status);
}

/** Facts about the request that decide which types may be proposed. */
export interface AdoptionFacts {
  status: string;
  hasSuitableDecision: boolean;
  furtherReviewUnresolved: boolean;
}

export type Ineligible =
  | "request_not_active"
  | "needs_suitable_decision"
  | "further_review_unresolved";

/** Why an Adoption Visit or Handover cannot be proposed now, or null when it can (spec "Proposing an appointment"). */
export function adoptionIneligibility(
  type: "Adoption Visit" | "Adoption Handover",
  f: AdoptionFacts,
): Ineligible | null {
  if (type === "Adoption Visit") {
    return f.status === "Approved for Visit" ? null : "request_not_active";
  }
  if (f.status !== "Approved for Handover" && f.status !== "Approved for Visit")
    return "request_not_active";
  if (f.furtherReviewUnresolved) return "further_review_unresolved";
  return f.status === "Approved for Handover" && f.hasSuitableDecision
    ? null
    : "needs_suitable_decision";
}

export function intakeIneligibility(status: string): Ineligible | null {
  return status === "Accepted for Handover" ? null : "request_not_active";
}

/** The request a proposal or a response is checked against. */
export type EligibilityRequest =
  | { kind: "adoption"; facts: AdoptionFacts }
  | { kind: "intake"; status: string };

/** Whether the request, as it is now, still allows an appointment of this type. */
export function isTypeEligible(
  request: EligibilityRequest,
  type: AppointmentType,
): boolean {
  if (request.kind === "intake")
    return (
      type === "Intake Handover" && intakeIneligibility(request.status) === null
    );
  if (type === "Intake Handover") return false;
  return adoptionIneligibility(type, request.facts) === null;
}

/**
 * The types worth offering in a proposal form: eligible now and with no
 * Confirmed appointment of that type (that one is rescheduled instead).
 */
export function offeredTypes(
  request: EligibilityRequest,
  existing: readonly { type: AppointmentType; status: AppointmentStatus }[],
): AppointmentType[] {
  const candidates: AppointmentType[] =
    request.kind === "adoption"
      ? ["Adoption Visit", "Adoption Handover"]
      : ["Intake Handover"];
  return candidates.filter(
    (type) =>
      isTypeEligible(request, type) &&
      !existing.some((a) => a.type === type && a.status === "Confirmed"),
  );
}
