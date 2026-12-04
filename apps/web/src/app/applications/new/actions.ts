"use server";

import { redirect } from "next/navigation";
import { submitApplication } from "../../../modules/adoption/application/submit";
import { adoptionCopy } from "../../../modules/adoption/ui/labels";
import { getActor } from "../../_auth/session";
import { adoptionDeps } from "../../_composition/adoption";
import { text, type FormState } from "../../_components/form-state";

const KEEP = [
  "contactName",
  "contactPhone",
  "contactAddress",
  "housingType",
  "housingNotes",
  "experience",
  "carePlan",
] as const;

/** UC08. The actor, pet eligibility, and policy are re-checked on the server at write time. */
export async function submitApplicationAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const petId = text(formData, "petId");
  const actor = await getActor();
  if (!actor) {
    redirect(
      `/sign-in?next=${encodeURIComponent(`/applications/new?petId=${petId}`)}`,
    );
  }

  const raw: Record<string, unknown> = {};
  for (const key of KEEP) raw[key] = text(formData, key);
  raw.acknowledged = formData.get("acknowledged") === "yes" ? "yes" : "";
  const values: Record<string, string> = {};
  for (const key of KEEP) values[key] = text(formData, key);

  const result = await submitApplication(adoptionDeps(), actor, {
    petId,
    policyVersionId: text(formData, "policyVersionId"),
    raw,
  });

  const t = adoptionCopy.form;
  switch (result.kind) {
    case "ok":
      redirect(`/me/requests/${result.applicationId}`);
    // eslint-disable-next-line no-fallthrough
    case "validation":
      return { fields: result.fields, values, message: undefined };
    case "conflict":
      if (result.reason === "duplicate") {
        return { values, message: t.duplicate, data: result.data ?? {} };
      }
      if (result.reason === "policy_changed") {
        redirect(
          `/applications/new?petId=${encodeURIComponent(petId)}&policy=updated`,
        );
      }
      return { values, message: t.petUnavailable, data: { unavailable: "1" } };
    case "unauthenticated":
      redirect(
        `/sign-in?next=${encodeURIComponent(`/applications/new?petId=${petId}`)}`,
      );
    // eslint-disable-next-line no-fallthrough
    default:
      return { values, message: t.failed };
  }
}
