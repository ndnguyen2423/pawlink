"use server";

import { redirect } from "next/navigation";
import { identityService } from "../../modules/identity/infrastructure";
import { clearSessionCookie, sessionToken } from "./session";

/** UC03: ends the session record and clears the cookie, even if it already expired. */
export async function signOutAction(): Promise<void> {
  await identityService().signOut(await sessionToken());
  await clearSessionCookie();
  redirect("/");
}
