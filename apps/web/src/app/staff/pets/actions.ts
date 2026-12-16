"use server";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { saveRecord } from "../../../modules/pet/application/records";
import { changeListing } from "../../../modules/pet/application/listing";
import { setPetAvailability } from "../../../modules/pet/application/set-availability";
import { getActor } from "../../_auth/session";
import {
  buildSetAvailabilityDeps,
  buildRecordDeps,
} from "../../_composition/pet";
import { text, type FormState } from "../../_components/form-state";

export async function saveAction(
  id: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  const actor = await getActor();
  if (!actor) redirect("/sign-in?next=/staff/pets");
  const optional = (key: string) =>
    text(data, key) === "unknown" ? "" : text(data, key);
  const values = {
    name: text(data, "name"),
    species: text(data, "species"),
    breed: text(data, "breed"),
    sex: optional("sex"),
    size: optional("size"),
    ageGroup: optional("ageGroup"),
    description: text(data, "description"),
    traits: text(data, "traits"),
  };
  const file = data.get("photo");
  const upload =
    file instanceof File && file.size
      ? new Uint8Array(await file.arrayBuffer())
      : undefined;
  const shelterId = text(data, "shelterId");
  const result = await saveRecord(
    buildRecordDeps(),
    actor,
    id === "new" ? { shelterId } : { id, version: text(data, "version") },
    values,
    data.getAll("remove").map(String),
    upload,
  );
  if (result.kind === "validation")
    return {
      fields: result.fields,
      values: { ...values, shelterId },
      message: "Kiểm tra các mục bên dưới và chọn lại ảnh nếu cần.",
    };
  if (result.kind === "conflict")
    return {
      message: "Hồ sơ vừa thay đổi. Tải lại trước khi chỉnh sửa.",
      values,
      data: { stale: "yes" },
    };
  if (result.kind !== "ok") notFound();
  revalidatePath("/staff/pets", "layout");
  redirect(`/staff/pets/${result.id}?notice=saved`);
}

export async function listingAction(data: FormData): Promise<void> {
  const id = text(data, "petId");
  const result = await changeListing(
    buildRecordDeps(),
    await getActor(),
    { id, version: text(data, "version") },
    text(data, "target"),
  );
  if (result.kind === "unauthenticated") redirect("/sign-in?next=/staff/pets");
  if (result.kind === "not_found") notFound();
  const notice =
    result.kind === "ok"
      ? "listing"
      : result.kind === "validation"
        ? "invalid"
        : "stale";
  revalidatePath("/staff/pets", "layout");
  redirect(`/staff/pets/${id}?notice=${notice}`);
}

export async function setAvailabilityAction(data: FormData): Promise<void> {
  const id = text(data, "petId");
  const result = await setPetAvailability(
    buildSetAvailabilityDeps(),
    await getActor(),
    id,
    text(data, "target"),
    text(data, "reason"),
    text(data, "version"),
  );
  if (result.kind === "unauthenticated") redirect("/sign-in?next=/staff/pets");
  if (result.kind === "not_found") notFound();
  const notice =
    result.kind === "ok"
      ? "availability"
      : result.kind === "validation"
        ? "reason"
        : "stale";
  revalidatePath("/staff/pets", "layout");
  redirect(`/staff/pets/${id}?notice=${notice}`);
}
