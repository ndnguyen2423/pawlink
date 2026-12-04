import { conflict, validation, type Failure } from "../../../shared/result";
import {
  FORBIDDEN_REGISTRATION_KEYS,
  validateRegistration,
} from "../domain/registration";
import type { PasswordHasher, UserRepository } from "./ports";

export type RegisterResult = { kind: "ok"; userId: string } | Failure;

export interface RegisterDeps {
  users: UserRepository;
  hasher: PasswordHasher;
}

/**
 * UC01. Creates exactly one account with the User role. Roles and shelter
 * scope are never accepted from the client; staff are provisioned separately.
 * `raw` is the untrusted form content.
 */
export async function register(
  deps: RegisterDeps,
  raw: Record<string, unknown>,
): Promise<RegisterResult> {
  const forbidden = FORBIDDEN_REGISTRATION_KEYS.filter((key) => key in raw);
  if (forbidden.length > 0) {
    return validation({ form: "Yêu cầu đăng ký không hợp lệ." });
  }

  const text = (value: unknown) => (typeof value === "string" ? value : "");
  const checked = validateRegistration({
    email: text(raw.email),
    password: text(raw.password),
    displayName: text(raw.displayName),
  });
  if (!checked.ok) return validation(checked.fields);

  const { email, password, displayName } = checked.value;
  if (await deps.users.findByEmail(email)) return conflict("email_taken");

  const passwordHash = await deps.hasher.hash(password);
  const inserted = await deps.users.insertUser({
    email,
    displayName,
    passwordHash,
  });
  // A concurrent registration with the same email can win between the two steps.
  if (!inserted) return conflict("email_taken");
  return { kind: "ok", userId: inserted.id };
}
