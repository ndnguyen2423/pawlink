import { beforeAll, afterAll, it, expect, vi } from "vitest";
import {
  buildRecordDeps,
  buildSetAvailabilityDeps,
} from "../../../app/_composition/pet";
import { buildIntakeDeps } from "../../../app/_composition/intake";
import { GET as detail } from "../../../app/api/pets/[id]/route";
import { GET as search } from "../../../app/api/pets/route";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import {
  seedAcceptanceData,
  S1,
  STAFF_A_ACTOR as staff,
  U1_ACTOR,
} from "../../../test-support/fixtures";
import {
  submitIntake,
  decideIntake,
  confirmReceived,
  viewIntake,
} from "../../intake/application/use-cases";
import { openRecord, saveRecord, readPhoto } from "../application/records";
import { changeListing } from "../application/listing";
import { setPetAvailability } from "../application/set-availability";
import { getPublicPet, searchPublicPets } from "../application/use-cases";
import { PgPublicPetReader } from "./pg-public-pet-reader";

let db: TestDatabase;
let deps: ReturnType<typeof buildRecordDeps>;
let reader: PgPublicPetReader;
beforeAll(async () => {
  db = await createTestDatabase("pawlink_public_privacy_test");
  await seedAcceptanceData(db.admin);
  deps = buildRecordDeps(db.pool);
  reader = new PgPublicPetReader(db.pool);
  vi.stubGlobal("pawlinkPool", db.pool);
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await db?.close();
});
async function load(id: string) {
  const pet = await openRecord(deps.store, staff, id);
  if (!pet) throw new Error("missing record");
  return pet;
}
const api = (id: string) =>
  detail(new Request("http://localhost/api/pets/" + id), {
    params: Promise.resolve({ id }),
  });
const find = (q: string) =>
  search(new Request("http://localhost/api/pets?q=" + q));
const publicFields = {
  name: "Mây",
  species: "Cat",
  description: "Mèo lông trắng.",
  breed: "",
  size: "",
  traits: "",
  ageGroup: "",
  sex: "",
};

it("PAW-91 keeps intake text private through UC23, publication, search, APIs and matching", async () => {
  const intake = buildIntakeDeps(db.pool);
  const animalName = "PrivateName91",
    description = "PrivateNote91@example.test";
  const request = await submitIntake(intake, U1_ACTOR, {
    kind: "Owner Surrender",
    shelterId: S1,
    animalName,
    species: "Cat",
    description,
    carerName: "Nguyễn Văn A",
    surrenderReason: "Chuyển nhà ra nước ngoài, không mang theo được.",
  });
  if (request.kind !== "ok") throw Error(JSON.stringify(request));
  const { intakeId } = request;
  for (const decision of ["start_review", "accept"] as const)
    expect(
      (await decideIntake(intake, staff, intakeId, decision, {})).kind,
    ).toBe("ok");
  const receipt = await confirmReceived(intake, staff, intakeId);
  if (receipt.kind !== "ok") throw Error(receipt.kind);
  const id = receipt.petId;
  expect(await confirmReceived(intake, staff, intakeId)).toMatchObject({
    petId: id,
    repeated: true,
  });
  expect(await viewIntake(intake, U1_ACTOR, intakeId)).toMatchObject({
    intake: { animalName, description, status: "Received" },
  });
  expect.soft(await load(id)).toMatchObject({
    name: "",
    description: null,
    species: "Cat",
    listingStatus: "Draft",
    availability: "Not Ready",
  });
  expect(
    (
      await setPetAvailability(
        buildSetAvailabilityDeps(db.pool),
        staff,
        id,
        "Available",
      )
    ).kind,
  ).toBe("ok");
  const publish = async () =>
    changeListing(deps, staff, await load(id), "Published");
  expect.soft((await publish()).kind).toBe("validation");
  expect.soft((await api(id)).status).toBe(404);
  const checkPrivate = async () => {
    const result = await getPublicPet(reader, id);
    const candidates = await reader.eligibleCandidates();
    const body = await (await api(id)).text();
    for (const marker of [animalName, "PrivateNote91"]) {
      expect.soft(JSON.stringify(result)).not.toContain(marker);
      expect.soft(body).not.toContain(marker);
      expect.soft(JSON.stringify(candidates)).not.toContain(marker);
      expect
        .soft(await searchPublicPets(reader, { q: marker }))
        .toMatchObject({ total: 0 });
      expect
        .soft(await (await find(marker)).json())
        .toMatchObject({ total: 0 });
    }
  };
  await checkPrivate();
  expect
    .soft(
      (
        await saveRecord(
          deps,
          staff,
          await load(id),
          { ...publicFields, name: " " },
          [],
        )
      ).kind,
    )
    .toBe("validation");
  expect(
    await saveRecord(deps, staff, await load(id), publicFields, []),
  ).toEqual({ kind: "ok", id });
  expect(await publish()).toEqual({ kind: "ok", visible: true });
  await checkPrivate();
  expect(await (await api(id)).json()).toMatchObject({
    id,
    name: publicFields.name,
    description: publicFields.description,
    photos: [],
    photo: null,
  });
  expect(await reader.eligibleCandidates()).toContainEqual(
    expect.objectContaining({ id, name: publicFields.name }),
  );
  expect(
    (
      await db.admin.query("SELECT id FROM pets WHERE intake_request_id=$1", [
        intakeId,
      ])
    ).rows,
  ).toEqual([{ id }]);
});

it.each(["Hidden", "On Hold"])(
  "PAW-100 keeps one photo snapshot when a pet becomes %s",
  async (state) => {
    const id = crypto.randomUUID(),
      photoId = crypto.randomUUID();
    await db.admin.query(
      "INSERT INTO pets(id,shelter_id,name,species,listing_status,availability) VALUES($1,$2,'Public','Cat','Published','Available')",
      [id, S1],
    );
    await db.admin.query(
      "INSERT INTO pet_photos(id,pet_id,url,alt_text,position) VALUES(gen_random_uuid(),$1,'/last','last',2),(gen_random_uuid(),$1,'/first','first',1)",
      [id],
    );
    let reads = 0;
    // Commit the concurrent write after the first SELECT returns, without relying on timers.
    const pool = new Proxy(db.pool, {
      get(target, key) {
        if (key !== "query") return Reflect.get(target, key);
        return async (sql: string, values: unknown[]) => {
          const result = await target.query(sql, values);
          if (++reads === 1) {
            if (state === "Hidden")
              await db.admin.query(
                "UPDATE pets SET listing_status='Hidden' WHERE id=$1",
                [id],
              );
            else
              await db.admin.query(
                "UPDATE pets SET availability='On Hold' WHERE id=$1",
                [id],
              );
            await db.admin.query(
              "INSERT INTO pet_photos(id,pet_id,url,alt_text,position,image_webp) VALUES($1,$2,'/private','PrivateAlt100',0,$3)",
              [photoId, id, Buffer.from([1, 2, 3])],
            );
          }
          return result;
        };
      },
    });
    const result = await getPublicPet(new PgPublicPetReader(pool), id);
    expect.soft(JSON.stringify(result)).not.toContain("PrivateAlt100");
    expect.soft(reads).toBe(1);
    expect.soft(result).toMatchObject({
      kind: "found",
      pet: {
        photo: { url: "/first", altText: "first" },
        photos: [
          { url: "/first", altText: "first" },
          { url: "/last", altText: "last" },
        ],
      },
    });
    expect((await api(id)).status).toBe(404);
    expect(await readPhoto(deps.store, photoId, "public")).toBeNull();
    expect(await readPhoto(deps.store, photoId, staff)).toBeTruthy();
  },
);
