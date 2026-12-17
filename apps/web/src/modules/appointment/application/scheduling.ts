import { isUniqueViolation, type Tx } from "../../../shared/db/transaction";
import {
  conflict,
  notFound,
  unauthenticated,
  validation,
  type Failure,
} from "../../../shared/result";
import type {
  Actor,
  NotificationEvent,
} from "../../identity/application/contracts";
import {
  adoptionIneligibility,
  allowedActions,
  intakeIneligibility,
  isAppointmentType,
  otherParty,
  resultOf,
  type AppointmentAction,
  type AppointmentType,
  type Party,
  isRequestEnded,
} from "../domain/appointment";
import { formatInZone } from "../domain/time";
import { checkProposal } from "../domain/proposal";
import { REASONS, SUMMARIES } from "./messages";
import type { AppointmentDeps, AppointmentRecord } from "./ports";
import {
  loadRequest,
  partyOf,
  UUID,
  type RequestFacts,
  type RequestKind,
} from "./scope";

export type ScheduleResult =
  { kind: "ok"; appointmentId: string; repeated?: boolean } | Failure;

/** Thrown inside a transaction to roll it back and return a failure to the caller. */
export class Rollback extends Error {
  constructor(readonly failure: Failure) {
    super("rollback");
  }
}

export class StaleAppointment extends Error {}

const REASON_MAX = 500;

/** The notification for the party that did not act. */
export function notifyOther(
  req: RequestFacts,
  actorParty: Party,
  event: {
    type: string;
    summary: string;
    appointmentId: string;
    key: string;
  },
): NotificationEvent {
  return {
    type: event.type,
    recipient:
      otherParty(actorParty) === "User"
        ? { kind: "user", userId: req.ownerUserId }
        : { kind: "shelter", shelterId: req.shelterId },
    summary: event.summary,
    targetType:
      req.kind === "adoption" ? "adoption_application" : "intake_request",
    targetId: req.requestId,
    dedupeKey: `appt:${event.appointmentId}:${event.key}`,
  };
}

/** Runs `work` and maps the shared failure signals of the appointment context. */
export async function guarded<T extends { kind: string }>(
  work: () => Promise<T>,
): Promise<T | Failure> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof Rollback) return error.failure;
    if (error instanceof StaleAppointment) return conflict("stale");
    if (isUniqueViolation(error)) return conflict("confirmed_exists");
    throw error;
  }
}

function ineligibility(type: AppointmentType, req: RequestFacts) {
  if (type === "Intake Handover")
    return req.kind === "intake"
      ? intakeIneligibility(req.status)
      : "request_not_active";
  if (req.kind !== "adoption" || !req.adoption) return "request_not_active";
  return adoptionIneligibility(type, req.adoption);
}

/** UC21 propose. Scope, state, data and existing appointments are checked at write time. */
export async function proposeAppointment(
  deps: AppointmentDeps,
  actor: Actor | null,
  input: {
    kind: string;
    requestId: string;
    type: string;
    date: string;
    time: string;
    location: string;
  },
): Promise<ScheduleResult> {
  if (!actor) return unauthenticated();
  if (input.kind !== "adoption" && input.kind !== "intake") return notFound();
  const kind: RequestKind = input.kind;
  if (!UUID.test(input.requestId)) return notFound();
  return guarded(() =>
    deps.run(async (tx): Promise<ScheduleResult> => {
      const req = await loadRequest(deps, tx, actor, kind, input.requestId);
      const party = req ? partyOf(actor, req) : null;
      if (!req || !party) return notFound();
      if (!isAppointmentType(input.type))
        return validation({ type: "Loại lịch hẹn không hợp lệ." });
      if ((input.type === "Intake Handover") !== (kind === "intake"))
        return validation({ type: "Loại lịch hẹn không phù hợp với yêu cầu." });
      const why = ineligibility(input.type, req);
      if (why) return conflict(why);
      if (await deps.repo.hasConfirmed(tx, req.requestId, input.type))
        return conflict("confirmed_exists");

      const profile = await deps.shelters.profile(req.shelterId);
      if (!profile) return notFound();
      const check = checkProposal(input, {
        zone: profile.timezone,
        now: deps.clock.now(),
        shelterLocation: profile.name,
      });
      if (!check.ok) return validation(check.fields);

      const id = await insertProposal(deps, tx, req, actor, party, {
        type: check.type,
        startsAt: check.startsAt,
        location: check.location,
        replaces: null,
      });
      await deps.notifications.publish(tx, [
        notifyOther(req, party, {
          type: "appointment_proposed",
          summary: SUMMARIES.proposed(check.type, req.subject),
          appointmentId: id,
          key: "proposed",
        }),
      ]);
      return { kind: "ok", appointmentId: id };
    }),
  );
}

async function insertProposal(
  deps: AppointmentDeps,
  tx: Tx,
  req: RequestFacts,
  actor: Actor,
  party: Party,
  p: {
    type: AppointmentType;
    startsAt: Date;
    location: string;
    replaces: string | null;
  },
): Promise<string> {
  const id = await deps.repo.insert(tx, {
    adoptionApplicationId: req.kind === "adoption" ? req.requestId : null,
    intakeRequestId: req.kind === "intake" ? req.requestId : null,
    ownerUserId: req.ownerUserId,
    shelterId: req.shelterId,
    type: p.type,
    proposedByUserId: actor.userId,
    proposedByRole: party,
    startsAt: p.startsAt,
    location: p.location,
    replacesAppointmentId: p.replaces,
  });
  await deps.repo.addEvent(tx, {
    appointmentId: id,
    actorUserId: actor.userId,
    eventType: p.replaces ? "replacement_proposed" : "proposed",
    fromStatus: null,
    toStatus: "Pending Confirmation",
    reason: null,
  });
  return id;
}

/** What every action on an existing appointment shares: request locked first, then the appointment row. */
export interface Locked {
  req: RequestFacts;
  appt: AppointmentRecord;
  party: Party;
}

export async function withAppointment<T extends { kind: string }>(
  deps: AppointmentDeps,
  actor: Actor | null,
  appointmentId: string,
  work: (tx: Tx, ctx: Locked) => Promise<T>,
): Promise<T | Failure> {
  if (!actor) return unauthenticated();
  if (!UUID.test(appointmentId)) return notFound();
  return guarded(() =>
    deps.run(async (tx) => {
      const link = await deps.repo.requestOf(tx, appointmentId);
      if (!link) return notFound() as unknown as T;
      const req = await loadRequest(deps, tx, actor, link.kind, link.requestId);
      const party = req ? partyOf(actor, req) : null;
      if (!req || !party) return notFound() as unknown as T;
      const appt = await deps.repo.lockById(tx, appointmentId);
      if (!appt || appt.requestId !== req.requestId)
        return notFound() as unknown as T;
      return work(tx, { req, appt, party });
    }),
  );
}

/** Refuses an action the domain does not allow to this party in this status. */
export function refuse(ctx: Locked, action: AppointmentAction): Failure | null {
  const allowed = allowedActions(
    ctx.appt.status,
    ctx.party,
    ctx.appt.proposedByRole,
  );
  if (allowed.includes(action)) return null;
  if (
    ctx.appt.status === "Pending Confirmation" ||
    ctx.appt.status === "Confirmed"
  )
    return conflict("not_allowed", { status: ctx.appt.status });
  return conflict("stale", { status: ctx.appt.status });
}

async function move(
  deps: AppointmentDeps,
  tx: Tx,
  actor: Actor,
  ctx: Locked,
  action: AppointmentAction,
  eventType: string,
  reason: string | null,
): Promise<void> {
  const to = resultOf[action];
  if (
    !(await deps.repo.updateStatus(tx, ctx.appt.id, ctx.appt.status, to, {
      reason,
    }))
  )
    throw new StaleAppointment();
  await deps.repo.addEvent(tx, {
    appointmentId: ctx.appt.id,
    actorUserId: actor.userId,
    eventType,
    fromStatus: ctx.appt.status,
    toStatus: to,
    reason,
  });
}

export async function confirmAppointment(
  deps: AppointmentDeps,
  actor: Actor | null,
  appointmentId: string,
): Promise<ScheduleResult> {
  return withAppointment(
    deps,
    actor,
    appointmentId,
    async (tx, ctx): Promise<ScheduleResult> => {
      const refused = refuse(ctx, "confirm");
      if (refused) return refused;
      // The request may have moved on since this time was proposed (spec AC18).
      const why = ineligibility(ctx.appt.type, ctx.req);
      if (why) return conflict(why);
      if (await deps.repo.hasConfirmed(tx, ctx.req.requestId, ctx.appt.type))
        return conflict("confirmed_exists");
      // D9-A: every other pending time of this request and type is discarded
      // in the same transaction as the choice (the request is locked, so a
      // competing confirmation of one of them waits and then finds it Cancelled).
      const alternatives = (
        await deps.repo.lockOpenOfRequest(tx, ctx.req.requestId)
      ).filter(
        (a) =>
          a.id !== ctx.appt.id &&
          a.type === ctx.appt.type &&
          a.status === "Pending Confirmation",
      );
      await move(deps, tx, actor!, ctx, "confirm", "confirmed", null);
      for (const alt of alternatives) {
        if (
          !(await deps.repo.updateStatus(
            tx,
            alt.id,
            "Pending Confirmation",
            "Cancelled",
            { reason: REASONS.anotherConfirmed },
          ))
        )
          throw new StaleAppointment();
        await deps.repo.addEvent(tx, {
          appointmentId: alt.id,
          actorUserId: actor!.userId,
          eventType: "auto_cancelled",
          fromStatus: "Pending Confirmation",
          toStatus: "Cancelled",
          reason: REASONS.anotherConfirmed,
          causedByAppointmentId: ctx.appt.id,
        });
      }
      if (alternatives.length === 0) {
        await deps.notifications.publish(tx, [
          notifyOther(ctx.req, ctx.party, {
            type: "appointment_confirmed",
            summary: SUMMARIES.confirmed(ctx.appt.type, ctx.req.subject),
            appointmentId: ctx.appt.id,
            key: "confirmed",
          }),
        ]);
      } else {
        // One combined result for each party, replacing the ordinary notice.
        const zone =
          (await deps.shelters.profile(ctx.req.shelterId))?.timezone ??
          "Asia/Ho_Chi_Minh";
        const summary = SUMMARIES.confirmedAmongAlternatives(
          ctx.appt.type,
          ctx.req.subject,
          formatInZone(ctx.appt.startsAt, zone),
          alternatives.map((a) => formatInZone(a.startsAt, zone)),
        );
        const common = {
          type: "appointment_confirmed",
          summary,
          targetType:
            ctx.req.kind === "adoption"
              ? ("adoption_application" as const)
              : ("intake_request" as const),
          targetId: ctx.req.requestId,
          dedupeKey: `appt:${ctx.appt.id}:confirmed`,
        };
        await deps.notifications.publish(tx, [
          {
            ...common,
            recipient: { kind: "user", userId: ctx.req.ownerUserId },
          },
          {
            ...common,
            recipient: { kind: "shelter", shelterId: ctx.req.shelterId },
          },
        ]);
      }
      return { kind: "ok", appointmentId: ctx.appt.id };
    },
  );
}

export async function declineAppointment(
  deps: AppointmentDeps,
  actor: Actor | null,
  appointmentId: string,
  rawReason?: string,
): Promise<ScheduleResult> {
  const reason = (rawReason ?? "").trim().slice(0, REASON_MAX) || null;
  return withAppointment(
    deps,
    actor,
    appointmentId,
    async (tx, ctx): Promise<ScheduleResult> => {
      const refused = refuse(ctx, "decline");
      if (refused) return refused;
      if (isRequestEnded(ctx.req.kind, ctx.req.status))
        return conflict("request_not_active");
      await move(deps, tx, actor!, ctx, "decline", "declined", reason);
      await deps.notifications.publish(tx, [
        notifyOther(ctx.req, ctx.party, {
          type: "appointment_declined",
          summary: SUMMARIES.declined(ctx.appt.type, ctx.req.subject),
          appointmentId: ctx.appt.id,
          key: "declined",
        }),
      ]);
      return { kind: "ok", appointmentId: ctx.appt.id };
    },
  );
}

export async function cancelAppointment(
  deps: AppointmentDeps,
  actor: Actor | null,
  appointmentId: string,
  rawReason?: string,
): Promise<ScheduleResult> {
  const reason = (rawReason ?? "").trim().slice(0, REASON_MAX) || null;
  return withAppointment(
    deps,
    actor,
    appointmentId,
    async (tx, ctx): Promise<ScheduleResult> => {
      const refused = refuse(ctx, "cancel");
      if (refused) return refused;
      if (isRequestEnded(ctx.req.kind, ctx.req.status))
        return conflict("request_not_active");
      await move(deps, tx, actor!, ctx, "cancel", "cancelled", reason);
      await deps.notifications.publish(tx, [
        notifyOther(ctx.req, ctx.party, {
          type: "appointment_cancelled",
          summary: SUMMARIES.cancelled(ctx.appt.type, ctx.req.subject),
          appointmentId: ctx.appt.id,
          key: "cancelled",
        }),
      ]);
      return { kind: "ok", appointmentId: ctx.appt.id };
    },
  );
}

/** The one status each intent needs: a counter answers a pending proposal, a reschedule changes a Confirmed time. */
const INTENT_STATUS = {
  counter: "Pending Confirmation",
  reschedule: "Confirmed",
} as const;

/**
 * Counter-proposal on a Pending Confirmation appointment (old one Declined) or
 * a change of a Confirmed one (old one Cancelled). The party chooses the intent
 * and sends the status the screen showed; under the lock the server accepts the
 * intent only for the status it needs and only if that is still the status the
 * party saw, otherwise it returns `schedule_changed` before writing anything
 * and never turns one intent into the other. The old status change and the
 * linked replacement happen in one transaction; any error keeps the old
 * appointment as it was.
 */
export async function proposeNewTime(
  deps: AppointmentDeps,
  actor: Actor | null,
  appointmentId: string,
  input: { date: string; time: string; location: string },
  intent: unknown,
  expectedStatus: unknown,
): Promise<ScheduleResult> {
  return withAppointment(
    deps,
    actor,
    appointmentId,
    async (tx, ctx): Promise<ScheduleResult> => {
      if (
        (intent !== "counter" && intent !== "reschedule") ||
        ctx.appt.status !== INTENT_STATUS[intent] ||
        ctx.appt.status !== expectedStatus
      )
        return conflict("schedule_changed", { status: ctx.appt.status });
      const action: AppointmentAction = intent;
      const refused = refuse(ctx, action);
      if (refused) return refused;
      const why = ineligibility(ctx.appt.type, ctx.req);
      if (why) return conflict(why);
      // Another time of this request and type is already Confirmed: a counter
      // would decline this one and open a third. Rescheduling the Confirmed one
      // is not blocked by itself. Checked after permission, state and
      // eligibility, as confirm() does.
      if (
        action === "counter" &&
        (await deps.repo.hasConfirmed(tx, ctx.req.requestId, ctx.appt.type))
      )
        return conflict("confirmed_exists");
      const profile = await deps.shelters.profile(ctx.req.shelterId);
      if (!profile) return notFound();
      const check = checkProposal(
        { ...input, type: ctx.appt.type },
        {
          zone: profile.timezone,
          now: deps.clock.now(),
          shelterLocation: profile.name,
        },
      );
      if (!check.ok) return validation(check.fields);
      await move(
        deps,
        tx,
        actor!,
        ctx,
        action,
        action === "counter" ? "countered" : "rescheduled",
        action === "counter" ? REASONS.counter : REASONS.reschedule,
      );
      const id = await insertProposal(deps, tx, ctx.req, actor!, ctx.party, {
        type: ctx.appt.type,
        startsAt: check.startsAt,
        location: check.location,
        replaces: ctx.appt.id,
      });
      await deps.notifications.publish(tx, [
        notifyOther(ctx.req, ctx.party, {
          type: "appointment_replaced",
          summary: SUMMARIES.replaced(ctx.appt.type, ctx.req.subject),
          appointmentId: id,
          key: "proposed",
        }),
      ]);
      return { kind: "ok", appointmentId: id };
    },
  );
}
