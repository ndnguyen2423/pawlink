"use server";

import { redirect } from "next/navigation";
import {
  confirmReceived,
  withdrawIntake,
} from "../../modules/intake/application/use-cases";
import { getActor } from "../_auth/session";
import { text } from "../_components/form-state";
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
