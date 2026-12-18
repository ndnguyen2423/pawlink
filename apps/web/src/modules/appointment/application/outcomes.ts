import { conflict, notFound, type Failure } from "../../../shared/result";
import type { VisitOutcome } from "../../adoption/application/contracts";
import type { Actor } from "../../identity/application/contracts";
import { refuse, Rollback, type Locked, withAppointment } from "./scheduling";
import { SUMMARIES } from "./messages";
import { notifyOther } from "./scheduling";
import type { AppointmentDeps } from "./ports";
import type { Party } from "../domain/appointment";

export type OutcomeRecorded = { kind: "ok"; repeated: boolean } | Failure;

/** Only Staff of the request's shelter record what happened; anyone else gets the same not-found. */
function staffOnly(ctx: Locked): Failure | null {
  return ctx.party === "Staff" ? null : notFound();
}

/**
 * UC22 visit outcome. The appointment becomes Completed first, then the
 * adoption contract applies the outcome in the same transaction; if adoption
 * refuses, everything rolls back. A repeat finds the appointment Completed and
 * asks adoption, which returns the saved outcome without new effects.
 */
export async function recordVisitOutcome(
  deps: AppointmentDeps,
  actor: Actor | null,
  appointmentId: string,
  input: { outcome: VisitOutcome; reason?: string },
): Promise<OutcomeRecorded> {
  return withAppointment(
    deps,
    actor,
    appointmentId,
    async (tx, ctx): Promise<OutcomeRecorded> => {
      const denied = staffOnly(ctx);
      if (denied) return denied;
      if (ctx.appt.type !== "Adoption Visit" || !ctx.appt.adoptionApplicationId)
        return conflict("wrong_type");
      const applicationId = ctx.appt.adoptionApplicationId;
      const call = () =>
        deps.adoption.applyVisitOutcome(tx, {
          actor: actor!,
          applicationId,
          appointmentId: ctx.appt.id,
          outcome: input.outcome,
          reason: input.reason,
        });

      if (ctx.appt.status === "Completed") {
        const repeat = await call();
        return repeat.kind === "ok" ? { kind: "ok", repeated: true } : repeat;
      }
      const refused = refuse(ctx, "record_outcome");
      if (refused) return refused;

      if (
        !(await deps.repo.updateStatus(
          tx,
          ctx.appt.id,
          "Confirmed",
          "Completed",
        ))
      )
        return conflict("stale");
      await deps.repo.addEvent(tx, {
        appointmentId: ctx.appt.id,
        actorUserId: actor!.userId,
        eventType: `visit_${input.outcome}`,
        fromStatus: "Confirmed",
        toStatus: "Completed",
        reason: input.reason?.trim() || null,
      });
      const result = await call();
      if (result.kind !== "ok") throw new Rollback(result);
      return { kind: "ok", repeated: false };
    },
  );
}

/** A no-show changes only the appointment; the request stays as it is and a new proposal may follow. */
export async function recordNoShow(
  deps: AppointmentDeps,
  actor: Actor | null,
  appointmentId: string,
  absent?: string,
): Promise<OutcomeRecorded> {
  const absentParty: Party | null =
    absent === "User" || absent === "Staff" ? absent : null;
  return withAppointment(
    deps,
    actor,
    appointmentId,
    async (tx, ctx): Promise<OutcomeRecorded> => {
      const denied = staffOnly(ctx);
      if (denied) return denied;
      if (ctx.appt.status === "No-show") return { kind: "ok", repeated: true };
      const refused = refuse(ctx, "no_show");
      if (refused) return refused;
      if (
        !(await deps.repo.updateStatus(
          tx,
          ctx.appt.id,
          "Confirmed",
          "No-show",
          {
            absentParty,
          },
        ))
      )
        return conflict("stale");
      await deps.repo.addEvent(tx, {
        appointmentId: ctx.appt.id,
        actorUserId: actor!.userId,
        eventType: "no_show",
        fromStatus: "Confirmed",
        toStatus: "No-show",
        reason: absentParty,
      });
      await deps.notifications.publish(tx, [
        notifyOther(ctx.req, "Staff", {
          type: "appointment_no_show",
          summary: SUMMARIES.noShow(ctx.appt.type, ctx.req.subject),
          appointmentId: ctx.appt.id,
          key: "no_show",
        }),
      ]);
      return { kind: "ok", repeated: false };
    },
  );
}

/** UC22 physical handover: the appointment is Completed, then adoption completes the application. */
export async function confirmAdoptionHandover(
  deps: AppointmentDeps,
  actor: Actor | null,
  appointmentId: string,
): Promise<OutcomeRecorded> {
  return withAppointment(
    deps,
    actor,
    appointmentId,
    async (tx, ctx): Promise<OutcomeRecorded> => {
      const denied = staffOnly(ctx);
      if (denied) return denied;
      if (
        ctx.appt.type !== "Adoption Handover" ||
        !ctx.appt.adoptionApplicationId
      )
        return conflict("wrong_type");
      const applicationId = ctx.appt.adoptionApplicationId;
      const call = () =>
        deps.adoption.completeHandover(tx, {
          actor: actor!,
          applicationId,
          appointmentId: ctx.appt.id,
        });

      if (ctx.appt.status === "Completed") {
        const repeat = await call();
        return repeat.kind === "ok" ? { kind: "ok", repeated: true } : repeat;
      }
      const refused = refuse(ctx, "record_outcome");
      if (refused) return refused;

      if (
        !(await deps.repo.updateStatus(
          tx,
          ctx.appt.id,
          "Confirmed",
          "Completed",
        ))
      )
        return conflict("stale");
      await deps.repo.addEvent(tx, {
        appointmentId: ctx.appt.id,
        actorUserId: actor!.userId,
        eventType: "handover_completed",
        fromStatus: "Confirmed",
        toStatus: "Completed",
        reason: null,
      });
      const result = await call();
      if (result.kind !== "ok") throw new Rollback(result);
      return { kind: "ok", repeated: false };
    },
  );
}
