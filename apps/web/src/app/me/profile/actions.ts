"use server";
import { revalidatePath } from "next/cache";
import { getActor } from "../../_auth/session";
import { getPool } from "../../../shared/db/pool";
import { profileStore } from "../../../modules/identity/infrastructure/pg-profile";
import { updateProfile } from "../../../modules/identity/application/profile";
import { changePassword } from "../../../modules/identity/application/change-password";
import {
  scryptHasher,
  sessionTokens,
} from "../../../modules/identity/infrastructure/identity-adapters";
import { passwordStore } from "../../../modules/identity/infrastructure/pg-profile";
import { sessionToken } from "../../_auth/session";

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

/** The signed-in User changes their own password; their other sessions end. */
export async function savePassword(_previous: string, data: FormData) {
  const actor = await getActor();
  const fields = Array.from(data.entries()).filter(
    ([key]) => !key.startsWith("$ACTION_"),
  );
  const token = await sessionToken();
  try {
    return await changePassword(
      {
        store: passwordStore(getPool()),
        hasher: scryptHasher,
        failureDelay: () => new Promise<void>((r) => setTimeout(r, 300)),
      },
      actor,
      fields,
      token ? sessionTokens.hashOf(token) : undefined,
    );
  } catch {
    return "error";
  }
}
