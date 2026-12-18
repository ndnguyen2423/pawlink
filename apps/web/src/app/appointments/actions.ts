"use server";

import { redirect } from "next/navigation";
import type { VisitOutcome } from "../../modules/adoption/application/contracts";
import {
  confirmAdoptionHandover,
  recordNoShow,
  recordVisitOutcome,
} from "../../modules/appointment/application/outcomes";
import {
  cancelAppointment,
  confirmAppointment,
  declineAppointment,
  proposeAppointment,
  proposeNewTime,
} from "../../modules/appointment/application/scheduling";
import { appointmentCopy } from "../../modules/appointment/ui/copy";
import { safeNextPath } from "../../shared/safe-redirect";
import { getActor } from "../_auth/session";
import { text, type FormState } from "../_components/form-state";
import { appointmentDeps } from "../_composition/appointment";

/**
 * Where to go back to: only an own-workspace path, never an absolute URL.
 * The target page applies its own authorization, so this carries no access.
 */
function returnPath(formData: FormData): string {
  const path = safeNextPath(text(formData, "returnTo"), "/");
  return /^\/(me|staff)\/[A-Za-z0-9/_-]*$/.test(path) ? path : "/";
}

const back = (path: string, notice: string): never =>
  redirect(`${path}?notice=${notice}`);

type Result =
  | { kind: "ok" }
  | { kind: "not_found" }
  | { kind: "unauthenticated" }
  | { kind: "validation"; fields: Record<string, string> }
  | { kind: "conflict"; reason: string };

/** Maps a use-case result to a redirect or a form state. Every action re-checks the actor on the server. */
function finish(
  path: string,
  notice: string,
  result: Result,
  values: Record<string, string> = {},
): FormState {
  if (result.kind === "ok") return back(path, notice);
  if (result.kind === "unauthenticated")
    return redirect(`/sign-in?next=${encodeURIComponent(path)}`);
  if (result.kind === "not_found") return redirect(path);
  if (result.kind === "validation") return { fields: result.fields, values };
  return {
    message: appointmentCopy.reasons[result.reason] ?? appointmentCopy.generic,
    values,
  };
}

export async function proposeAction(
  _p: FormState,
  formData: FormData,
): Promise<FormState> {
  const path = returnPath(formData);
  const values = {
    type: text(formData, "type"),
    date: text(formData, "date"),
    time: text(formData, "time"),
    location: text(formData, "location"),
  };
  const result = await proposeAppointment(appointmentDeps(), await getActor(), {
    kind: text(formData, "kind"),
    requestId: text(formData, "requestId"),
    ...values,
  });
  return finish(path, "appt_proposed", result, values);
}

export async function newTimeAction(
  _p: FormState,
  formData: FormData,
): Promise<FormState> {
  const path = returnPath(formData);
  const values = {
    date: text(formData, "date"),
    time: text(formData, "time"),
    location: text(formData, "location"),
  };
  const result = await proposeNewTime(
    appointmentDeps(),
    await getActor(),
    text(formData, "appointmentId"),
    values,
    text(formData, "intent"),
    text(formData, "expectedStatus"),
  );
  // The appointment changed since the form was shown. Reload the page so the
  // current appointment and its actions are shown with the notice, and drop
  // the old form. Nothing is sent again.
  if (result.kind === "conflict" && result.reason === "schedule_changed")
    return back(path, result.reason);
  return finish(path, "appt_replaced", result, values);
}

export async function confirmAction(formData: FormData): Promise<void> {
  const path = returnPath(formData);
  const r = await confirmAppointment(
    appointmentDeps(),
    await getActor(),
    text(formData, "appointmentId"),
  );
  finish(path, "appt_confirmed", r);
  // A refused confirmation shows its reason on the page.
  redirect(`${path}?notice=${r.kind === "conflict" ? r.reason : "stale"}`);
}

export async function declineAction(formData: FormData): Promise<void> {
  const path = returnPath(formData);
  const r = await declineAppointment(
    appointmentDeps(),
    await getActor(),
    text(formData, "appointmentId"),
    text(formData, "reason"),
  );
  finish(path, "appt_declined", r);
  redirect(`${path}?notice=${r.kind === "conflict" ? r.reason : "stale"}`);
}

export async function cancelAction(formData: FormData): Promise<void> {
  const path = returnPath(formData);
  const r = await cancelAppointment(
    appointmentDeps(),
    await getActor(),
    text(formData, "appointmentId"),
    text(formData, "reason"),
  );
  finish(path, "appt_cancelled", r);
  redirect(`${path}?notice=${r.kind === "conflict" ? r.reason : "stale"}`);
}

export async function noShowAction(formData: FormData): Promise<void> {
  const path = returnPath(formData);
  const r = await recordNoShow(
    appointmentDeps(),
    await getActor(),
    text(formData, "appointmentId"),
    text(formData, "absent"),
  );
  finish(path, "appt_noshow", r);
  redirect(`${path}?notice=${r.kind === "conflict" ? r.reason : "stale"}`);
}

export async function handoverAction(formData: FormData): Promise<void> {
  const path = returnPath(formData);
  const r = await confirmAdoptionHandover(
    appointmentDeps(),
    await getActor(),
    text(formData, "appointmentId"),
  );
  finish(path, "appt_handover", r);
  redirect(`${path}?notice=${r.kind === "conflict" ? r.reason : "stale"}`);
}

const OUTCOMES: readonly VisitOutcome[] = [
  "Suitable",
  "NotSuitable",
  "FurtherReview",
];

export async function visitOutcomeAction(
  _p: FormState,
  formData: FormData,
): Promise<FormState> {
  const path = returnPath(formData);
  const outcome = text(formData, "outcome");
  const reason = text(formData, "reason");
  if (!OUTCOMES.includes(outcome as VisitOutcome))
    return {
      fields: { outcome: "Vui lòng chọn một kết quả." },
      values: { reason },
    };
  const result = await recordVisitOutcome(
    appointmentDeps(),
    await getActor(),
    text(formData, "appointmentId"),
    { outcome: outcome as VisitOutcome, reason },
  );
  return finish(path, "appt_outcome", result, { outcome, reason });
}
