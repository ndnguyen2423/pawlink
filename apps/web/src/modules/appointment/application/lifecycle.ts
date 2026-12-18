import { isStaffOf } from "../../identity/application/contracts";
import { conflict, notFound } from "../../../shared/result";
import type { AppointmentLifecycle } from "./contracts";
import { REASONS } from "./messages";
import type { AppointmentDeps } from "./ports";
import { UUID } from "./scope";

/**
 * The contract the request contexts call inside their own transactions. The
 * caller already holds the request row (and the pet row), so appointment rows
 * are locked last, in id order, and two callers of one request never interleave.
 */
export function createLifecycle(deps: AppointmentDeps): AppointmentLifecycle {
  return {
    async cancelActive(tx, request, reason, actorUserId) {
      if (!UUID.test(request.id)) return;
      const open = await deps.repo.lockOpenOfRequest(tx, request.id);
      for (const appt of open) {
        const ok = await deps.repo.updateStatus(
          tx,
          appt.id,
          appt.status,
          "Cancelled",
          {
            reason: reason || REASONS.requestEnded,
          },
        );
        if (!ok) continue;
        await deps.repo.addEvent(tx, {
          appointmentId: appt.id,
          actorUserId,
          eventType: "request_ended",
          fromStatus: appt.status,
          toStatus: "Cancelled",
          reason: reason || REASONS.requestEnded,
        });
      }
    },

    async intakeScopeConsistent(tx, { intakeId, shelterId }) {
      if (!UUID.test(intakeId)) return false;
      intakeId = intakeId.toLowerCase();
      const open = await deps.repo.lockOpenOfRequest(tx, intakeId);
      return open.every(
        (appt) =>
          appt.type === "Intake Handover" &&
          appt.intakeRequestId === intakeId &&
          appt.shelterId === shelterId,
      );
    },

    async completeIntakeHandover(tx, { actor, intakeId }) {
      if (actor.role !== "Staff" || !UUID.test(intakeId)) return notFound();
      intakeId = intakeId.toLowerCase();
      const open = await deps.repo.lockOpenOfRequest(tx, intakeId);
      if (open.some((appt) => !isStaffOf(actor, appt.shelterId)))
        return notFound();
      let completed: string | null = null;
      for (const appt of open) {
        const isHandover =
          appt.type === "Intake Handover" && appt.status === "Confirmed";
        const to = isHandover && completed === null ? "Completed" : "Cancelled";
        const ok = await deps.repo.updateStatus(tx, appt.id, appt.status, to, {
          reason: to === "Cancelled" ? REASONS.requestEnded : null,
        });
        if (!ok) return conflict("stale");
        if (to === "Completed") completed = appt.id;
        await deps.repo.addEvent(tx, {
          appointmentId: appt.id,
          actorUserId: actor.userId,
          eventType:
            to === "Completed" ? "handover_completed" : "request_ended",
          fromStatus: appt.status,
          toStatus: to,
          reason: to === "Cancelled" ? REASONS.requestEnded : null,
        });
      }
      return { kind: "ok" as const, appointmentId: completed };
    },
  };
}
