"use server";

import { redirect } from "next/navigation";
import {
  approveForVisit,
  closeApplication,
  rejectApplication,
  requestInformation,
  startReview,
  type ReviewResult,
} from "../../../modules/adoption/application/review";
import { concludeAfterVisit } from "../../../modules/adoption/application/outcomes";
import { getActor } from "../../_auth/session";
import { adoptionDeps } from "../../_composition/adoption";
import { text, type FormState } from "../../_components/form-state";

const detail = (id: string, notice?: string) =>
  `/staff/applications/${id}${notice ? `?notice=${notice}` : ""}`;

/** Maps a use-case result to a redirect or a form state. Every action rechecks the actor on the server. */
function finish(
  id: string,
  result: ReviewResult,
  values: Record<string, string> = {},
): FormState {
  if (result.kind === "ok") redirect(detail(id, "done"));
  if (result.kind === "not_found") redirect("/staff/applications");
  if (result.kind === "unauthenticated")
    redirect("/sign-in?next=/staff/applications");
  if (result.kind === "validation") return { fields: result.fields, values };
  if (result.reason === "already_held" || result.reason === "pet_unavailable") {
    redirect(detail(id, "held"));
  }
  redirect(detail(id, "stale"));
}

export async function startReviewAction(formData: FormData): Promise<void> {
  const id = text(formData, "applicationId");
  finish(id, await startReview(adoptionDeps(), await getActor(), id));
}

export async function approveForVisitAction(formData: FormData): Promise<void> {
  const id = text(formData, "applicationId");
  finish(id, await approveForVisit(adoptionDeps(), await getActor(), id));
}

export async function requestInformationAction(
  _p: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "applicationId");
  const question = text(formData, "question");
  return finish(
    id,
    await requestInformation(adoptionDeps(), await getActor(), id, question),
    { question },
  );
}

export async function rejectAction(
  _p: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "applicationId");
  const reason = text(formData, "reason");
  return finish(
    id,
    await rejectApplication(adoptionDeps(), await getActor(), id, reason),
    { reason },
  );
}

export async function closeAction(
  _p: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "applicationId");
  const reason = text(formData, "reason");
  return finish(
    id,
    await closeApplication(adoptionDeps(), await getActor(), id, reason),
    { reason },
  );
}

/** UC22-A2. The conclusion cites the visit awaiting it; scope, state and duplicates are checked on the server. */
export async function concludeAction(
  _p: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "applicationId");
  const result =
    text(formData, "result") === "NotSuitable" ? "NotSuitable" : "Suitable";
  const reason = text(formData, "reason");
  const outcome = await concludeAfterVisit(
    adoptionDeps(),
    await getActor(),
    id,
    {
      visitAppointmentId: text(formData, "visitAppointmentId"),
      result,
      reason,
    },
  );
  if (outcome.kind === "ok")
    redirect(`/staff/applications/${id}?notice=concluded`);
  if (outcome.kind === "not_found") redirect("/staff/applications");
  if (outcome.kind === "unauthenticated")
    redirect("/sign-in?next=/staff/applications");
  if (outcome.kind === "validation")
    return { fields: outcome.fields, values: { reason, result } };
  redirect(`/staff/applications/${id}?notice=${outcome.reason}`);
}
