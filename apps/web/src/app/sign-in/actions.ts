"use server";

import { redirect } from "next/navigation";
import { identityCopy } from "../../modules/identity/ui/copy";
import { identityService } from "../../modules/identity/infrastructure";
import { safeNextPath } from "../../shared/safe-redirect";
import { setSessionCookie } from "../_auth/session";
import { text, type FormState } from "../_components/form-state";

const HOME = {
  dashboard: "/me/requests",
  workspace: "/staff/applications",
  no_workspace: "/staff/no-access",
  admin: "/admin/users",
} as const;

/** UC02. The failure message is the same for an unknown email and a wrong password. */
export async function signInAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = text(formData, "email");
  const result = await identityService().signIn(
    email,
    text(formData, "password"),
  );
  if (result.kind !== "ok") {
    return { values: { email }, message: identityCopy.signIn.failed };
  }
  await setSessionCookie(result.token, result.expiresAt);
  const home = HOME[result.home];
  // Staff without a workspace never follow a destination into staff pages.
  const next =
    result.home === "no_workspace"
      ? undefined
      : text(formData, "next") || undefined;
  redirect(safeNextPath(next, home));
}
