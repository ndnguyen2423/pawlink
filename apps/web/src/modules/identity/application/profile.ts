import type { Actor } from "./contracts";
import { NAME_MAX } from "../domain/registration";
export type Profile = { displayName: string; email: string };
export interface ProfileStore {
  read(id: string): Promise<Profile | null>;
  save(id: string, name: string): Promise<boolean>;
}
export function ownProfile(store: ProfileStore, actor: Actor | null) {
  return actor?.role === "User" ? store.read(actor.userId) : null;
}
export async function updateProfile(
  store: ProfileStore,
  actor: Actor | null,
  fields: [string, unknown][],
) {
  if (actor?.role !== "User") return "denied";
  if (
    fields.length !== 1 ||
    fields[0]?.[0] !== "displayName" ||
    typeof fields[0][1] !== "string"
  )
    return "invalid";
  const name = fields[0][1].normalize().trim();
  if (!name || name.length > NAME_MAX || /[\p{Cc}\p{Cf}]/u.test(name))
    return "invalid";
  return (await store.save(actor.userId, name)) ? "saved" : "denied";
}
