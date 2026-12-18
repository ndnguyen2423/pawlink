import {
  notFound,
  unauthenticated,
  type Failure,
} from "../../../shared/result";
import type { Actor } from "../../identity/application/contracts";

export interface ShelterPetRow {
  needsCopyReview: boolean;
  id: string;
  name: string;
  availability: "Not Ready" | "Available" | "On Hold" | "Adopted";
  listingStatus: "Draft" | "Published" | "Hidden";
}

export interface ShelterPetReader {
  listForShelters(shelterIds: readonly string[]): Promise<ShelterPetRow[]>;
}

/** Pets of the shelters the Staff belongs to; nothing for anyone else. */
export async function listShelterPets(
  reader: ShelterPetReader,
  actor: Actor | null,
): Promise<{ kind: "ok"; pets: ShelterPetRow[] } | Failure> {
  if (!actor) return unauthenticated();
  if (actor.role !== "Staff" || actor.shelterIds.length === 0)
    return notFound();
  return { kind: "ok", pets: await reader.listForShelters(actor.shelterIds) };
}
