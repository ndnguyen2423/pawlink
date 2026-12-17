"use server";

import { redirect } from "next/navigation";
import {
  confirmReceived,
  decideIntake,
  submitIntake,
  supplyIntake,
  withdrawIntake,
} from "../../modules/intake/application/use-cases";
import {
  DECISION_TARGET,
  type StaffDecision,
} from "../../modules/intake/domain/status";
import { intakeCopy } from "../../modules/appointment/ui/copy";
import { getActor } from "../_auth/session";
import { text, type FormState } from "../_components/form-state";
import { intakeDeps } from "../_composition/intake";

/** UC23. Staff scope, the request state and repeats are checked on the server, whatever the form sent. */
export async function receiveAction(formData: FormData): Promise<void> {
  const id = text(formData, "intakeId");
  const r = await confirmReceived(intakeDeps(), await getActor(), id);
  if (r.kind === "ok")
    redirect(
      `/staff/intake/${id}?notice=${r.repeated ? "repeated" : "received"}`,
    );
  if (r.kind === "unauthenticated")
    redirect(`/sign-in?next=${encodeURIComponent(`/staff/intake/${id}`)}`);
  if (r.kind === "not_found") redirect("/staff/intake");
  redirect(
    `/staff/intake/${id}?notice=${r.kind === "conflict" ? r.reason : "stale"}`,
  );
}

/** UC25. Owner only; the reason is optional. */
export async function withdrawIntakeAction(formData: FormData): Promise<void> {
  const id = text(formData, "intakeId");
  const r = await withdrawIntake(
    intakeDeps(),
    await getActor(),
    id,
    text(formData, "reason"),
  );
  if (r.kind === "ok") redirect(`/me/intake/${id}?notice=withdrawn`);
  if (r.kind === "unauthenticated")
    redirect(`/sign-in?next=${encodeURIComponent(`/me/intake/${id}`)}`);
  if (r.kind === "not_found") redirect("/me/intake");
  redirect(
    `/me/intake/${id}?notice=${r.kind === "conflict" ? r.reason : "stale"}`,
  );
}

const FORM_KEYS = [
  "kind",
  "shelterId",
  "animalName",
  "species",
  "description",
  "carerName",
  "surrenderReason",
  "foundDate",
  "foundTime",
  "foundLocation",
  "identifyingFeatures",
  "observedCondition",
] as const;

/** UC12. The User, the form and the shelter are all checked again on the server. */
export async function submitIntakeAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  if (!actor) redirect(`/sign-in?next=${encodeURIComponent("/me/intake/new")}`);
  const values: Record<string, string> = {};
  for (const key of FORM_KEYS) values[key] = text(formData, key);
  const r = await submitIntake(intakeDeps(), actor, values);
  if (r.kind === "ok") redirect(`/me/intake/${r.intakeId}?notice=submitted`);
  if (r.kind === "validation") return { fields: r.fields, values };
  if (r.kind === "unauthenticated")
    redirect(`/sign-in?next=${encodeURIComponent("/me/intake/new")}`);
  return { values, message: intakeCopy.form.failed };
}

/** UC21. Staff scope and the decision's availability are checked on the server. */
export async function decideIntakeAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "intakeId");
  const decision = text(formData, "decision") as StaffDecision;
  const actor = await getActor();
  if (!actor)
    redirect(`/sign-in?next=${encodeURIComponent(`/staff/intake/${id}`)}`);
  if (!(decision in DECISION_TARGET))
    redirect(`/staff/intake/${id}?notice=stale`);
  const r = await decideIntake(intakeDeps(), actor, id, decision, {
    reason: text(formData, "reason"),
    question: text(formData, "question"),
  });
  if (r.kind === "ok") redirect(`/staff/intake/${id}?notice=${decision}`);
  if (r.kind === "validation") return { fields: r.fields };
  if (r.kind === "not_found") redirect("/staff/intake");
  if (r.kind === "unauthenticated")
    redirect(`/sign-in?next=${encodeURIComponent(`/staff/intake/${id}`)}`);
  redirect(`/staff/intake/${id}?notice=${r.reason}`);
}

/** UC10. Owner only, and only while the request is waiting for information. */
export async function supplyIntakeAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "intakeId");
  const actor = await getActor();
  if (!actor)
    redirect(`/sign-in?next=${encodeURIComponent(`/me/intake/${id}`)}`);
  const r = await supplyIntake(
    intakeDeps(),
    actor,
    id,
    text(formData, "answer"),
    text(formData, "questionId"),
  );
  if (r.kind === "ok") redirect(`/me/intake/${id}?notice=supplied`);
  if (r.kind === "validation")
    return { fields: r.fields, values: { answer: text(formData, "answer") } };
  if (r.kind === "not_found") redirect("/me/intake");
  if (r.kind === "unauthenticated")
    redirect(`/sign-in?next=${encodeURIComponent(`/me/intake/${id}`)}`);
  redirect(`/me/intake/${id}?notice=${r.reason}`);
}
