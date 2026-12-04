"use server";

import { redirect } from "next/navigation";
import { identityService } from "../../modules/identity/infrastructure";
import { text, type FormState } from "../_components/form-state";
import { safeNextPath } from "../../shared/safe-redirect";

/** UC01. Roles and scope are never read from the form; the use case rejects them. */
export async function registerAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = {
    email: text(formData, "email"),
    displayName: text(formData, "displayName"),
  };
  const raw: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) raw[key] = value;
  raw.email = values.email;
  raw.displayName = values.displayName;
  raw.password = text(formData, "password");

  const result = await identityService().register(raw);
  if (result.kind === "ok") {
    const next = safeNextPath(text(formData, "next") || undefined, "");
    const query = new URLSearchParams({ registered: "1" });
    if (next) query.set("next", next);
    redirect(`/sign-in?${query.toString()}`);
  }
  if (result.kind === "validation") {
    return { fields: result.fields, values, message: result.fields.form };
  }
  if (result.kind === "conflict") {
    return {
      values,
      fields: { email: "Email này đã có tài khoản. Hãy đăng nhập." },
    };
  }
  return { values, message: "Không thể đăng ký lúc này. Vui lòng thử lại." };
}
