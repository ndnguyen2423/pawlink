import { beforeAll, afterAll, it, expect } from "vitest";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import {
  seedAcceptanceData,
  S1,
  S2,
  STAFF_A_ACTOR as staff,
  STAFF_B_ACTOR,
  STAFF_C_ACTOR,
  U1_ACTOR,
} from "../../../test-support/fixtures";
import {
  managedShelters,
  publicProfile,
  staffProfile,
  updateProfile,
} from "../application/profiles";
import { PgProfiles } from "./pg-profiles";

let db: TestDatabase;
let store: PgProfiles;
const values = {
  name: "Nắng Mai",
  address: "12 Đường A",
  phone: "+84 908 123 456",
  email: "info@example.test",
  hours: "8–17h",
  introduction: "Chăm sóc chó mèo.",
};

beforeAll(async () => {
  db = await createTestDatabase("shelter_profile_test");
  await seedAcceptanceData(db.admin);
  store = new PgProfiles(db.pool);
});
afterAll(async () => {
  await db?.close();
});
it("reads only public fields, including legacy shelters and unknown IDs", async () => {
  const profile = await publicProfile(store, S2);
  expect(profile).toMatchObject({ id: S2, email: "", phone: "" });
  expect(profile).not.toHaveProperty("revision");
  for (const id of ["bad", crypto.randomUUID()])
    expect(await publicProfile(store, id)).toBeNull();
});
it("refuses editor reads and direct writes outside the actor's shelter", async () => {
  expect(await managedShelters(store, staff)).toMatchObject([{ id: S1 }]);
  const before = await publicProfile(store, S1);
  for (const actor of [null, U1_ACTOR, STAFF_C_ACTOR]) {
    expect(await staffProfile(store, actor, S1)).toBeNull();
    expect((await updateProfile(store, actor, S1, "1", values)).kind).toBe(
      actor ? "not_found" : "unauthenticated",
    );
  }
  expect(await publicProfile(store, S1)).toEqual(before);
});
it("retains the public version on invalid fields", async () => {
  const before = await publicProfile(store, S1);
  for (const bad of [
    { name: " " },
    { address: "" },
    { phone: "", email: "" },
    { phone: "invalid" },
    { email: "broken@" },
    { hours: "x".repeat(201) },
    { introduction: "abc\u0000" },
  ]) {
    expect(
      (await updateProfile(store, staff, S1, "1", { ...values, ...bad })).kind,
    ).toBe("validation");
  }
  expect(await publicProfile(store, S1)).toEqual(before);
});
it("persists one concurrent edit with private audit data and rejects the stale revision", async () => {
  const result = await Promise.all(
    [staff, STAFF_B_ACTOR].map((actor) =>
      updateProfile(store, actor, S1, "1", values),
    ),
  );
  expect(result.map((r) => r.kind).sort()).toEqual(["conflict", "ok"]);
  expect(await publicProfile(store, S1)).toEqual({
    ...values,
    id: S1,
    acceptsIntake: true,
  });
  const audit = (
    await db.admin.query(
      "SELECT profile_updated_by,profile_updated_at,profile_revision FROM shelters WHERE id=$1",
      [S1],
    )
  ).rows[0];
  expect(audit).toEqual({
    profile_updated_by:
      result[0]?.kind === "ok" ? staff.userId : STAFF_B_ACTOR.userId,
    profile_updated_at: expect.any(Date),
    profile_revision: 2,
  });
});
