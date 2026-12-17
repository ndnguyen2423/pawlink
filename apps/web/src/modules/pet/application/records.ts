import type { Tx, TransactionRunner } from "../../../shared/db/transaction";
import {
  conflict,
  notFound,
  unauthenticated,
  validation,
  type Failure,
} from "../../../shared/result";
import {
  hasWorkspace,
  isStaffOf,
  type Actor,
} from "../../identity/application/contracts";
import {
  MAX_PHOTO_BYTES,
  validateRecord,
  type PetFacts,
  type RecordFields,
} from "../domain/record";
import type { PetVisibilityFacts } from "../domain/public-pet";

export const validId = (id: string) =>
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id);
export interface Version {
  id: string;
  version: string;
}
export interface StaffPet extends PetFacts, PetVisibilityFacts, Version {
  shelterId: string;
  needsCopyReview: boolean;
  photos: { id: string; url: string; altText: string }[];
}
export interface RecordStore {
  read(id: string, shelters: readonly string[]): Promise<StaffPet | null>;
  shelters(ids: readonly string[]): Promise<{ id: string; name: string }[]>;
  lock(
    tx: Tx,
    id: string,
    shelters: readonly string[],
  ): Promise<
    | (Version &
        PetVisibilityFacts &
        Pick<StaffPet, "name" | "species" | "needsCopyReview">)
    | null
  >;
  publish(
    tx: Tx,
    id: string,
    status: PetVisibilityFacts["listingStatus"],
  ): Promise<void>;
  save(
    tx: Tx,
    target: { id: string } | { shelterId: string },
    facts: PetFacts,
    remove: string[],
    photo: Uint8Array | null,
  ): Promise<string>;
  image(
    id: string,
    shelters: readonly string[] | null,
  ): Promise<Uint8Array | null>;
}
export interface RecordDeps {
  run: TransactionRunner;
  store: RecordStore;
  encode: (data: Uint8Array) => Promise<Uint8Array | null>;
}

export async function openRecord(
  store: RecordStore,
  actor: Actor | null,
  id: string,
) {
  if (!actor || !hasWorkspace(actor) || !validId(id)) return null;
  return store.read(id, actor.shelterIds);
}
export async function creationShelters(
  store: RecordStore,
  actor: Actor | null,
) {
  return actor && hasWorkspace(actor) ? store.shelters(actor.shelterIds) : [];
}

// Public requests never inherit staff access. Private previews require a separate staff route.
export async function readPhoto(
  store: RecordStore,
  id: string,
  viewer: "public" | Actor | null,
) {
  if (!validId(id)) return null;
  if (viewer === "public") return store.image(id, null);
  if (!viewer || !hasWorkspace(viewer)) return null;
  return store.image(id, viewer.shelterIds);
}

export async function saveRecord(
  deps: RecordDeps,
  actor: Actor | null,
  target: Version | { shelterId: string },
  input: RecordFields,
  remove: string[],
  upload?: Uint8Array,
): Promise<{ kind: "ok"; id: string } | Failure> {
  if (!actor) return unauthenticated();
  if (!hasWorkspace(actor)) return notFound();
  if ("id" in target) {
    if (!validId(target.id)) return notFound();
  } else if (!isStaffOf(actor, target.shelterId)) return notFound();
  const checked = validateRecord(input);
  if ("fields" in checked) return validation(checked.fields);
  if (remove.some((id) => !validId(id)))
    return validation({ photo: "Mã ảnh không hợp lệ." });
  const photo =
    upload && upload.length <= MAX_PHOTO_BYTES
      ? await deps.encode(upload)
      : null;
  if (upload && !photo)
    return validation({
      photo:
        "Chọn ảnh JPEG, PNG hoặc WebP hợp lệ, tối đa 800 KB và 16 megapixel.",
    });
  return deps.run(async (tx) => {
    if ("id" in target) {
      const current = await deps.store.lock(tx, target.id, actor.shelterIds);
      if (!current) return notFound();
      if (current.version !== target.version) return conflict("stale");
    }
    const id = await deps.store.save(tx, target, checked.facts, remove, photo);
    return { kind: "ok" as const, id };
  });
}
