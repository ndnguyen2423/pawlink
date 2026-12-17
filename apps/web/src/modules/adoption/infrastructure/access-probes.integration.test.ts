import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAdoptionDeps } from "../../../app/_composition/adoption";
import { buildSetAvailabilityDeps } from "../../../app/_composition/pet";
import { createIdentityService } from "../../identity/infrastructure";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import {
  PET_P,
  STAFF_A,
  STAFF_A_ACTOR,
  STAFF_C_ACTOR,
  U1,
  U1_ACTOR,
  U2,
  U2_ACTOR,
  U3,
  U3_ACTOR,
  arrangeApplication,
  petAvailability,
  resetData,
  seedAcceptanceData,
  staffActor,
  statusOf,
  userActor,
} from "../../../test-support/fixtures";
import {
  getPublicPet,
  searchPublicPets,
} from "../../pet/application/use-cases";
import { PgPublicPetReader } from "../../pet/infrastructure/pg-public-pet-reader";
import { setPetAvailability } from "../../pet/application/set-availability";
import {
  concludeAfterVisit,
  createOutcomeContract,
} from "../application/outcomes";
import type { AdoptionDeps } from "../application/ports";
import { getMyApplication, listMyApplications } from "../application/queries";
import {
  approveForVisit,
  closeApplication,
  rejectApplication,
  requestInformation,
  startReview,
} from "../application/review";
import { getApplicationForStaff, listPool } from "../application/staff-queries";
import { supplyInformation } from "../application/supply-information";
import { withdrawApplication } from "../application/withdraw";
import { randomUUID } from "node:crypto";
import { createTransactionRunner } from "../../../shared/db/transaction";

let db: TestDatabase;
let deps: AdoptionDeps;

beforeAll(async () => {
  db = await createTestDatabase("pawlink_probe_test");
  await seedAcceptanceData(db.admin);
  deps = buildAdoptionDeps(db.pool);
});

afterAll(async () => {
  await db?.close();
});

beforeEach(async () => {
  await resetData(db.admin);
});

async function snapshot() {
  return {
    apps: (
      await db.admin.query(
        "SELECT id, status, version FROM adoption_applications ORDER BY id",
      )
    ).rows,
    pet: await petAvailability(db.admin, PET_P),
    events: (
      await db.admin.query("SELECT count(*)::int AS n FROM adoption_events")
    ).rows[0].n as number,
    notifications: (
      await db.admin.query("SELECT count(*)::int AS n FROM notifications")
    ).rows[0].n as number,
    outcomes: (
      await db.admin.query(
        "SELECT count(*)::int AS n FROM adoption_visit_outcomes",
      )
    ).rows[0].n as number,
    conclusions: (
      await db.admin.query(
        "SELECT count(*)::int AS n FROM adoption_conclusions",
      )
    ).rows[0].n as number,
  };
}

type Probe = { name: string; run: (id: string) => Promise<{ kind: string }> };

// Every protected operation that targets one application, as the intruder would call it.
const probesFor = (actor: Parameters<typeof startReview>[1]): Probe[] => [
  { name: "getMyApplication", run: (id) => getMyApplication(deps, actor, id) },
  {
    name: "supplyInformation",
    run: (id) =>
      supplyInformation(
        deps,
        actor,
        id,
        "câu trả lời",
        "00000000-0000-4000-8000-000000000000",
      ),
  },
  {
    name: "withdrawApplication",
    run: (id) => withdrawApplication(deps, actor, id, "lý do"),
  },
  {
    name: "getApplicationForStaff",
    run: (id) => getApplicationForStaff(deps, actor, id),
  },
  { name: "startReview", run: (id) => startReview(deps, actor, id) },
  {
    name: "requestInformation",
    run: (id) => requestInformation(deps, actor, id, "câu hỏi"),
  },
  { name: "approveForVisit", run: (id) => approveForVisit(deps, actor, id) },
  {
    name: "rejectApplication",
    run: (id) => rejectApplication(deps, actor, id, "lý do"),
  },
  {
    name: "closeApplication",
    run: (id) => closeApplication(deps, actor, id, "lý do"),
  },
  {
    name: "concludeAfterVisit",
    run: (id) =>
      concludeAfterVisit(deps, actor, id, {
        visitAppointmentId: randomUUID(),
        result: "Suitable",
      }),
  },
];

describe("NFR-01: who can touch U1's application at all (case 03, 15)", () => {
  const intruders = [
    ["a guest", null, "unauthenticated"],
    ["another user (U2)", U2_ACTOR, "not_found"],
    ["staff of another shelter (S2)", STAFF_C_ACTOR, "not_found"],
    [
      "staff whose membership was revoked",
      staffActor(STAFF_A, []),
      "not_found",
    ],
  ] as const;

  for (const [label, actor, expected] of intruders) {
    it(`gets the same non-revealing answer from every operation when ${label} tries`, async () => {
      const id = await arrangeApplication(db.admin, {
        userId: U1,
        petId: PET_P,
        status: "Under Review",
      });
      const before = await snapshot();
      const answers = await Promise.all(
        probesFor(actor).map(
          async (p) => [p.name, (await p.run(id)).kind] as const,
        ),
      );
      for (const [name, kind] of answers) {
        // A User may reach only their own pages; the staff pages are not_found for them as well.
        expect([name, kind]).toEqual([name, expected]);
      }
      expect(await snapshot()).toEqual(before);
    });
  }

  it("answers a missing id, a malformed id, and a foreign id with the identical result", async () => {
    const foreign = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Under Review",
    });
    for (const probe of probesFor(U2_ACTOR)) {
      const results = await Promise.all(
        [
          foreign,
          "d0000000-0000-4000-8000-0000000000ff",
          "abc",
          "' OR 1=1 --",
        ].map((id) => probe.run(id)),
      );
      expect(new Set(results.map((r) => JSON.stringify(r))).size).toBe(1);
    }
  });

  it("lets the owner reach only their own application, not a neighbour's", async () => {
    const mine = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Submitted",
    });
    const theirs = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_P,
      status: "Submitted",
    });
    expect((await getMyApplication(deps, U1_ACTOR, mine)).kind).toBe("ok");
    expect(await getMyApplication(deps, U1_ACTOR, theirs)).toEqual({
      kind: "not_found",
    });
    expect(await withdrawApplication(deps, U1_ACTOR, theirs)).toEqual({
      kind: "not_found",
    });
    expect(await statusOf(db.admin, theirs)).toBe("Submitted");
  });

  it("never builds the actor from the request: a forged or missing token resolves to nobody", async () => {
    // Role and shelter come only from the session row and the memberships in
    // the database (identity `resolveActor`); use cases receive that actor.
    const identity = createIdentityService(db.pool);
    expect(
      await identity.resolveActor("forged-token-from-the-client"),
    ).toBeNull();
    expect(await identity.resolveActor("")).toBeNull();
    expect(await identity.resolveActor(undefined)).toBeNull();
  });

  it("does not let a User or a guest list a pool or shelter pets", async () => {
    await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Submitted",
    });
    expect(await listPool(deps, U1_ACTOR, {})).toEqual({ kind: "not_found" });
    expect((await listPool(deps, null, {})).kind).toBe("unauthenticated");
    expect(await listPool(deps, staffActor(STAFF_A, []), {})).toEqual({
      kind: "not_found",
    });
    const set = buildSetAvailabilityDeps(db.pool);
    expect(await setPetAvailability(set, U1_ACTOR, PET_P, "Not Ready")).toEqual(
      { kind: "not_found" },
    );
    expect(
      await setPetAvailability(set, STAFF_C_ACTOR, PET_P, "Not Ready"),
    ).toEqual({ kind: "not_found" });
    expect((await setPetAvailability(set, null, PET_P, "Not Ready")).kind).toBe(
      "unauthenticated",
    );
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
  });

  it("does not let intruders call the appointment-facing contract either", async () => {
    const id = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Approved for Visit",
    });
    await db.admin.query(
      "UPDATE pets SET availability = 'On Hold' WHERE id = $1",
      [PET_P],
    );
    const contract = createOutcomeContract(deps);
    const run = createTransactionRunner(db.pool);
    for (const actor of [U2_ACTOR, STAFF_C_ACTOR, U1_ACTOR]) {
      expect(
        await run((tx) =>
          contract.applyVisitOutcome(tx, {
            actor,
            applicationId: id,
            appointmentId: randomUUID(),
            outcome: "Suitable",
          }),
        ),
      ).toEqual({ kind: "not_found" });
      expect(
        await run((tx) =>
          contract.completeHandover(tx, {
            actor,
            applicationId: id,
            appointmentId: randomUUID(),
          }),
        ),
      ).toEqual({ kind: "not_found" });
    }
    expect(
      await run((tx) => contract.getRequestForAppointment(tx, U2_ACTOR, id)),
    ).toBeNull();
    expect(
      await run((tx) =>
        contract.getRequestForAppointment(tx, STAFF_C_ACTOR, id),
      ),
    ).toBeNull();
    expect(await statusOf(db.admin, id)).toBe("Approved for Visit");
  });
});

describe("notification links after staff access is revoked (case 15)", () => {
  it("shows no shelter notifications, and the target page answers not found, once the membership is gone", async () => {
    const id = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Submitted",
    });
    const { submitApplication } = await import("../application/submit");
    await db.admin.query(
      "UPDATE adoption_applications SET status = 'Withdrawn' WHERE id = $1",
      [id],
    );
    await submitApplication(deps, U2_ACTOR, {
      petId: PET_P,
      policyVersionId: "31111111-1111-4111-8111-111111111111",
      raw: {
        contactName: "A",
        contactPhone: "0912345678",
        contactAddress: "Địa chỉ 123",
        housingType: "House",
        housingNotes: "",
        experience: "x",
        carePlan: "y",
        acknowledged: "yes",
      },
    });
    const identity = createIdentityService(db.pool);
    const before = await identity.listNotifications(STAFF_A_ACTOR);
    expect(before.length).toBeGreaterThan(0);
    const link = before[0]!;
    expect(
      (await getApplicationForStaff(deps, STAFF_A_ACTOR, link.targetId)).kind,
    ).toBe("ok");

    const revoked = staffActor(STAFF_A, []);
    expect(await identity.listNotifications(revoked)).toEqual([]);
    expect(await getApplicationForStaff(deps, revoked, link.targetId)).toEqual({
      kind: "not_found",
    });
  });
});

describe("privacy between applicants (case 03, 15)", () => {
  it("never shows a waitlisted applicant anyone else's identity or content, in pages, lists or notifications", async () => {
    const holder = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Under Review",
    });
    await db.admin.query(
      "UPDATE adoption_applications SET contact_name = 'TênBímật Một', contact_phone = '0900000001', contact_address = 'Địa chỉ bí mật 1' WHERE id = $1",
      [holder],
    );
    const waiting = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_P,
      status: "Under Review",
    });
    await db.admin.query(
      "UPDATE adoption_applications SET contact_name = 'TênBímật Hai' WHERE id = $1",
      [waiting],
    );
    await approveForVisit(deps, STAFF_A_ACTOR, holder);

    const identity = createIdentityService(db.pool);
    const seen = JSON.stringify({
      list: await listMyApplications(deps, U2_ACTOR),
      detail: await getMyApplication(deps, U2_ACTOR, waiting),
      notifications: await identity.listNotifications(U2_ACTOR),
    });
    for (const secret of [
      "TênBímật Một",
      "0900000001",
      "Địa chỉ bí mật 1",
      "u1@example.test",
      U1,
      holder,
    ]) {
      expect(seen).not.toContain(secret);
    }
    expect(seen).toContain("TênBímật Hai");
    // And the third user, with no application at all, learns nothing about the pool.
    const outsider = JSON.stringify({
      list: await listMyApplications(deps, U3_ACTOR),
      notifications: await identity.listNotifications(U3_ACTOR),
    });
    expect(outsider).not.toContain("TênBímật");
    expect(outsider).toContain('"items":[]');
  });
});

describe("Pet Discovery regression (spec case 05, 12)", () => {
  const reader = () => new PgPublicPetReader(db.pool);
  const listed = async () => {
    const r = await searchPublicPets(reader(), { q: "Mochi" });
    return r.kind === "ok" ? r.items.length : -1;
  };

  it("hides the pet from the catalogue, the detail, and the API gate while On Hold and after adoption, and shows it again after a release", async () => {
    const holder = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Under Review",
    });
    expect(await listed()).toBe(1);
    expect((await getPublicPet(reader(), PET_P)).kind).toBe("found");

    await approveForVisit(deps, STAFF_A_ACTOR, holder);
    expect(await listed()).toBe(0);
    expect(await getPublicPet(reader(), PET_P)).toEqual({ kind: "not_found" });

    await rejectApplication(deps, STAFF_A_ACTOR, holder, "lý do");
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
    expect(await listed()).toBe(1);

    const next = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_P,
      status: "Under Review",
    });
    await approveForVisit(deps, STAFF_A_ACTOR, next);
    await db.admin.query(
      "UPDATE adoption_applications SET status = 'Approved for Handover' WHERE id = $1",
      [next],
    );
    const contract = createOutcomeContract(deps);
    await createTransactionRunner(db.pool)((tx) =>
      contract.completeHandover(tx, {
        actor: STAFF_A_ACTOR,
        applicationId: next,
        appointmentId: randomUUID(),
      }),
    );
    expect(await petAvailability(db.admin, PET_P)).toBe("Adopted");
    expect(await listed()).toBe(0);
    expect(await getPublicPet(reader(), PET_P)).toEqual({ kind: "not_found" });
  });

  it("applies the same gate to applications: a pet that left the catalogue takes no new application", async () => {
    const holder = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Under Review",
    });
    await approveForVisit(deps, STAFF_A_ACTOR, holder);
    const { submitApplication } = await import("../application/submit");
    const late = await submitApplication(deps, userActor(U3), {
      petId: PET_P,
      policyVersionId: "31111111-1111-4111-8111-111111111111",
      raw: {
        contactName: "A",
        contactPhone: "0912345678",
        contactAddress: "Địa chỉ 123",
        housingType: "House",
        housingNotes: "",
        experience: "x",
        carePlan: "y",
        acknowledged: "yes",
      },
    });
    expect(late).toEqual({ kind: "conflict", reason: "pet_unavailable" });
  });
});
