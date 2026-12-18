"use server";
import { revalidatePath } from "next/cache";
import { getActor } from "../../_auth/session";
import { getPool } from "../../../shared/db/pool";
import { profileStore } from "../../../modules/identity/infrastructure/pg-profile";
import { updateProfile } from "../../../modules/identity/application/profile";

export async function saveProfile(_previous: string, data: FormData) {
  const actor = await getActor();
  const fields = Array.from(data.entries()).filter(
    ([key]) => !key.startsWith("$ACTION_"),
  );
  try {
    const status = await updateProfile(profileStore(getPool()), actor, fields);
    if (status === "saved") revalidatePath("/me/profile");
    return status;
  } catch {
    return "error";
  }
}
