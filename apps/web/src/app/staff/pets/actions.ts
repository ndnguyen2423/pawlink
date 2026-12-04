"use server";

import { redirect } from "next/navigation";
import { setPetAvailability } from "../../../modules/pet/application/set-availability";
import { getActor } from "../../_auth/session";
import { buildSetAvailabilityDeps } from "../../_composition/pet";
import { text } from "../../_components/form-state";

/**
 * Interim control for D2-A (design D13). The actor, the pet's shelter, and the
 * allowed source state are checked on the server inside the use case.
 */
export async function setAvailabilityAction(formData: FormData): Promise<void> {
  const target =
    text(formData, "target") === "Available" ? "Available" : "Not Ready";
  const result = await setPetAvailability(
    buildSetAvailabilityDeps(),
    await getActor(),
    text(formData, "petId"),
    target,
  );
  if (result.kind === "unauthenticated") redirect("/sign-in?next=/staff/pets");
  redirect(`/staff/pets?notice=${result.kind === "ok" ? "saved" : "failed"}`);
}
