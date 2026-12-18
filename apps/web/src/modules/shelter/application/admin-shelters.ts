import { isAdmin, type Actor } from "../../identity/application/contracts";

export interface AdminShelterRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  acceptsIntake: boolean;
}

export interface AdminShelterStore {
  list(): Promise<AdminShelterRow[]>;
  create(name: string): Promise<string>;
  rename(id: string, name: string): Promise<boolean>;
}

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const SHELTER_NAME_MAX = 120;

function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ");
  return name.length >= 1 && name.length <= SHELTER_NAME_MAX ? name : null;
}

export async function listShelters(
  store: AdminShelterStore,
  actor: Actor | null,
): Promise<AdminShelterRow[] | null> {
  return isAdmin(actor) ? store.list() : null;
}

export async function createShelter(
  store: AdminShelterStore,
  actor: Actor | null,
  name: unknown,
): Promise<"created" | "denied" | "invalid"> {
  if (!isAdmin(actor)) return "denied";
  const clean = cleanName(name);
  if (!clean) return "invalid";
  await store.create(clean);
  return "created";
}

export async function renameShelter(
  store: AdminShelterStore,
  actor: Actor | null,
  id: unknown,
  name: unknown,
): Promise<"renamed" | "denied" | "invalid" | "not_found"> {
  if (!isAdmin(actor)) return "denied";
  const clean = cleanName(name);
  if (typeof id !== "string" || !UUID.test(id) || !clean) return "invalid";
  return (await store.rename(id, clean)) ? "renamed" : "not_found";
}
