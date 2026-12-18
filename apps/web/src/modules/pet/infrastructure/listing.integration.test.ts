import { beforeAll, afterAll, it, expect } from "vitest";
import sharp from "sharp";
import {
  buildRecordDeps,
  buildSetAvailabilityDeps,
} from "../../../app/_composition/pet";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import {
  seedAcceptanceData,
  arrangeApplication,
  statusOf,
  STAFF_A_ACTOR as staff,
  STAFF_C_ACTOR,
  U1_ACTOR,
  U1,
  S1,
  PET_P,
} from "../../../test-support/fixtures";
import { changeListing } from "../application/listing";
import { saveRecord, openRecord, readPhoto } from "../application/records";
import { setPetAvailability } from "../application/set-availability";
import { getPublicPet, searchPublicPets } from "../application/use-cases";
import { PgPublicPetReader } from "./pg-public-pet-reader";
import { PgPetAvailability } from "./pg-pet-availability";

let db: TestDatabase;
let deps: ReturnType<typeof buildRecordDeps>;
beforeAll(async () => {
  db = await createTestDatabase("pawlink_listing_test");
  await seedAcceptanceData(db.admin);
  deps = buildRecordDeps(db.pool);
});
afterAll(async () => {
  await db?.close();
});
async function load(id: string) {
  const pet = await openRecord(deps.store, staff, id);
  if (!pet) throw new Error("missing record");
  return pet;
}

it("denies guests, users, foreign staff, missing public fields, invalid status and old versions", async () => {
  const pet = await load(PET_P);
  for (const actor of [null, STAFF_C_ACTOR, U1_ACTOR]) {
    expect((await changeListing(deps, actor, pet, "Hidden")).kind).toBe(
      actor ? "not_found" : "unauthenticated",
    );
  }
  expect((await changeListing(deps, staff, pet, "bad")).kind).toBe(
    "validation",
  );
  expect(await load(PET_P)).toEqual(pet);
  await db.admin.query(
    "UPDATE pets SET name=' ', listing_status='Draft' WHERE id=$1",
    [PET_P],
  );
  expect((await changeListing(deps, staff, pet, "Published")).kind).toBe(
    "conflict",
  );
  expect(
    (await changeListing(deps, staff, await load(PET_P), "Published")).kind,
  ).toBe("validation");
  expect((await load(PET_P)).listingStatus).toBe("Draft");
});

it("enforces the same gate for filtered search, old detail and uploaded photos across listing changes and holds", async () => {
  const reader = new PgPublicPetReader(db.pool);
  const bytes = await sharp({
    create: { width: 6, height: 6, channels: 3, background: "red" },
  })
    .png()
    .toBuffer();
  const created = await saveRecord(
    deps,
    staff,
    { shelterId: S1 },
    {
      name: "Saffron",
      species: "Dog",
      breed: "",
      description: "",
      sex: "",
      size: "Small",
      ageGroup: "Young",
      traits: "",
    },
    [],
    bytes,
  );
  if (created.kind !== "ok") throw new Error(created.kind);
  const { id } = created;
  const photo = (await load(id)).photos[0]!.id;
  const gate = async (visible: boolean) => {
    expect(
      await searchPublicPets(reader, {
        q: "Saffron",
        species: "Dog",
        size: "Small",
      }),
    ).toMatchObject({
      kind: "ok",
      total: visible ? 1 : 0,
      items: visible ? [{ id }] : [],
    });
    expect((await getPublicPet(reader, id)).kind).toBe(
      visible ? "found" : "not_found",
    );
    expect(Boolean(await readPhoto(deps.store, photo, "public"))).toBe(visible);
    const candidates = await reader.eligibleCandidates();
    expect(candidates.find((candidate) => candidate.id === id)).toEqual(
      visible
        ? {
            id,
            name: "Saffron",
            species: "Dog",
            ageGroup: "Young",
            size: "Small",
            breed: null,
            traits: [],
          }
        : undefined,
    );
  };
  const list = async (target: string, visible: boolean) => {
    expect(await changeListing(deps, staff, await load(id), target)).toEqual({
      kind: "ok",
      visible,
    });
    await gate(visible);
  };
  await list("Published", false);
  await setPetAvailability(
    buildSetAvailabilityDeps(db.pool),
    staff,
    id,
    "Available",
  );
  await gate(true);
  const app = await arrangeApplication(db.admin, {
    petId: id,
    userId: U1,
    status: "Submitted",
  });
  await list("Hidden", false);
  await list("Draft", false);
  await list("Published", true);
  const previous = await load(id);
  const availability = new PgPetAvailability();
  await deps.run((tx) => availability.hold(tx, id));
  expect((await changeListing(deps, staff, previous, "Hidden")).kind).toBe(
    "conflict",
  );
  await gate(false);
  await list("Hidden", false);
  await list("Published", false);
  expect((await load(id)).availability).toBe("On Hold");
  expect(await statusOf(db.admin, app)).toBe("Submitted");
});
