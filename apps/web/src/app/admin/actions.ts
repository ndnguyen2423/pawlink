"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActor } from "../_auth/session";
import { text } from "../_components/form-state";
import {
  assignStaff,
  changeStatus,
  createStaffAccount,
  revokeStaff,
} from "../../modules/identity/application/admin-accounts";
import { scryptHasher } from "../../modules/identity/infrastructure/identity-adapters";
import {
  createShelter,
  renameShelter,
} from "../../modules/shelter/application/admin-shelters";
import { accounts, shelters } from "../_composition/admin";

function done(path: string, code: string): never {
  revalidatePath(path);
  redirect(`${path}?notice=${encodeURIComponent(code)}`);
}

export async function setStatusAction(formData: FormData) {
  const status = text(formData, "status");
  const result = await changeStatus(
    accounts(),
    await getActor(),
    text(formData, "userId"),
    status,
  );
  done(
    "/admin/users",
    result === "changed"
      ? status === "Disabled"
        ? "disabled"
        : "enabled"
      : result,
  );
}

export async function createStaffAction(formData: FormData) {
  const fields = Array.from(formData.entries()).filter(
    ([key]) => !key.startsWith("$ACTION_"),
  );
  const result = await createStaffAccount(
    { store: accounts(), hasher: scryptHasher },
    await getActor(),
    fields,
  );
  done(
    "/admin/users",
    result.kind === "invalid"
      ? result.fields.email || result.fields.password
        ? "weak"
        : "invalid"
      : result.kind,
  );
}

export async function assignStaffAction(formData: FormData) {
  const result = await assignStaff(
    accounts(),
    await getActor(),
    text(formData, "userId"),
    text(formData, "shelterId"),
  );
  done("/admin/users", result);
}

export async function revokeStaffAction(formData: FormData) {
  const result = await revokeStaff(
    accounts(),
    await getActor(),
    text(formData, "userId"),
    text(formData, "shelterId"),
  );
  done("/admin/users", result);
}

export async function createShelterAction(formData: FormData) {
  const result = await createShelter(
    shelters(),
    await getActor(),
    text(formData, "name"),
  );
  done("/admin/shelters", result);
}

export async function renameShelterAction(formData: FormData) {
  const result = await renameShelter(
    shelters(),
    await getActor(),
    text(formData, "id"),
    text(formData, "name"),
  );
  done("/admin/shelters", result === "renamed" ? "saved" : result);
}
