import type { Actor } from "./contracts";
import type { PasswordHasher } from "./ports";
import { PASSWORD_MAX, PASSWORD_MIN } from "../domain/registration";

export interface PasswordStore {
  /** The stored hash of an active User account, or null. */
  hashOf(userId: string): Promise<string | null>;
  /**
   * Saves the new hash and ends every other session of the account in one
   * step. `keepTokenHash` is the session making the change; it stays signed in.
   * Returns false when the account is no longer an active User.
   */
  replace(
    userId: string,
    hash: string,
    keepTokenHash: string | undefined,
  ): Promise<boolean>;
}

export type ChangePasswordResult =
  "changed" | "denied" | "invalid" | "mismatch" | "same" | "wrong_password";

const KEYS = ["currentPassword", "newPassword", "confirmPassword"] as const;

/**
 * A signed-in User changes their own password. The current password must be
 * given again, the new one follows the registration rules, and every other
 * session of the account ends so a stolen session cannot outlive the change.
 */
export async function changePassword(
  deps: {
    store: PasswordStore;
    hasher: PasswordHasher;
    /** A small pause after a wrong current password; a no-op in tests. */
    failureDelay: () => Promise<void>;
  },
  actor: Actor | null,
  fields: [string, unknown][],
  keepTokenHash: string | undefined,
): Promise<ChangePasswordResult> {
  if (actor?.role !== "User") return "denied";
  const names = fields.map(([key]) => key).sort();
  if (
    fields.length !== KEYS.length ||
    JSON.stringify(names) !== JSON.stringify([...KEYS].sort())
  )
    return "invalid";
  const value = (key: (typeof KEYS)[number]) => {
    const entry = fields.find(([name]) => name === key)?.[1];
    return typeof entry === "string" ? entry : null;
  };
  const current = value("currentPassword");
  const next = value("newPassword");
  const confirm = value("confirmPassword");
  if (current === null || next === null || confirm === null) return "invalid";
  if (next.length < PASSWORD_MIN || next.length > PASSWORD_MAX)
    return "invalid";
  if (current.length === 0 || current.length > PASSWORD_MAX) return "invalid";
  if (next !== confirm) return "mismatch";
  if (next === current) return "same";

  const stored = await deps.store.hashOf(actor.userId);
  if (!stored) return "denied";
  if (!(await deps.hasher.verify(current, stored))) {
    await deps.failureDelay();
    return "wrong_password";
  }
  const saved = await deps.store.replace(
    actor.userId,
    await deps.hasher.hash(next),
    keepTokenHash,
  );
  return saved ? "changed" : "denied";
}
