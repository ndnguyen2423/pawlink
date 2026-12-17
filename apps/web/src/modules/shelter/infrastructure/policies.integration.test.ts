import { beforeEach, afterEach, it, expect } from "vitest";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import {
  seedAcceptanceData,
  S1,
  S2,
  STAFF_A_ACTOR as staff,
  STAFF_C_ACTOR,
  U1_ACTOR,
  U2_ACTOR,
  PET_P,
  VALID_FORM,
  POLICY_S1_V1 as A,
} from "../../../test-support/fixtures";
import { createTransactionRunner } from "../../../shared/db/transaction";
import { buildAdoptionDeps } from "../../../app/_composition/adoption";
import { buildIntakeDeps } from "../../../app/_composition/intake";
import { submitApplication } from "../../adoption/application/submit";
import { submitIntake, viewIntake } from "../../intake/application/use-cases";
import {
  publishPolicy,
  publishedPolicies,
  type PolicyDeps,
} from "../application/policies";
import { PgShelterPolicyReader } from "./pg-shelter-policy";

let db: TestDatabase;
let deps: PolicyDeps;
beforeEach(async () => {
  db = await createTestDatabase("policy_publish_test");
  await seedAcceptanceData(db.admin);
  deps = {
    store: new PgShelterPolicyReader(db.pool),
    run: createTransactionRunner(db.pool),
  };
});
afterEach(async () => {
  await db?.close();
});

it("rejects direct publication by guests, users and staff of other shelters", async () => {
  for (const actor of [null, U1_ACTOR, STAFF_C_ACTOR]) {
    expect(
      (await publishPolicy(deps, actor, S1, "adoption", A, "B")).kind,
    ).toBe(actor ? "not_found" : "unauthenticated");
  }
  expect((await deps.store.currentOf(S1))?.versionId).toBe(A);
});
it("rejects malformed, duplicate and stale versions without changing either topic", async () => {
  const before = await publishedPolicies(deps.store, S1);
  for (const [topic, content] of [
    ["fake", "X"],
    ["adoption", "   "],
    ["intake", "a".repeat(5001)],
    ["intake", "x\u0000"],
    ["adoption", before.adoption!.content],
  ] as const) {
    expect((await publishPolicy(deps, staff, S1, topic, A, content)).kind).toBe(
      "validation",
    );
  }
  expect((await publishPolicy(deps, staff, S1, "adoption", "", "X")).kind).toBe(
    "conflict",
  );
  expect(await publishedPolicies(deps.store, S1)).toEqual(before);
});
it("serializes competing first publications, records the actor and isolates shelters", async () => {
  const results = await Promise.all(
    ["One", "Two"].map((text) =>
      publishPolicy(deps, staff, S1, "intake", "", text),
    ),
  );
  expect(results.map((r) => r.kind).sort()).toEqual(["conflict", "ok"]);
  expect(await deps.store.currentOf(S2, "intake")).toBeNull();
  expect((await deps.store.currentOf(S1))?.versionId).toBe(A);
  const audit = await db.admin.query(
    "SELECT published_by,published_at,version FROM shelter_policy_versions WHERE topic='intake'",
  );
  expect(audit.rows).toEqual([
    { published_by: staff.userId, published_at: expect.any(Date), version: 1 },
  ]);
});
it("rejects an open A form after B and preserves the submitted A text", async () => {
  const adoption = buildAdoptionDeps(db.pool);
  const apply = (actor: typeof U1_ACTOR, policyVersionId: string) =>
    submitApplication(adoption, actor, {
      petId: PET_P,
      raw: { ...VALID_FORM },
      policyVersionId,
    });
  expect((await apply(U1_ACTOR, A)).kind).toBe("ok");
  const b = await publishPolicy(deps, staff, S1, "adoption", A, "  B  ");
  if (b.kind !== "ok") throw Error(b.kind);
  expect(b.policy.versionId).not.toBe(A);
  expect(await deps.store.currentOf(S1)).toMatchObject({
    content: "B",
    version: 2,
  });
  expect(await apply(U2_ACTOR, A)).toMatchObject({
    kind: "conflict",
    reason: "policy_changed",
  });
  expect((await apply(U2_ACTOR, b.policy.versionId)).kind).toBe("ok");
  const rows = await db.admin.query(
    "SELECT policy_version_id,policy_snapshot FROM adoption_applications ORDER BY policy_snapshot",
  );
  expect(rows.rows).toEqual([
    { policy_version_id: b.policy.versionId, policy_snapshot: "B" },
    { policy_version_id: A, policy_snapshot: "Chính sách S1 phiên bản 1" },
  ]);
});
it("keeps the optional intake version at submission and never backfills older requests", async () => {
  const intake = buildIntakeDeps(db.pool);
  const submit = async () => {
    const r = await submitIntake(intake, U1_ACTOR, {
      kind: "Owner Surrender",
      shelterId: S1,
      animalName: "Mướp",
      species: "Cat",
      description: "Mèo tam thể, 2 tuổi, đã tiêm phòng.",
      carerName: "Nguyễn Văn A",
      surrenderReason: "Chuyển nhà ra nước ngoài, không mang theo được.",
    });
    if (r.kind !== "ok") throw Error(JSON.stringify(r));
    return r.intakeId;
  };
  const old = await submit();
  const first = await publishPolicy(deps, staff, S1, "intake", "", "Intake A");
  if (first.kind !== "ok") throw Error(first.kind);
  const id = await submit();
  expect(
    (
      await publishPolicy(
        deps,
        staff,
        S1,
        "intake",
        first.policy.versionId,
        "Intake B",
      )
    ).kind,
  ).toBe("ok");
  expect(await viewIntake(intake, U1_ACTOR, old)).toMatchObject({
    kind: "ok",
    intake: { policy: null },
  });
  expect(await viewIntake(intake, U1_ACTOR, id)).toMatchObject({
    kind: "ok",
    intake: { policy: { version: 1, content: "Intake A" } },
  });
  expect((await viewIntake(intake, STAFF_C_ACTOR, id)).kind).toBe("not_found");
});

it("PAW-96 lists intake policies by shelter and saves only the destination's current version", async () => {
  const intake = buildIntakeDeps(db.pool);
  const first = await publishPolicy(deps, staff, S1, "intake", "", "A intake");
  expect(first.kind).toBe("ok");
  const options = await intake.reader.listShelters();
  expect
    .soft(options)
    .toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: S1, hasIntakePolicy: true }),
        expect.objectContaining({ id: S2, hasIntakePolicy: false }),
      ]),
    );
  const b = await publishPolicy(
    deps,
    STAFF_C_ACTOR,
    S2,
    "intake",
    "",
    "B intake",
  );
  if (b.kind !== "ok") throw Error(b.kind);
  expect
    .soft(await intake.reader.listShelters())
    .toContainEqual(expect.objectContaining({ id: S2, hasIntakePolicy: true }));
  const form = {
    kind: "Owner Surrender",
    shelterId: S2,
    animalName: "Mướp",
    species: "Cat",
    description: "Mèo tam thể, 2 tuổi, đã tiêm phòng.",
    carerName: "Nguyễn Văn A",
    surrenderReason: "Chuyển nhà ra nước ngoài, không mang theo được.",
    policyVersionId: A,
  };
  expect(
    (await submitIntake(intake, U1_ACTOR, { ...form, animalName: "" })).kind,
  ).toBe("validation");
  const old = await submitIntake(intake, U1_ACTOR, form);
  if (old.kind !== "ok") throw Error(old.kind);
  const next = await publishPolicy(
    deps,
    STAFF_C_ACTOR,
    S2,
    "intake",
    b.policy.versionId,
    "B updated",
  );
  if (next.kind !== "ok") throw Error(next.kind);
  const current = await submitIntake(intake, U1_ACTOR, form);
  if (current.kind !== "ok") throw Error(current.kind);
  for (const [request, policy] of [
    [old, b.policy],
    [current, next.policy],
  ] as const) {
    expect(await viewIntake(intake, U1_ACTOR, request.intakeId)).toMatchObject({
      intake: {
        shelterId: S2,
        policy: { version: policy.version, content: policy.content },
      },
    });
  }
  await db.admin.query("UPDATE shelters SET accepts_intake=false WHERE id=$1", [
    S2,
  ]);
  expect(await intake.reader.listShelters()).not.toContainEqual(
    expect.objectContaining({ id: S2 }),
  );
  expect((await submitIntake(intake, U1_ACTOR, form)).kind).toBe("validation");
});
