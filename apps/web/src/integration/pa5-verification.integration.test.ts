import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAdoptionDeps } from "../app/_composition/adoption";
import { buildAppointmentDeps } from "../app/_composition/appointment";
import { concludeAfterVisit } from "../modules/adoption/application/outcomes";
import {
  approveForVisit,
  startReview,
} from "../modules/adoption/application/review";
import { submitApplication } from "../modules/adoption/application/submit";
import {
  confirmAdoptionHandover,
  recordNoShow,
  recordVisitOutcome,
} from "../modules/appointment/application/outcomes";
import {
  cancelAppointment,
  confirmAppointment,
  declineAppointment,
  proposeAppointment,
  proposeNewTime,
} from "../modules/appointment/application/scheduling";
import {
  PET_P,
  PET_Q,
  POLICY_S1_V1,
  S1,
  STAFF_A_ACTOR,
  STAFF_B_ACTOR,
  U1_ACTOR,
  U2_ACTOR,
  VALID_FORM,
  appointmentStatus,
  arrangeAppointment,
  petAvailability,
  resetData,
  rounds,
  seedAcceptanceData,
  statusOf,
} from "../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../test-support/test-database";
import type { AdoptionDeps } from "../modules/adoption/application/ports";
import type { AppointmentDeps } from "../modules/appointment/application/ports";
import type { Actor } from "../modules/identity/application/contracts";

// PAW-62: one independent run of hold, policy, appointment choice and handover
// through the real composition roots on one database.
/** The repeated-round tests run 50 rounds under SOAK_ROUNDS; the 5 s default is too short for them. */
const ROUNDS_TIMEOUT = 60_000;

let db: TestDatabase;
let adoption: AdoptionDeps;
let appt: AppointmentDeps;
const NOW = new Date("2030-01-01T00:00:00Z");
const at = (time: string, date = "2030-02-01") => ({
  date,
  time,
  location: "Cổng trạm",
});

beforeAll(async () => {
  db = await createTestDatabase("pawlink_pa5_verification_test");
  await seedAcceptanceData(db.admin);
  adoption = buildAdoptionDeps(db.pool);
  appt = { ...buildAppointmentDeps(db.pool), clock: { now: () => NOW } };
});
afterAll(async () => {
  await db?.close();
});
beforeEach(async () => {
  await resetData(db.admin);
});

const q = async (sql: string, p: unknown[] = []) =>
  (await db.admin.query(sql, p)).rows;
const count = async (sql: string, p: unknown[] = []) =>
  Number((await q(sql, p))[0].n);
const ok = async <T extends { kind: string }>(
  r: Promise<T> | T,
): Promise<T> => {
  const v = await r;
  expect(v.kind).toBe("ok");
  return v;
};
const apply = async (actor: Actor, petId = PET_P) => {
  const r = await submitApplication(adoption, actor, {
    petId,
    policyVersionId: POLICY_S1_V1,
    raw: { ...VALID_FORM },
  });
  if (r.kind !== "ok") throw new Error(`apply failed: ${JSON.stringify(r)}`);
  return r.applicationId;
};
const holderOfPet = async (petId = PET_P) => {
  const id = await apply(U1_ACTOR, petId);
  await ok(startReview(adoption, STAFF_A_ACTOR, id));
  await ok(approveForVisit(adoption, STAFF_A_ACTOR, id));
  return id;
};
const propose = (
  requestId: string,
  type: "Adoption Visit" | "Adoption Handover",
  time: string,
  actor: Actor = STAFF_A_ACTOR,
) =>
  proposeAppointment(appt, actor, {
    kind: "adoption",
    requestId,
    type,
    ...at(time),
  });
const apptsOf = async (requestId: string, type: string) =>
  (
    await q(
      "SELECT id, status FROM appointments WHERE adoption_application_id = $1 AND type = $2 ORDER BY starts_at, id",
      [requestId, type],
    )
  ).map((r) => ({ id: r.id as string, status: r.status as string }));

describe("hold and waitlist (2.1)", () => {
  it("two Users apply for one pet: exactly one is selected, the other waits", async () => {
    const a1 = await apply(U1_ACTOR);
    const a2 = await apply(U2_ACTOR);
    await ok(startReview(adoption, STAFF_A_ACTOR, a1));
    await ok(startReview(adoption, STAFF_A_ACTOR, a2));
    await ok(approveForVisit(adoption, STAFF_A_ACTOR, a1));
    expect(await statusOf(db.admin, a1)).toBe("Approved for Visit");
    expect(await statusOf(db.admin, a2)).toBe("Waitlisted");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
  });

  it(
    "two Staff approving different applicants at once leave one holder (repeated rounds)",
    async () => {
      for (let i = 0; i < rounds(15); i++) {
        await resetData(db.admin);
        const a1 = await apply(U1_ACTOR);
        const a2 = await apply(U2_ACTOR);
        await ok(startReview(adoption, STAFF_A_ACTOR, a1));
        await ok(startReview(adoption, STAFF_A_ACTOR, a2));
        const [r1, r2] = await Promise.all([
          approveForVisit(adoption, STAFF_A_ACTOR, a1),
          approveForVisit(adoption, STAFF_B_ACTOR, a2),
        ]);
        expect([r1.kind, r2.kind].filter((k) => k === "ok")).toHaveLength(1);
        const s = [await statusOf(db.admin, a1), await statusOf(db.admin, a2)];
        expect(s.filter((x) => x === "Approved for Visit")).toHaveLength(1);
        expect(s.filter((x) => x === "Waitlisted")).toHaveLength(1);
        expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
      }
    },
    ROUNDS_TIMEOUT,
  );
});

describe("policy changes while a form is open (2.2)", () => {
  it("is refused as changed; earlier snapshot stays; a fresh submission is accepted", async () => {
    const saved = await apply(U1_ACTOR); // saved under version 1
    await db.admin.query(
      "INSERT INTO shelter_policy_versions (shelter_id, topic, version, content) VALUES ($1, 'adoption', 2, 'Chính sách mới v2')",
      [S1],
    );
    const v2 = (
      await q(
        "SELECT id FROM shelter_policy_versions WHERE shelter_id = $1 AND topic = 'adoption' AND version = 2",
        [S1],
      )
    )[0].id as string;

    // U2's form was opened on version 1.
    const stale = await submitApplication(adoption, U2_ACTOR, {
      petId: PET_P,
      policyVersionId: POLICY_S1_V1,
      raw: { ...VALID_FORM },
    });
    expect(stale).toEqual({ kind: "conflict", reason: "policy_changed" });
    expect(await count("SELECT count(*) n FROM adoption_applications")).toBe(1);

    // The saved application keeps the text its owner acknowledged.
    expect(
      (
        await q(
          "SELECT policy_snapshot FROM adoption_applications WHERE id = $1",
          [saved],
        )
      )[0].policy_snapshot,
    ).toBe("Chính sách S1 phiên bản 1");

    // Reloading the form reads the new version; the fresh submission works.
    const fresh = await submitApplication(adoption, U2_ACTOR, {
      petId: PET_P,
      policyVersionId: v2,
      raw: { ...VALID_FORM },
    });
    expect(fresh.kind).toBe("ok");
    expect(
      (
        await q(
          "SELECT policy_snapshot FROM adoption_applications WHERE user_id = $1",
          [U2_ACTOR.userId],
        )
      )[0].policy_snapshot,
    ).toBe("Chính sách mới v2");
  });
});

describe("choosing one of several times (2.3)", () => {
  it("cancels the other times of the same request and type only; one notice per party", async () => {
    const app = await holderOfPet(PET_P);
    // A second, unrelated request with its own pending visit.
    const other = await apply(U2_ACTOR, PET_Q);
    await ok(startReview(adoption, STAFF_A_ACTOR, other));
    await ok(approveForVisit(adoption, STAFF_A_ACTOR, other));
    await ok(propose(other, "Adoption Visit", "09:00"));
    const otherBefore = await apptsOf(other, "Adoption Visit");

    for (const t of ["10:00", "11:00", "14:00"])
      await ok(propose(app, "Adoption Visit", t));
    const times = await apptsOf(app, "Adoption Visit");
    expect(times).toHaveLength(3);
    const chosen = times[1]!;

    const noticeIdsBefore = (await q("SELECT id FROM notifications")).map(
      (r) => r.id as string,
    );
    await ok(confirmAppointment(appt, U1_ACTOR, chosen.id));

    const after = await apptsOf(app, "Adoption Visit");
    expect(after.map((a) => a.status)).toEqual([
      "Cancelled",
      "Confirmed",
      "Cancelled",
    ]);
    expect(await apptsOf(other, "Adoption Visit")).toEqual(otherBefore);
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    // One summary to the owner of this request and one to the shelter of this
    // request, not one per cancelled time and not to anyone else.
    const added = await q(
      "SELECT recipient_user_id, recipient_shelter_id, target_id FROM notifications WHERE id <> ALL($1::uuid[])",
      [noticeIdsBefore],
    );
    expect(added).toHaveLength(2);
    expect(added.every((n) => n.target_id === app)).toBe(true);
    expect(
      added.filter((n) => n.recipient_user_id === U1_ACTOR.userId),
    ).toHaveLength(1);
    expect(added.filter((n) => n.recipient_shelter_id === S1)).toHaveLength(1);
  });
});

describe("a stale visit after approval for handover (2.4)", () => {
  it("cannot be confirmed or countered; cancel and decline still work", async () => {
    const app = await holderOfPet(PET_P);
    await ok(propose(app, "Adoption Visit", "10:00"));
    const visit = (await apptsOf(app, "Adoption Visit"))[0]!.id;
    await ok(confirmAppointment(appt, U1_ACTOR, visit));
    await ok(
      recordVisitOutcome(appt, STAFF_A_ACTOR, visit, { outcome: "Suitable" }),
    );
    expect(await statusOf(db.admin, app)).toBe("Approved for Handover");

    // Legacy data: a visit time is still pending after approval for handover.
    const stale = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
      proposedByRole: "Staff",
    });
    expect(await confirmAppointment(appt, U1_ACTOR, stale)).toMatchObject({
      kind: "conflict",
    });
    // The state the screen showed is the pending visit, so the refusal is the
    // request stage and not a changed appointment.
    expect(
      await proposeNewTime(
        appt,
        U1_ACTOR,
        stale,
        at("15:00"),
        "counter",
        "Pending Confirmation",
      ),
    ).toMatchObject({ kind: "conflict", reason: "request_not_active" });
    expect(await appointmentStatus(db.admin, stale)).toBe(
      "Pending Confirmation",
    );

    expect((await declineAppointment(appt, U1_ACTOR, stale)).kind).toBe("ok");
    expect(await appointmentStatus(db.admin, stale)).toBe("Declined");

    const stale2 = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
      proposedByRole: "Staff",
    });
    expect((await cancelAppointment(appt, STAFF_A_ACTOR, stale2)).kind).toBe(
      "ok",
    );
    expect(await appointmentStatus(db.admin, stale2)).toBe("Cancelled");
    expect(await statusOf(db.admin, app)).toBe("Approved for Handover");
  });
});

describe("reschedule, cancel and no-show keep the request (2.5)", () => {
  it("only the appointment changes", async () => {
    const app = await holderOfPet(PET_P);
    await ok(propose(app, "Adoption Visit", "10:00"));
    const first = (await apptsOf(app, "Adoption Visit"))[0]!.id;
    await ok(confirmAppointment(appt, U1_ACTOR, first));

    await ok(
      proposeNewTime(
        appt,
        U1_ACTOR,
        first,
        at("13:00"),
        "reschedule",
        "Confirmed",
      ),
    );
    expect(await appointmentStatus(db.admin, first)).toBe("Cancelled");
    const replacement = (await apptsOf(app, "Adoption Visit")).find(
      (a) => a.status === "Pending Confirmation",
    )!;
    expect(
      await count(
        "SELECT count(*) n FROM appointments WHERE id = $1 AND replaces_appointment_id = $2",
        [replacement.id, first],
      ),
    ).toBe(1);
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");

    await ok(cancelAppointment(appt, STAFF_A_ACTOR, replacement.id));
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");

    await ok(propose(app, "Adoption Visit", "16:00"));
    const third = (await apptsOf(app, "Adoption Visit")).find(
      (a) => a.status === "Pending Confirmation",
    )!;
    await ok(confirmAppointment(appt, U1_ACTOR, third.id));
    await ok(recordNoShow(appt, STAFF_A_ACTOR, third.id, "User"));
    expect(await appointmentStatus(db.admin, third.id)).toBe("No-show");
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
  });
});

describe("further review (2.6, UC22-A2)", () => {
  it("blocks the handover until a conclusion cites the visit, then the handover works", async () => {
    const app = await holderOfPet(PET_P);
    await ok(propose(app, "Adoption Visit", "10:00"));
    const visit = (await apptsOf(app, "Adoption Visit"))[0]!.id;
    await ok(confirmAppointment(appt, U1_ACTOR, visit));
    await ok(
      recordVisitOutcome(appt, STAFF_A_ACTOR, visit, {
        outcome: "FurtherReview",
      }),
    );
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    expect(await propose(app, "Adoption Handover", "10:00")).toMatchObject({
      kind: "conflict",
      reason: "further_review_unresolved",
    });

    expect(
      await concludeAfterVisit(adoption, STAFF_A_ACTOR, app, {
        visitAppointmentId: visit,
        result: "Suitable",
      }),
    ).toEqual({ kind: "ok", repeated: false });
    expect(await statusOf(db.admin, app)).toBe("Approved for Handover");
    expect(
      await count(
        "SELECT count(*) n FROM adoption_conclusions WHERE application_id = $1 AND visit_appointment_id = $2",
        [app, visit],
      ),
    ).toBe(1);
    // The recorded outcome of the visit is kept.
    expect(
      (
        await q(
          "SELECT outcome FROM adoption_visit_outcomes WHERE application_id = $1",
          [app],
        )
      )[0].outcome,
    ).toBe("FurtherReview");

    await ok(propose(app, "Adoption Handover", "10:00"));
    expect((await apptsOf(app, "Adoption Handover")).length).toBe(1);
  });
});

describe("the real handover (2.7)", () => {
  async function toHandover() {
    const app = await holderOfPet(PET_P);
    await ok(propose(app, "Adoption Visit", "10:00"));
    const visit = (await apptsOf(app, "Adoption Visit"))[0]!.id;
    await ok(confirmAppointment(appt, U1_ACTOR, visit));
    await ok(
      recordVisitOutcome(appt, STAFF_A_ACTOR, visit, { outcome: "Suitable" }),
    );
    await ok(propose(app, "Adoption Handover", "10:00"));
    const handover = (await apptsOf(app, "Adoption Handover"))[0]!.id;
    await ok(confirmAppointment(appt, U1_ACTOR, handover));
    return { app, handover };
  }

  it("is Completed and Adopted only after Staff confirms; a Confirmed time alone is not enough", async () => {
    const { app, handover } = await toHandover();
    expect(await statusOf(db.admin, app)).toBe("Approved for Handover");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");

    await ok(confirmAdoptionHandover(appt, STAFF_A_ACTOR, handover));
    expect(await statusOf(db.admin, app)).toBe("Completed");
    expect(await petAvailability(db.admin, PET_P)).toBe("Adopted");
    expect(await appointmentStatus(db.admin, handover)).toBe("Completed");
  });

  it(
    "the User cannot confirm it, and a repeat or a concurrent confirmation has one effect (repeated rounds)",
    async () => {
      for (let i = 0; i < rounds(12); i++) {
        await resetData(db.admin);
        const { app, handover } = await toHandover();
        expect(
          (await confirmAdoptionHandover(appt, U1_ACTOR, handover)).kind,
        ).not.toBe("ok");
        expect(await statusOf(db.admin, app)).toBe("Approved for Handover");

        const results = await Promise.all([
          confirmAdoptionHandover(appt, STAFF_A_ACTOR, handover),
          confirmAdoptionHandover(appt, STAFF_B_ACTOR, handover),
        ]);
        expect(results.every((r) => r.kind === "ok")).toBe(true);
        expect(await statusOf(db.admin, app)).toBe("Completed");
        expect(await petAvailability(db.admin, PET_P)).toBe("Adopted");
        expect(
          await count(
            "SELECT count(*) n FROM notifications WHERE type = 'application_completed'",
          ),
        ).toBe(1);
      }
    },
    ROUNDS_TIMEOUT,
  );
});
