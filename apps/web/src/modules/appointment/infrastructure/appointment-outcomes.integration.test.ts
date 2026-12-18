import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAppointmentDeps } from "../../../app/_composition/appointment";
import {
  appointmentStatus,
  arrangeApplication,
  arrangeAppointment,
  PET_P,
  petAvailability,
  resetData,
  seedAcceptanceData,
  STAFF_A_ACTOR,
  STAFF_B_ACTOR,
  STAFF_C_ACTOR,
  statusOf,
  U1,
  U1_ACTOR,
  U2,
  U2_ACTOR,
  U3,
  rounds,
} from "../../../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import type { AppointmentDeps } from "../application/ports";
import {
  confirmAdoptionHandover,
  recordNoShow,
  recordVisitOutcome,
} from "../application/outcomes";
import { proposeAppointment } from "../application/scheduling";

let db: TestDatabase;
let deps: AppointmentDeps;
// "Now" is long after every appointment time used below: passing time must still change nothing.
const NOW = new Date("2031-01-01T00:00:00Z");

beforeAll(async () => {
  db = await createTestDatabase("pawlink_appointment_outcomes_test");
  await seedAcceptanceData(db.admin);
  deps = { ...buildAppointmentDeps(db.pool), clock: { now: () => NOW } };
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

/** A holder (pet On Hold) with a Confirmed visit. */
async function confirmedVisit(userId = U1) {
  const app = await arrangeApplication(db.admin, {
    userId,
    petId: PET_P,
    status: "Approved for Visit",
  });
  await db.admin.query(
    "UPDATE pets SET availability = 'On Hold' WHERE id = $1",
    [PET_P],
  );
  const visit = await arrangeAppointment(db.admin, {
    adoptionApplicationId: app,
    ownerUserId: userId,
    type: "Adoption Visit",
    status: "Confirmed",
  });
  return { app, visit };
}

describe("completion is never automatic (case 12)", () => {
  it("a passed time leaves the appointment Confirmed and the request unchanged", async () => {
    const { app, visit } = await confirmedVisit();
    // The clock says 2031 and the visit was 2030: nothing runs, nothing changes.
    expect(deps.clock.now().getFullYear()).toBe(2031);
    expect(await appointmentStatus(db.admin, visit)).toBe("Confirmed");
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    expect(await count("SELECT count(*) n FROM adoption_visit_outcomes")).toBe(
      0,
    );
  });

  it("the owning User, another shelter's Staff and a guest cannot record anything", async () => {
    const { visit } = await confirmedVisit();
    for (const actor of [U1_ACTOR, STAFF_C_ACTOR, U2_ACTOR]) {
      expect(
        await recordVisitOutcome(deps, actor, visit, { outcome: "Suitable" }),
      ).toEqual({ kind: "not_found" });
      expect(await recordNoShow(deps, actor, visit)).toEqual({
        kind: "not_found",
      });
    }
    expect(
      await recordVisitOutcome(deps, null, visit, { outcome: "Suitable" }),
    ).toEqual({ kind: "unauthenticated" });
    expect(await appointmentStatus(db.admin, visit)).toBe("Confirmed");
  });
});

describe("visit outcomes (case 11, appointment side)", () => {
  it("Suitable: visit Completed, application Approved for Handover, pet still On Hold, user notified", async () => {
    const { app, visit } = await confirmedVisit();
    const r = await recordVisitOutcome(deps, STAFF_A_ACTOR, visit, {
      outcome: "Suitable",
    });
    expect(r).toEqual({ kind: "ok", repeated: false });
    expect(await appointmentStatus(db.admin, visit)).toBe("Completed");
    expect(await statusOf(db.admin, app)).toBe("Approved for Handover");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE type = 'application_handover_approved'",
      ),
    ).toBe(1);
  });

  it("Not suitable needs a reason, then the visit is Completed (not Cancelled) and the application Rejected", async () => {
    const { app, visit } = await confirmedVisit();
    const noReason = await recordVisitOutcome(deps, STAFF_A_ACTOR, visit, {
      outcome: "NotSuitable",
    });
    expect(noReason.kind).toBe("validation");
    expect(await appointmentStatus(db.admin, visit)).toBe("Confirmed");
    const pending = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
    });
    const r = await recordVisitOutcome(deps, STAFF_A_ACTOR, visit, {
      outcome: "NotSuitable",
      reason: "Không phù hợp",
    });
    expect(r.kind).toBe("ok");
    expect(await appointmentStatus(db.admin, visit)).toBe("Completed");
    expect(await appointmentStatus(db.admin, pending)).toBe("Cancelled");
    expect(await statusOf(db.admin, app)).toBe("Rejected");
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
  });

  it("Further review needed keeps application and hold and blocks handover scheduling", async () => {
    const { app, visit } = await confirmedVisit();
    await recordVisitOutcome(deps, STAFF_A_ACTOR, visit, {
      outcome: "FurtherReview",
    });
    expect(await appointmentStatus(db.admin, visit)).toBe("Completed");
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
    const r = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "adoption",
      requestId: app,
      type: "Adoption Handover",
      date: "2031-06-01",
      time: "10:00",
      location: "Trạm",
    });
    expect(r).toMatchObject({
      kind: "conflict",
      reason: "further_review_unresolved",
    });
  });

  it("refuses a Pending, Cancelled or wrong-type appointment, and one of a non-holder", async () => {
    const { app } = await confirmedVisit();
    for (const status of [
      "Pending Confirmation",
      "Cancelled",
      "Declined",
      "No-show",
    ]) {
      const id = await arrangeAppointment(db.admin, {
        adoptionApplicationId: app,
        type: "Adoption Visit",
        status,
      });
      expect(
        (
          await recordVisitOutcome(deps, STAFF_A_ACTOR, id, {
            outcome: "Suitable",
          })
        ).kind,
      ).toBe("conflict");
      expect(await appointmentStatus(db.admin, id)).toBe(status);
    }
    const handover = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Handover",
      status: "Confirmed",
    });
    expect(
      await recordVisitOutcome(deps, STAFF_A_ACTOR, handover, {
        outcome: "Suitable",
      }),
    ).toMatchObject({ kind: "conflict", reason: "wrong_type" });
    // A waitlisted applicant's confirmed visit cannot record an outcome.
    const waiting = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_P,
      status: "Waitlisted",
    });
    const wv = await arrangeAppointment(db.admin, {
      adoptionApplicationId: waiting,
      ownerUserId: U2,
      type: "Adoption Visit",
      status: "Confirmed",
    });
    const r = await recordVisitOutcome(deps, STAFF_A_ACTOR, wv, {
      outcome: "Suitable",
    });
    expect(r).toMatchObject({ kind: "conflict", reason: "not_visit_holder" });
    expect(await appointmentStatus(db.admin, wv)).toBe("Confirmed"); // rolled back with adoption's refusal
  });

  it("a repeated recording returns the saved result with no second event or notification", async () => {
    const { visit } = await confirmedVisit();
    await recordVisitOutcome(deps, STAFF_A_ACTOR, visit, {
      outcome: "Suitable",
    });
    const events = await count("SELECT count(*) n FROM appointment_events");
    const notes = await count("SELECT count(*) n FROM notifications");
    const again = await recordVisitOutcome(deps, STAFF_B_ACTOR, visit, {
      outcome: "Suitable",
    });
    expect(again).toEqual({ kind: "ok", repeated: true });
    expect(await count("SELECT count(*) n FROM appointment_events")).toBe(
      events,
    );
    expect(await count("SELECT count(*) n FROM notifications")).toBe(notes);
    const different = await recordVisitOutcome(deps, STAFF_A_ACTOR, visit, {
      outcome: "NotSuitable",
      reason: "x",
    });
    expect(different).toMatchObject({
      kind: "conflict",
      reason: "outcome_already_recorded",
    });
  });

  it("two Staff recording different outcomes at once: exactly one takes effect (repeated rounds)", async () => {
    for (let i = 0; i < rounds(12); i++) {
      await resetData(db.admin);
      const { app, visit } = await confirmedVisit();
      const [a, b] = await Promise.all([
        recordVisitOutcome(deps, STAFF_A_ACTOR, visit, { outcome: "Suitable" }),
        recordVisitOutcome(deps, STAFF_B_ACTOR, visit, {
          outcome: "NotSuitable",
          reason: "r",
        }),
      ]);
      expect([a.kind, b.kind].filter((k) => k === "ok")).toHaveLength(1);
      expect(
        await count("SELECT count(*) n FROM adoption_visit_outcomes"),
      ).toBe(1);
      expect(["Approved for Handover", "Rejected"]).toContain(
        await statusOf(db.admin, app),
      );
    }
  });
});

describe("no-show (case 10)", () => {
  it("records No-show with the absent party; the request is unchanged and a new visit can be proposed", async () => {
    const { app, visit } = await confirmedVisit();
    const r = await recordNoShow(deps, STAFF_A_ACTOR, visit, "User");
    expect(r).toEqual({ kind: "ok", repeated: false });
    expect(
      (
        await q("SELECT status, absent_party FROM appointments WHERE id = $1", [
          visit,
        ])
      )[0],
    ).toEqual({ status: "No-show", absent_party: "User" });
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
    const next = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "adoption",
      requestId: app,
      type: "Adoption Visit",
      date: "2031-06-01",
      time: "10:00",
      location: "Trạm",
    });
    expect(next.kind).toBe("ok");
  });

  it("refuses a Pending appointment and an unknown absent party is stored as unknown", async () => {
    const { app, visit } = await confirmedVisit();
    const pending = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
    });
    expect((await recordNoShow(deps, STAFF_A_ACTOR, pending)).kind).toBe(
      "conflict",
    );
    await recordNoShow(deps, STAFF_A_ACTOR, visit, "bogus");
    expect(
      (
        await q("SELECT absent_party FROM appointments WHERE id = $1", [visit])
      )[0].absent_party,
    ).toBeNull();
  });
});

describe("adoption handover (case 11/12)", () => {
  async function confirmedHandover() {
    const app = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Approved for Handover",
    });
    await db.admin.query(
      "UPDATE pets SET availability = 'On Hold' WHERE id = $1",
      [PET_P],
    );
    await db.admin.query(
      "INSERT INTO adoption_visit_outcomes (application_id, appointment_id, outcome, decided_by) VALUES ($1, gen_random_uuid(), 'Suitable', $2)",
      [app, STAFF_A_ACTOR.userId],
    );
    const handover = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Handover",
      status: "Confirmed",
    });
    return { app, handover };
  }

  it("too early: a handover on a holder without a Suitable decision is refused", async () => {
    const { app, visit } = await confirmedVisit();
    const h = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Handover",
      status: "Confirmed",
    });
    const r = await confirmAdoptionHandover(deps, STAFF_A_ACTOR, h);
    expect(r).toMatchObject({ kind: "conflict", reason: "handover_gate" });
    expect(await appointmentStatus(db.admin, h)).toBe("Confirmed");
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    expect(visit).toBeTruthy();
  });

  it("valid handover: appointment and application Completed, pet Adopted, waitlist Closed, stale proposal Cancelled, notifications once", async () => {
    const { app, handover } = await confirmedHandover();
    const waiter = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_P,
      status: "Waitlisted",
    });
    const stale = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
    });
    const r = await confirmAdoptionHandover(deps, STAFF_A_ACTOR, handover);
    expect(r).toEqual({ kind: "ok", repeated: false });
    expect(await appointmentStatus(db.admin, handover)).toBe("Completed");
    expect(await appointmentStatus(db.admin, stale)).toBe("Cancelled");
    expect(await statusOf(db.admin, app)).toBe("Completed");
    expect(await statusOf(db.admin, waiter)).toBe("Closed");
    expect(await petAvailability(db.admin, PET_P)).toBe("Adopted");
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE type = 'application_completed'",
      ),
    ).toBe(1);
  });

  it("a repeated confirmation (also two Staff at once) takes effect once", async () => {
    const { app, handover } = await confirmedHandover();
    const results = await Promise.all([
      confirmAdoptionHandover(deps, STAFF_A_ACTOR, handover),
      confirmAdoptionHandover(deps, STAFF_B_ACTOR, handover),
    ]);
    expect(results.every((r) => r.kind === "ok")).toBe(true);
    expect(results.filter((r) => r.kind === "ok" && !r.repeated)).toHaveLength(
      1,
    );
    expect(await statusOf(db.admin, app)).toBe("Completed");
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE type = 'application_completed'",
      ),
    ).toBe(1);
    expect(
      await count(
        "SELECT count(*) n FROM adoption_events WHERE event_type = 'completed'",
      ),
    ).toBe(1);
  });

  it("refuses a Pending handover, a visit passed as handover, a User, another shelter", async () => {
    const { app, handover } = await confirmedHandover();
    const pending = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Handover",
      status: "Pending Confirmation",
    });
    expect(
      (await confirmAdoptionHandover(deps, STAFF_A_ACTOR, pending)).kind,
    ).toBe("conflict");
    const visit = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Confirmed",
    });
    expect(
      await confirmAdoptionHandover(deps, STAFF_A_ACTOR, visit),
    ).toMatchObject({ reason: "wrong_type" });
    expect(await confirmAdoptionHandover(deps, U1_ACTOR, handover)).toEqual({
      kind: "not_found",
    });
    expect(
      await confirmAdoptionHandover(deps, STAFF_C_ACTOR, handover),
    ).toEqual({ kind: "not_found" });
    expect(await statusOf(db.admin, app)).toBe("Approved for Handover");
    expect(U3).toBeTruthy();
  });
});
