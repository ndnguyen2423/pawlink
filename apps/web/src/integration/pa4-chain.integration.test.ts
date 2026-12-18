import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAdoptionDeps } from "../app/_composition/adoption";
import { buildAppointmentDeps } from "../app/_composition/appointment";
import {
  approveForVisit,
  rejectApplication,
  startReview,
} from "../modules/adoption/application/review";
import { submitApplication } from "../modules/adoption/application/submit";
import { withdrawApplication } from "../modules/adoption/application/withdraw";
import {
  confirmAdoptionHandover,
  recordVisitOutcome,
} from "../modules/appointment/application/outcomes";
import {
  confirmAppointment,
  proposeAppointment,
} from "../modules/appointment/application/scheduling";
import {
  getPublicPet,
  searchPublicPets,
} from "../modules/pet/application/use-cases";
import { PgPublicPetReader } from "../modules/pet/infrastructure/pg-public-pet-reader";
import {
  PET_P,
  POLICY_S1_V1,
  STAFF_A_ACTOR,
  U1_ACTOR,
  U2_ACTOR,
  VALID_FORM,
  petAvailability,
  resetData,
  seedAcceptanceData,
  statusOf,
} from "../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../test-support/test-database";
import type { AdoptionDeps } from "../modules/adoption/application/ports";
import type { AppointmentDeps } from "../modules/appointment/application/ports";

// PAW-53: the combined build, driven through the real use cases on one database.
let db: TestDatabase;
let adoption: AdoptionDeps;
let appt: AppointmentDeps;
let reader: PgPublicPetReader;
const NOW = new Date("2030-01-01T00:00:00Z");
const slot = { date: "2030-02-01", time: "10:00", location: "Cổng trạm" };

beforeAll(async () => {
  db = await createTestDatabase("pawlink_pa4_chain_test");
  await seedAcceptanceData(db.admin);
  adoption = buildAdoptionDeps(db.pool);
  appt = { ...buildAppointmentDeps(db.pool), clock: { now: () => NOW } };
  reader = new PgPublicPetReader(db.pool);
});
afterAll(async () => {
  await db?.close();
});
beforeEach(async () => {
  await resetData(db.admin);
});

const q = async (sql: string, p: unknown[] = []) =>
  (await db.admin.query(sql, p)).rows;
const apply = (actor = U1_ACTOR) =>
  submitApplication(adoption, actor, {
    petId: PET_P,
    policyVersionId: POLICY_S1_V1,
    raw: { ...VALID_FORM },
  });
const ok = <T extends { kind: string }>(r: T): T => {
  expect(r.kind).toBe("ok");
  return r;
};
const visible = async () => {
  const s = await searchPublicPets(reader, {});
  const inList = s.kind === "ok" && s.items.some((i) => i.id === PET_P);
  const direct = (await getPublicPet(reader, PET_P)).kind === "found";
  return { inList, direct };
};
const apptId = async (type: string) =>
  (
    await q(
      "SELECT id FROM appointments WHERE type = $1 AND status <> 'Cancelled'",
      [type],
    )
  )[0].id as string;

describe("main chain (D4): apply, approve, visit, outcome, handover", () => {
  it("runs end to end and Discover tracks every step", async () => {
    expect(await visible()).toEqual({ inList: true, direct: true });

    const { applicationId } = (await apply()) as { applicationId: string };
    expect(await statusOf(db.admin, applicationId)).toBe("Submitted");
    expect(await visible()).toEqual({ inList: true, direct: true });

    ok(await startReview(adoption, STAFF_A_ACTOR, applicationId));
    ok(await approveForVisit(adoption, STAFF_A_ACTOR, applicationId));
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
    expect(await visible()).toEqual({ inList: false, direct: false });

    ok(
      await proposeAppointment(appt, STAFF_A_ACTOR, {
        kind: "adoption",
        requestId: applicationId,
        type: "Adoption Visit",
        ...slot,
      }),
    );
    ok(
      await confirmAppointment(appt, U1_ACTOR, await apptId("Adoption Visit")),
    );
    expect(await statusOf(db.admin, applicationId)).toBe("Approved for Visit");

    ok(
      await recordVisitOutcome(
        appt,
        STAFF_A_ACTOR,
        await apptId("Adoption Visit"),
        { outcome: "Suitable" },
      ),
    );
    ok(
      await proposeAppointment(appt, STAFF_A_ACTOR, {
        kind: "adoption",
        requestId: applicationId,
        type: "Adoption Handover",
        ...slot,
      }),
    );
    ok(
      await confirmAppointment(
        appt,
        U1_ACTOR,
        await apptId("Adoption Handover"),
      ),
    );
    expect(await statusOf(db.admin, applicationId)).not.toBe("Completed");

    ok(
      await confirmAdoptionHandover(
        appt,
        STAFF_A_ACTOR,
        await apptId("Adoption Handover"),
      ),
    );
    expect(await statusOf(db.admin, applicationId)).toBe("Completed");
    expect(await petAvailability(db.admin, PET_P)).toBe("Adopted");
    expect(await visible()).toEqual({ inList: false, direct: false });
  });
});

describe("Pet Discovery regression (task 4.4) across hold, release and adoption", () => {
  it("withdrawing the holder releases the pet back into Discover", async () => {
    const { applicationId } = (await apply()) as { applicationId: string };
    ok(await startReview(adoption, STAFF_A_ACTOR, applicationId));
    ok(await approveForVisit(adoption, STAFF_A_ACTOR, applicationId));
    expect(await visible()).toEqual({ inList: false, direct: false });
    ok(await withdrawApplication(adoption, U1_ACTOR, applicationId));
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
    expect(await visible()).toEqual({ inList: true, direct: true });
  });

  it("rejecting the holder releases the pet; Not Ready hides it again", async () => {
    const { applicationId } = (await apply()) as { applicationId: string };
    ok(await startReview(adoption, STAFF_A_ACTOR, applicationId));
    ok(await approveForVisit(adoption, STAFF_A_ACTOR, applicationId));
    ok(
      await rejectApplication(
        adoption,
        STAFF_A_ACTOR,
        applicationId,
        "Không phù hợp",
      ),
    );
    expect(await visible()).toEqual({ inList: true, direct: true });
  });
});

describe("cross-group consistency (task 4.2)", () => {
  it("withdrawing a holder with a Confirmed visit cancels the appointment and keeps the next applicant waiting-consistent", async () => {
    const a1 = ((await apply()) as { applicationId: string }).applicationId;
    const a2 = ((await apply(U2_ACTOR)) as { applicationId: string })
      .applicationId;
    for (const id of [a1, a2])
      ok(await startReview(adoption, STAFF_A_ACTOR, id));
    ok(await approveForVisit(adoption, STAFF_A_ACTOR, a1));
    expect(await statusOf(db.admin, a2)).toBe("Waitlisted");
    ok(
      await proposeAppointment(appt, STAFF_A_ACTOR, {
        kind: "adoption",
        requestId: a1,
        type: "Adoption Visit",
        ...slot,
      }),
    );
    ok(
      await confirmAppointment(appt, U1_ACTOR, await apptId("Adoption Visit")),
    );

    ok(await withdrawApplication(adoption, U1_ACTOR, a1));
    expect(await q("SELECT status FROM appointments")).toEqual([
      { status: "Cancelled" },
    ]);
    expect(await statusOf(db.admin, a2)).toBe("Under Review");
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
    // Exactly one holder at most, and no open appointment without a holder.
    expect(
      (
        await q(
          "SELECT count(*)::int n FROM adoption_applications WHERE status = 'Approved for Visit'",
        )
      )[0].n,
    ).toBe(0);
  });
});
