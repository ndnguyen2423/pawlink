import type { FieldErrors } from "../../../shared/result";

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const EMAIL_MAX = 254;
export const NAME_MAX = 100;

/** Keys a client must never send when registering: roles and scope are provisioned. */
export const FORBIDDEN_REGISTRATION_KEYS = [
  "role",
  "roles",
  "shelter",
  "shelterId",
  "shelter_id",
  "staff",
  "isStaff",
  "is_staff",
  "status",
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Emails are compared ignoring letter case and surrounding whitespace. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export interface RegistrationInput {
  email: string;
  password: string;
  displayName: string;
}

export type RegistrationValidation =
  | {
      ok: true;
      value: { email: string; password: string; displayName: string };
    }
  | { ok: false; fields: FieldErrors };

export function validateRegistration(
  input: RegistrationInput,
): RegistrationValidation {
  const fields: FieldErrors = {};
  const email = normalizeEmail(input.email);
  const displayName = input.displayName.trim();

  if (email === "") fields.email = "Vui lòng nhập email.";
  else if (email.length > EMAIL_MAX || !EMAIL_PATTERN.test(email)) {
    fields.email = "Email chưa đúng định dạng.";
  }

  if (displayName === "") fields.displayName = "Vui lòng nhập tên hiển thị.";
  else if (displayName.length > NAME_MAX) {
    fields.displayName = `Tên hiển thị tối đa ${NAME_MAX} ký tự.`;
  }

  if (input.password.length < PASSWORD_MIN) {
    fields.password = `Mật khẩu cần ít nhất ${PASSWORD_MIN} ký tự.`;
  } else if (input.password.length > PASSWORD_MAX) {
    fields.password = `Mật khẩu tối đa ${PASSWORD_MAX} ký tự.`;
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, value: { email, password: input.password, displayName } };
}
