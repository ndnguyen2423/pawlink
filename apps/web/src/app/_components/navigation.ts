import type { Actor } from "../../modules/identity/application/contracts";

export const hasShelterPages =
  process.env.NEXT_PUBLIC_HAS_SHELTER_EDITOR === "true";

export function intakeDestination(actor: Actor | null) {
  if (actor?.role !== "Staff") return "/me/intake/new";
  return actor.shelterIds.length ? "/staff/intake" : "/staff/no-access";
}

export function shelterDestination(
  id: string,
  section: "adoption" | "intake" | "contact",
) {
  if (hasShelterPages) return `/shelters/${id}#${section}`;
  const topic = section === "contact" ? "contact" : "policy";
  return `/faq?topic=${topic}&shelterId=${id}#shelter`;
}
