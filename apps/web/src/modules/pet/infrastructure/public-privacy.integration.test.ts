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
  U2_ACTOR,
  STAFF_C_ACTOR,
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
import {
  PgPetAvailability,
  PgPetSummaryReader,
  PgShelterPetReader,
} from "./pg-pet-availability";
import { isPubliclyVisible } from "../domain/public-pet";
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

const kinds = ["Owner Surrender", "Found Animal"] as const;

async function receive(kind: (typeof kinds)[number]) {
  const intake = buildIntakeDeps(db.pool);
  const animalName = "PrivateName91",
    description = "PrivateNote91@example.test";
  const privateFields =
    kind === "Found Animal"
      ? {
          foundLocation: "PrivateLocation91",
          identifyingFeatures: "PrivateFeatures91",
          observedCondition: "PrivateCondition91",
        }
      : { carerName: "PrivateCarer91", surrenderReason: "PrivateReason91" };
  const request = await submitIntake(intake, U1_ACTOR, {
    kind,
    shelterId: S1,
    animalName,
    species: "Cat",
    description,
    ...privateFields,
    foundDate: "2026-01-01",
    foundTime: "08:30",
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
    intake: { animalName, description, ...privateFields, status: "Received" },
  });
  for (const actor of [U2_ACTOR, STAFF_C_ACTOR]) {
    expect((await viewIntake(intake, actor, intakeId)).kind).toBe("not_found");
  }
  return {
    id,
    intakeId,
    animalName,
    description,
    markers: [animalName, "PrivateNote91", ...Object.values(privateFields)],
  };
}

it.each(kinds)(
  "PAW-91 keeps %s private through UC23, publication, search, APIs and matching",
  async (kind) => {
    const { id, intakeId, markers } = await receive(kind);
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
      for (const marker of markers) {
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
  },
);

it.each(kinds)(
  "PAW-91 protects legacy %s drafts and listings without rewriting them",
  async (kind) => {
    const { id, intakeId, animalName, description } = await receive(kind);
    const photoId = crypto.randomUUID();
    await db.admin.query(
      "UPDATE pets SET name=$2,description=$3,availability='Available' WHERE id=$1",
      [id, animalName, description],
    );
    await db.admin.query(
      "INSERT INTO pet_photos(id,pet_id,url,alt_text,position,image_webp) VALUES($1,$2,'/legacy',$3,0,$4)",
      [photoId, id, animalName, Buffer.from([1, 2])],
    );
    const draft = await load(id);
    expect
      .soft(draft)
      .toMatchObject({ name: "", description: null, listingStatus: "Draft" });
    expect
      .soft((await changeListing(deps, staff, draft, "Published")).kind)
      .toBe("validation");
    // Simulate an older writer that already published this pet before deployment.
    const prior = await db.admin.query(
      "UPDATE pets SET listing_status='Published' WHERE id=$1 RETURNING xmin::text AS version",
      [id],
    );
    expect.soft((await api(id)).status).toBe(404);
    expect.soft(await readPhoto(deps.store, photoId, "public")).toBeNull();
    expect(await readPhoto(deps.store, photoId, staff)).toBeTruthy();
    expect
      .soft((await reader.eligibleCandidates()).some((p) => p.id === id))
      .toBe(false);
    for (const q of [animalName, "PrivateNote91"]) {
      expect.soft(await (await find(q)).json()).toMatchObject({ total: 0 });
    }
    const old = await load(id);
    expect(isPubliclyVisible(old)).toBe(false);
    const rows = await new PgShelterPetReader(db.pool).listForShelters([S1]);
    expect(rows.find((row) => row.id === id)).toMatchObject({
      needsCopyReview: true,
      name: "",
    });
    expect.soft(old.version).not.toBe(prior.rows[0].version);
    expect(
      (
        await saveRecord(
          deps,
          staff,
          { id, version: prior.rows[0].version },
          publicFields,
          [],
        )
      ).kind,
    ).toBe("conflict");
    const summaries = new PgPetSummaryReader(db.pool);
    expect(await summaries.summaries([id])).toEqual([
      { id, name: "", publiclyVisible: false },
    ]);
    expect(
      await deps.run((tx) =>
        new PgPetAvailability().lockForApplication(tx, id),
      ),
    ).toMatchObject({ name: "", openToApplications: false });
    expect
      .soft(
        (
          await db.admin.query(
            "SELECT name,description,listing_status FROM pets WHERE id=$1",
            [id],
          )
        ).rows[0],
      )
      .toEqual({ name: animalName, description, listing_status: "Published" });
    expect(
      (await saveRecord(deps, STAFF_C_ACTOR, old, publicFields, [])).kind,
    ).toBe("not_found");
    expect((await saveRecord(deps, staff, old, publicFields, [])).kind).toBe(
      "ok",
    );
    const body = await (await api(id)).json();
    expect.soft(body).toMatchObject({
      name: publicFields.name,
      photos: [{ altText: publicFields.name }],
    });
    expect.soft(JSON.stringify(body)).not.toContain(animalName);
    expect
      .soft(JSON.stringify(await (await find(publicFields.name)).json()))
      .not.toContain(animalName);
    expect(
      await viewIntake(buildIntakeDeps(db.pool), U1_ACTOR, intakeId),
    ).toMatchObject({ intake: { animalName, description } });
    expect(
      (
        await db.admin.query("SELECT alt_text FROM pet_photos WHERE id=$1", [
          photoId,
        ])
      ).rows[0].alt_text,
    ).toBe(animalName);
  },
);

it("PAW-91 requires review even if only the description matches and preserves a checked name", async () => {
  const { id, description, animalName } = await receive("Found Animal");
  await db.admin.query(
    "UPDATE pets SET name='Edited',description=$2 WHERE id=$1",
    [id, description],
  );
  const pending = await load(id);
  expect(pending).toMatchObject({
    name: "Edited",
    description: null,
    needsCopyReview: true,
  });
  expect((await changeListing(deps, staff, pending, "Published")).kind).toBe(
    "validation",
  );
  expect(
    (
      await saveRecord(
        deps,
        staff,
        pending,
        { ...publicFields, name: animalName },
        [],
      )
    ).kind,
  ).toBe("ok");
  expect(await load(id)).toMatchObject({
    name: animalName,
    description: publicFields.description,
    needsCopyReview: false,
    listingStatus: "Draft",
  });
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
