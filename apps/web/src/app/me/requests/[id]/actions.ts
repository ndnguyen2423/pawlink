"use server";

import { redirect } from "next/navigation";
import { supplyInformation } from "../../../../modules/adoption/application/supply-information";
import { withdrawApplication } from "../../../../modules/adoption/application/withdraw";
import {
  adoptionCopy,
  statusLabel,
} from "../../../../modules/adoption/ui/labels";
import type { ApplicationStatus } from "../../../../modules/adoption/domain/status";
import { getActor } from "../../../_auth/session";
import { adoptionDeps } from "../../../_composition/adoption";
import { text, type FormState } from "../../../_components/form-state";

const login = (id: string) =>
  `/sign-in?next=${encodeURIComponent(`/me/requests/${id}`)}`;

function staleMessage(status: string | undefined): string {
  const label =
    status && status in statusLabel
      ? statusLabel[status as ApplicationStatus]
      : "đã thay đổi";
  return adoptionCopy.detail.stale(label);
}

/** UC10. Ownership, status, and the answer are validated on the server at write time. */
export async function supplyInformationAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "applicationId");
  const answer = text(formData, "answer");
  const actor = await getActor();
  if (!actor) redirect(login(id));

  const result = await supplyInformation(
    adoptionDeps(),
    actor,
    id,
    answer,
    text(formData, "questionId"),
  );
  switch (result.kind) {
    case "ok":
      redirect(`/me/requests/${id}`);
    // eslint-disable-next-line no-fallthrough
    case "validation":
      return { fields: result.fields, values: { answer } };
    case "conflict":
      return {
        values: { answer },
        message:
          result.reason === "question_changed"
            ? adoptionCopy.detail.questionChanged
            : staleMessage(result.data?.status),
      };
    case "not_found":
      redirect("/me/requests");
    // eslint-disable-next-line no-fallthrough
    default:
      return { values: { answer }, message: adoptionCopy.form.failed };
  }
}

/** UC11. The confirmation page posts here; the write rechecks ownership and the latest status. */
export async function withdrawAction(formData: FormData): Promise<void> {
  const id = text(formData, "applicationId");
  const actor = await getActor();
  if (!actor) redirect(login(id));
  const result = await withdrawApplication(
    adoptionDeps(),
    actor,
    id,
    text(formData, "reason"),
  );
  if (result.kind === "ok") redirect(`/me/requests/${id}?withdrawn=1`);
  if (result.kind === "not_found") redirect("/me/requests");
  redirect(`/me/requests/${id}`);
}
