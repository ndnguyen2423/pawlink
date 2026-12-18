export type Role = "User" | "Staff" | "Admin";

/**
 * The acting person, resolved on the server from the session. Role and shelter
 * scope never come from the client (BR01, NFR-01).
 */
export interface Actor {
  readonly userId: string;
  readonly role: Role;
  readonly displayName: string;
  /** Shelters the actor may act for: active memberships of Staff, empty for Users. */
  readonly shelterIds: readonly string[];
}

export function isStaffOf(actor: Actor, shelterId: string): boolean {
  return actor.role === "Staff" && actor.shelterIds.includes(shelterId);
}

/** Staff with no active membership have no workspace (UC02 A3). */
export function hasWorkspace(actor: Actor): boolean {
  return actor.role === "Staff" && actor.shelterIds.length > 0;
}

/** A platform administrator manages accounts and shelters but acts for no shelter. */
export function isAdmin(actor: Actor | null | undefined): actor is Actor {
  return actor?.role === "Admin";
}
