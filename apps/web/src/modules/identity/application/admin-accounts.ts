import { validateRegistration } from "../domain/registration";
import { isAdmin, type Actor } from "../domain/actor";
import type { FieldErrors } from "../../../shared/result";
import type { PasswordHasher } from "./ports";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface AdminUserRow {
  id: string;
  email: string;
  displayName: string;
  role: "User" | "Staff" | "Admin";
  status: "Active" | "Disabled";
  createdAt: Date;
  /** Shelters of the account's active staff memberships. */
  shelterIds: string[];
}

export interface AdminAccountStore {
  list(): Promise<AdminUserRow[]>;
  /** Only User and Staff accounts change; ending the sessions of a disabled account. */
  setStatus(userId: string, status: "Active" | "Disabled"): Promise<boolean>;
  createStaff(input: {
    email: string;
    displayName: string;
    passwordHash: string;
    shelterId: string;
  }): Promise<"created" | "email_taken" | "no_shelter">;
  addMembership(
    userId: string,
    shelterId: string,
  ): Promise<"added" | "not_staff" | "no_shelter" | "exists">;
  revokeMembership(userId: string, shelterId: string): Promise<boolean>;
}

/** Every administrator action is checked here, on the server, never only in the UI. */
export async function listAccounts(
  store: AdminAccountStore,
  actor: Actor | null,
): Promise<AdminUserRow[] | null> {
  return isAdmin(actor) ? store.list() : null;
}

export type StatusResult =
  "changed" | "denied" | "invalid" | "self" | "not_found";

export async function changeStatus(
  store: AdminAccountStore,
  actor: Actor | null,
  userId: unknown,
  status: unknown,
): Promise<StatusResult> {
  if (!isAdmin(actor)) return "denied";
  if (
    typeof userId !== "string" ||
    !UUID.test(userId) ||
    (status !== "Active" && status !== "Disabled")
  )
    return "invalid";
  // An administrator can never lock themselves out.
  if (userId === actor.userId) return "self";
  return (await store.setStatus(userId, status)) ? "changed" : "not_found";
}

export type CreateStaffResult =
  | { kind: "created" }
  | { kind: "denied" }
  | { kind: "invalid"; fields: FieldErrors }
  | { kind: "email_taken" }
  | { kind: "no_shelter" };

const CREATE_FIELDS = ["email", "displayName", "password", "shelterId"];

export async function createStaffAccount(
  deps: { store: AdminAccountStore; hasher: PasswordHasher },
  actor: Actor | null,
  fields: readonly (readonly [string, unknown])[],
): Promise<CreateStaffResult> {
  if (!isAdmin(actor)) return { kind: "denied" };
  const raw = Object.fromEntries(fields);
  if (
    fields.length !== CREATE_FIELDS.length ||
    !CREATE_FIELDS.every((k) => typeof raw[k] === "string")
  )
    return { kind: "invalid", fields: { form: "Biểu mẫu không hợp lệ." } };
  const checked = validateRegistration({
    email: raw.email as string,
    password: raw.password as string,
    displayName: raw.displayName as string,
  });
  if (!checked.ok) return { kind: "invalid", fields: checked.fields };
  const shelterId = raw.shelterId as string;
  if (!UUID.test(shelterId))
    return { kind: "invalid", fields: { shelterId: "Hãy chọn một trạm." } };
  const result = await deps.store.createStaff({
    email: checked.value.email,
    displayName: checked.value.displayName,
    passwordHash: await deps.hasher.hash(checked.value.password),
    shelterId,
  });
  return result === "created" ? { kind: "created" } : { kind: result };
}

export type MembershipResult =
  | "added"
  | "revoked"
  | "denied"
  | "invalid"
  | "not_staff"
  | "no_shelter"
  | "exists"
  | "not_found";

function ids(userId: unknown, shelterId: unknown): [string, string] | null {
  return typeof userId === "string" &&
    typeof shelterId === "string" &&
    UUID.test(userId) &&
    UUID.test(shelterId)
    ? [userId, shelterId]
    : null;
}

export async function assignStaff(
  store: AdminAccountStore,
  actor: Actor | null,
  userId: unknown,
  shelterId: unknown,
): Promise<MembershipResult> {
  if (!isAdmin(actor)) return "denied";
  const pair = ids(userId, shelterId);
  return pair ? store.addMembership(...pair) : "invalid";
}

export async function revokeStaff(
  store: AdminAccountStore,
  actor: Actor | null,
  userId: unknown,
  shelterId: unknown,
): Promise<MembershipResult> {
  if (!isAdmin(actor)) return "denied";
  const pair = ids(userId, shelterId);
  if (!pair) return "invalid";
  return (await store.revokeMembership(...pair)) ? "revoked" : "not_found";
}
