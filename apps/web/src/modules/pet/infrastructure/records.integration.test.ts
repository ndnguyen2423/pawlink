import { afterAll, beforeAll, it, expect } from "vitest";
import sharp from "sharp";
import {
  buildRecordDeps,
  buildSetAvailabilityDeps,
} from "../../../app/_composition/pet";
import { buildIntakeDeps } from "../../../app/_composition/intake";
import { confirmReceived } from "../../intake/application/use-cases";
import {
  arrangeIntake,
  seedAcceptanceData,
  S1,
  S2,
  STAFF_A_ACTOR as staff,
  STAFF_B_ACTOR,
  STAFF_C_ACTOR,
  U1_ACTOR,
} from "../../../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import {
  openRecord,
  saveRecord,
  readPhoto,
  creationShelters,
} from "../application/records";
import { setPetAvailability } from "../application/set-availability";

let db: TestDatabase;
let deps: ReturnType<typeof buildRecordDeps>;
const fields = {
  name: "Bông",
  species: "Cat",
  breed: "",
  ageGroup: "Young",
  size: "",
  sex: "Female",
  traits: "Hiền\n Tò mò",
  description: "Mèo trắng",
};
beforeAll(async () => {
  db = await createTestDatabase("pawlink_records_test");
  await seedAcceptanceData(db.admin);
  deps = buildRecordDeps(db.pool);
});
afterAll(async () => {
  await db?.close();
});

async function create() {
  const r = await saveRecord(deps, staff, { shelterId: S1 }, fields, []);
  if (r.kind !== "ok") throw new Error(r.kind);
  return r.id;
}
async function load(id: string) {
  const r = await openRecord(deps.store, staff, id);
  if (!r) throw new Error("missing pet");
  return r;
}
it("reopens the same received draft and preserves the intake link after editing", async () => {
  const intakeId = await arrangeIntake(db.admin);
  const intake = buildIntakeDeps(db.pool);
  const receipt = await confirmReceived(intake, staff, intakeId);
  if (receipt.kind !== "ok") throw new Error(receipt.kind);
  const pet = await load(receipt.petId);
  expect(pet).toMatchObject({
    listingStatus: "Draft",
    availability: "Not Ready",
  });
  expect(await saveRecord(deps, staff, pet, fields, [])).toEqual({
    kind: "ok",
    id: pet.id,
  });
  expect(await load(pet.id)).toMatchObject({
    name: "Bông",
    listingStatus: "Draft",
    availability: "Not Ready",
    traits: ["Hiền", "Tò mò"],
    size: null,
  });
  expect(await confirmReceived(intake, staff, intakeId)).toMatchObject({
    petId: pet.id,
    repeated: true,
  });
  expect(
    (
      await db.admin.query("SELECT id FROM pets WHERE intake_request_id=$1", [
        intakeId,
      ])
    ).rows,
  ).toEqual([{ id: pet.id }]);
});

it("limits create, read, edits and uploaded bytes to the shelter and removes a photo atomically", async () => {
  const id = await create();
  const input = await sharp({
    create: { width: 3, height: 4, channels: 3, background: "pink" },
  })
    .png()
    .toBuffer();
  const original = await load(id);
  expect(
    (await saveRecord(deps, staff, original, fields, [], input)).kind,
  ).toBe("ok");
  const pet = await load(id);
  const photo = pet.photos[0]!;
  expect(await readPhoto(deps.store, photo.id, "public")).toBeNull();
  expect(
    await sharp(
      (await readPhoto(deps.store, photo.id, staff)) ?? undefined,
    ).metadata(),
  ).toMatchObject({ format: "webp" });
  expect(await creationShelters(deps.store, staff)).toMatchObject([{ id: S1 }]);
  for (const other of [null, U1_ACTOR, STAFF_C_ACTOR]) {
    expect(await openRecord(deps.store, other, id)).toBeNull();
    expect(await readPhoto(deps.store, photo.id, other)).toBeNull();
    expect(
      (await saveRecord(deps, other, pet, fields, [photo.id])).kind,
    ).not.toBe("ok");
    expect(
      (await saveRecord(deps, other, { shelterId: S1 }, fields, [])).kind,
    ).not.toBe("ok");
  }
  expect(
    (await saveRecord(deps, staff, { shelterId: S2 }, fields, [])).kind,
  ).toBe("not_found");
  expect(
    (await saveRecord(deps, staff, pet, fields, [photo.id], Buffer.from("bad")))
      .kind,
  ).toBe("validation");
  expect(
    (
      await saveRecord(
        deps,
        staff,
        pet,
        { ...fields, species: "bad", name: " " },
        [photo.id],
      )
    ).kind,
  ).toBe("validation");
  expect(await load(id)).toEqual(pet);
  expect((await saveRecord(deps, staff, pet, fields, [photo.id])).kind).toBe(
    "ok",
  );
  expect((await load(id)).photos).toEqual([]);
  expect(await readPhoto(deps.store, photo.id, staff)).toBeNull();
});

it("allows only one concurrent edit and refuses a stale availability form", async () => {
  const pet = await load(await create());
  const results = await Promise.all(
    [staff, STAFF_B_ACTOR].map((actor) =>
      saveRecord(deps, actor, pet, { ...fields, name: actor.userId }, []),
    ),
  );
  expect(results.map((r) => r.kind).sort()).toEqual(["conflict", "ok"]);
  expect(
    (
      await setPetAvailability(
        buildSetAvailabilityDeps(db.pool),
        staff,
        pet.id,
        "Available",
        "",
        pet.version,
      )
    ).kind,
  ).toBe("conflict");
});
it.each(["On Hold", "Adopted"])(
  "protects %s during editing and explicit availability changes",
  async (status) => {
    const id = await create();
    await db.admin.query("UPDATE pets SET availability=$1 WHERE id=$2", [
      status,
      id,
    ]);
    const pet = await load(id);
    expect(
      (await saveRecord(deps, staff, pet, { ...fields, name: "Mây" }, [])).kind,
    ).toBe("ok");
    const set = buildSetAvailabilityDeps(db.pool);
    expect((await setPetAvailability(set, staff, id, "Available")).kind).toBe(
      "conflict",
    );
    expect((await setPetAvailability(set, staff, id, "invalid")).kind).toBe(
      "conflict",
    );
    expect(
      (await setPetAvailability(set, staff, id, "Not Ready")).kind,
    ).not.toBe("ok");
    expect(await load(id)).toMatchObject({ availability: status, name: "Mây" });
    if (status === "On Hold") {
      expect(
        (await setPetAvailability(set, staff, id, "Not Ready", "Needs care"))
          .kind,
      ).toBe("ok");
      expect(
        (
          await db.admin.query(
            "SELECT reason,actor_id FROM pet_availability_events WHERE pet_id=$1",
            [id],
          )
        ).rows,
      ).toEqual([{ reason: "Needs care", actor_id: staff.userId }]);
    }
  },
);
