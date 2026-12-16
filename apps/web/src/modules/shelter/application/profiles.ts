import {
  hasWorkspace,
  isStaffOf,
  type Actor,
} from "../../identity/application/contracts";
import {
  conflict,
  notFound,
  unauthenticated,
  validation,
  type Failure,
} from "../../../shared/result";
import {
  validShelterId,
  validateDetails,
  type PublicDetails,
} from "../domain/profile";

export interface ShelterPage extends PublicDetails {
  id: string;
  acceptsIntake: boolean;
}
export interface StaffProfile extends ShelterPage {
  revision: number;
}
export interface ProfileStore {
  read(id: string): Promise<StaffProfile | null>;
  list(ids: readonly string[]): Promise<{ id: string; name: string }[]>;
  update(
    id: string,
    revision: number,
    value: PublicDetails,
    actorId: string,
  ): Promise<boolean>;
}

export async function publicProfile(
  store: ProfileStore,
  id: string,
): Promise<ShelterPage | null> {
  if (!validShelterId(id)) return null;
  const profile = await store.read(id);
  if (!profile) return null;
  const {
    id: shelterId,
    name,
    phone,
    email,
    address,
    introduction,
    hours,
    acceptsIntake,
  } = profile;
  return {
    id: shelterId,
    name,
    phone,
    email,
    address,
    introduction,
    hours,
    acceptsIntake,
  };
}

export function managedShelters(store: ProfileStore, actor: Actor | null) {
  return actor && hasWorkspace(actor) ? store.list(actor.shelterIds) : [];
}
export async function staffProfile(
  store: ProfileStore,
  actor: Actor | null,
  id: string,
) {
  if (!actor || !validShelterId(id) || !isStaffOf(actor, id)) return null;
  return store.read(id);
}

export async function updateProfile(
  store: ProfileStore,
  actor: Actor | null,
  id: string,
  revision: string,
  input: PublicDetails,
): Promise<{ kind: "ok" } | Failure> {
  if (!actor) return unauthenticated();
  if (!validShelterId(id) || !isStaffOf(actor, id)) return notFound();
  const checked = validateDetails(input);
  if ("fields" in checked) return validation(checked.fields);
  if (!/^[1-9]\d{0,9}$/.test(revision) || Number(revision) > 2147483647)
    return conflict("stale");
  const saved = await store.update(
    id,
    Number(revision),
    checked.value,
    actor.userId,
  );
  return saved ? { kind: "ok" } : conflict("stale");
}
