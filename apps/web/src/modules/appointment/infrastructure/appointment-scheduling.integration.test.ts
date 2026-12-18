import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAppointmentDeps } from "../../../app/_composition/appointment";
import { buildAdoptionDeps } from "../../../app/_composition/adoption";
import {
  appointmentStatus,
  arrangeAppointment,
  arrangeApplication,
  arrangeIntake,
  PET_P,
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
  rounds,
  currentIntent,
} from "../../../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import { withdrawApplication } from "../../adoption/application/withdraw";
import type { AppointmentDeps } from "../application/ports";
import {
  cancelAppointment,
  confirmAppointment,
  declineAppointment,
  proposeAppointment,
  proposeNewTime,
} from "../application/scheduling";
import { listAppointments } from "../application/queries";

let db: TestDatabase;
let deps: AppointmentDeps;
const NOW = new Date("2030-01-01T00:00:00Z");

beforeAll(async () => {
  db = await createTestDatabase("pawlink_appointment_scheduling_test");
  await seedAcceptanceData(db.admin);
  deps = { ...buildAppointmentDeps(db.pool), clock: { now: () => NOW } };
});
afterAll(async () => {
  await db?.close();
});
beforeEach(async () => {
  await resetData(db.admin);
});

const slot = { date: "2030-02-01", time: "10:00", location: "Cổng trạm" };
const q = async (sql: string, p: unknown[] = []) =>
  (await db.admin.query(sql, p)).rows;
const count = async (sql: string, p: unknown[] = []) =>
  Number((await q(sql, p))[0].n);

async function visitApp(status = "Approved for Visit") {
  return arrangeApplication(db.admin, { userId: U1, petId: PET_P, status });
}

describe("propose (case 08)", () => {
  it("Staff proposes a visit: Pending, proposer Staff, request unchanged, user notified", async () => {
    const app = await visitApp();
    const r = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "adoption",
      requestId: app,
      type: "Adoption Visit",
      ...slot,
    });
    expect(r.kind).toBe("ok");
    const [row] = await q(
      "SELECT status, proposed_by_role, location, starts_at FROM appointments",
    );
    expect(row).toMatchObject({
      status: "Pending Confirmation",
      proposed_by_role: "Staff",
    });
    expect(row.starts_at.toISOString()).toBe("2030-02-01T03:00:00.000Z"); // 10:00 in Ho Chi Minh
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    const [n] = await q(
      "SELECT recipient_user_id, recipient_shelter_id FROM notifications WHERE type = 'appointment_proposed'",
    );
    expect(n.recipient_user_id).toBe(U1);
    expect(await count("SELECT count(*) n FROM appointment_events")).toBe(1);
  });

  it("the User can propose too and Staff is notified (shelter scope only)", async () => {
    const app = await visitApp();
    await proposeAppointment(deps, U1_ACTOR, {
      kind: "adoption",
      requestId: app,
      type: "Adoption Visit",
      ...slot,
    });
    const [n] = await q(
      "SELECT recipient_user_id, recipient_shelter_id FROM notifications",
    );
    expect(n.recipient_user_id).toBeNull();
    expect(n.recipient_shelter_id).toBe("11111111-1111-4111-8111-111111111111");
  });

  it("refuses a wrong request state for the type and a handover without a Suitable decision", async () => {
    const review = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_P,
      status: "Under Review",
    });
    const r1 = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "adoption",
      requestId: review,
      type: "Adoption Visit",
      ...slot,
    });
    expect(r1).toMatchObject({
      kind: "conflict",
      reason: "request_not_active",
    });
    const visit = await visitApp();
    const r2 = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "adoption",
      requestId: visit,
      type: "Adoption Handover",
      ...slot,
    });
    expect(r2).toMatchObject({
      kind: "conflict",
      reason: "needs_suitable_decision",
    });
    expect(await count("SELECT count(*) n FROM appointments")).toBe(0);
  });

  it("refuses a handover while Further review is unresolved", async () => {
    const app = await visitApp();
    await db.admin.query(
      "INSERT INTO adoption_visit_outcomes (application_id, appointment_id, outcome, decided_by) VALUES ($1, gen_random_uuid(), 'FurtherReview', $2)",
      [app, STAFF_A_ACTOR.userId],
    );
    const r = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "adoption",
      requestId: app,
      type: "Adoption Handover",
      ...slot,
    });
    expect(r).toMatchObject({
      kind: "conflict",
      reason: "further_review_unresolved",
    });
  });

  it("refuses ended requests", async () => {
    for (const status of ["Rejected", "Withdrawn", "Closed", "Completed"]) {
      const app = await arrangeApplication(db.admin, {
        userId: U1,
        petId: PET_P,
        status,
      });
      const r = await proposeAppointment(deps, STAFF_A_ACTOR, {
        kind: "adoption",
        requestId: app,
        type: "Adoption Visit",
        ...slot,
      });
      expect(r.kind).toBe("conflict");
    }
  });

  it("refuses another user, another shelter's Staff, a guest, and a malformed id identically", async () => {
    const app = await visitApp();
    const input = {
      kind: "adoption",
      requestId: app,
      type: "Adoption Visit",
      ...slot,
    };
    expect(await proposeAppointment(deps, U2_ACTOR, input)).toEqual({
      kind: "not_found",
    });
    expect(await proposeAppointment(deps, STAFF_C_ACTOR, input)).toEqual({
      kind: "not_found",
    });
    expect(await proposeAppointment(deps, null, input)).toEqual({
      kind: "unauthenticated",
    });
    expect(
      await proposeAppointment(deps, STAFF_A_ACTOR, {
        ...input,
        requestId: "nope",
      }),
    ).toEqual({ kind: "not_found" });
    expect(
      await proposeAppointment(deps, STAFF_A_ACTOR, {
        ...input,
        requestId: "a0000000-0000-4000-8000-0000000000ff",
      }),
    ).toEqual({ kind: "not_found" });
  });

  it("refuses while a Confirmed one of the same type is in effect, pointing to rescheduling", async () => {
    const app = await visitApp();
    await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Confirmed",
    });
    const r = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "adoption",
      requestId: app,
      type: "Adoption Visit",
      ...slot,
    });
    expect(r).toMatchObject({ kind: "conflict", reason: "confirmed_exists" });
  });

  it("names invalid fields: past time, empty location, unknown type", async () => {
    const app = await visitApp();
    const r = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "adoption",
      requestId: app,
      type: "Adoption Visit",
      date: "2029-12-31",
      time: "10:00",
      location: " ",
    });
    expect(r).toMatchObject({ kind: "validation" });
    if (r.kind === "validation")
      expect(Object.keys(r.fields).sort()).toEqual(["location", "time"]);
    const t = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "adoption",
      requestId: app,
      type: "Tea",
      ...slot,
    });
    expect(t).toMatchObject({
      kind: "validation",
      fields: { type: expect.any(String) },
    });
    expect(await count("SELECT count(*) n FROM appointments")).toBe(0);
  });

  it("forces the shelter as the intake handover location", async () => {
    const intake = await arrangeIntake(db.admin);
    const r = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "intake",
      requestId: intake,
      type: "Intake Handover",
      date: "2030-02-01",
      time: "10:00",
      location: "Quán cà phê",
    });
    expect(r.kind).toBe("ok");
    expect((await q("SELECT location FROM appointments"))[0].location).toBe(
      "Trạm S1",
    );
  });

  it("rejects an intake type on an application and the reverse", async () => {
    const app = await visitApp();
    const intake = await arrangeIntake(db.admin);
    expect(
      (
        await proposeAppointment(deps, STAFF_A_ACTOR, {
          kind: "adoption",
          requestId: app,
          type: "Intake Handover",
          ...slot,
        })
      ).kind,
    ).toBe("validation");
    expect(
      (
        await proposeAppointment(deps, STAFF_A_ACTOR, {
          kind: "intake",
          requestId: intake,
          type: "Adoption Visit",
          ...slot,
        })
      ).kind,
    ).toBe("validation");
  });

  it("an intake request that is not accepted cannot get a handover", async () => {
    const intake = await arrangeIntake(db.admin, { status: "Under Review" });
    const r = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "intake",
      requestId: intake,
      type: "Intake Handover",
      ...slot,
    });
    expect(r.kind).toBe("conflict");
  });
});

describe("respond (case 08)", () => {
  async function pending(role: "Staff" | "User" = "Staff") {
    const app = await visitApp();
    const id = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
      proposedByRole: role,
    });
    return { app, id };
  }

  it("only the recipient confirms or declines; the proposer cannot answer their own proposal", async () => {
    const { id } = await pending("Staff");
    expect(await confirmAppointment(deps, STAFF_A_ACTOR, id)).toMatchObject({
      kind: "conflict",
      reason: "not_allowed",
    });
    expect(await declineAppointment(deps, STAFF_B_ACTOR, id)).toMatchObject({
      kind: "conflict",
      reason: "not_allowed",
    });
    expect(await appointmentStatus(db.admin, id)).toBe("Pending Confirmation");
    expect((await confirmAppointment(deps, U1_ACTOR, id)).kind).toBe("ok");
    expect(await appointmentStatus(db.admin, id)).toBe("Confirmed");
  });

  it("a proposal by the User is answered by Staff of the shelter", async () => {
    const { id } = await pending("User");
    expect((await confirmAppointment(deps, STAFF_B_ACTOR, id)).kind).toBe("ok");
  });

  it("declining keeps the request unchanged and notifies the proposer", async () => {
    const { app, id } = await pending("Staff");
    expect((await declineAppointment(deps, U1_ACTOR, id, "Bận")).kind).toBe(
      "ok",
    );
    expect(await appointmentStatus(db.admin, id)).toBe("Declined");
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE type = 'appointment_declined' AND recipient_shelter_id IS NOT NULL",
      ),
    ).toBe(1);
  });

  it("another user and another shelter see not-found", async () => {
    const { id } = await pending("Staff");
    expect(await confirmAppointment(deps, U2_ACTOR, id)).toEqual({
      kind: "not_found",
    });
    expect(await confirmAppointment(deps, STAFF_C_ACTOR, id)).toEqual({
      kind: "not_found",
    });
    expect(await confirmAppointment(deps, U1_ACTOR, "not-an-id")).toEqual({
      kind: "not_found",
    });
  });

  it("a stale answer (already cancelled) is a conflict and changes nothing", async () => {
    const { id } = await pending("Staff");
    await cancelAppointment(deps, STAFF_A_ACTOR, id);
    expect(await confirmAppointment(deps, U1_ACTOR, id)).toMatchObject({
      kind: "conflict",
      reason: "stale",
    });
  });

  it("older data: a pending time next to a Confirmed one cannot be confirmed, and the index backs it", async () => {
    const app = await visitApp();
    // Legacy rows: created before D9-A, so the pending time was never discarded.
    const a = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Confirmed",
    });
    const b = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
    });
    expect(await confirmAppointment(deps, U1_ACTOR, b)).toMatchObject({
      kind: "conflict",
      reason: "confirmed_exists",
    });
    expect(await appointmentStatus(db.admin, a)).toBe("Confirmed");
    expect(await appointmentStatus(db.admin, b)).toBe("Pending Confirmation");
    await expect(
      db.admin.query(
        "UPDATE appointments SET status = 'Confirmed' WHERE id = $1",
        [b],
      ),
    ).rejects.toMatchObject({ code: "23505" });
  });

  it("parallel confirms of two proposals leave exactly one Confirmed (repeated rounds)", async () => {
    for (let round = 0; round < rounds(15); round++) {
      await resetData(db.admin);
      const app = await visitApp();
      const a = await arrangeAppointment(db.admin, {
        adoptionApplicationId: app,
        type: "Adoption Visit",
        status: "Pending Confirmation",
      });
      const b = await arrangeAppointment(db.admin, {
        adoptionApplicationId: app,
        type: "Adoption Visit",
        status: "Pending Confirmation",
      });
      const results = await Promise.all([
        confirmAppointment(deps, U1_ACTOR, a),
        confirmAppointment(deps, U1_ACTOR, b),
      ]);
      expect(results.filter((r) => r.kind === "ok")).toHaveLength(1);
      expect(
        await count(
          "SELECT count(*) n FROM appointments WHERE status = 'Confirmed'",
        ),
      ).toBe(1);
    }
  });

  it("parallel confirm and cancel of the same proposal end in one consistent state", async () => {
    for (let round = 0; round < rounds(10); round++) {
      await resetData(db.admin);
      const { id } = await pending("Staff");
      const [c, x] = await Promise.all([
        confirmAppointment(deps, U1_ACTOR, id),
        cancelAppointment(deps, STAFF_A_ACTOR, id),
      ]);
      const final = await appointmentStatus(db.admin, id);
      expect(["Confirmed", "Cancelled"]).toContain(final);
      // the later one either wins from Confirmed (cancel) or is stale
      if (c.kind === "ok" && x.kind === "ok") expect(final).toBe("Cancelled");
      expect(
        await count(
          "SELECT count(*) n FROM appointment_events WHERE appointment_id = $1",
          [id],
        ),
      ).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("counter-propose and reschedule (case 09)", () => {
  it("counter: old Declined, new linked Pending with the other party as proposer", async () => {
    const app = await visitApp();
    const old = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
      proposedByRole: "Staff",
    });
    const r = await proposeNewTime(
      deps,
      U1_ACTOR,
      old,
      {
        date: "2030-02-02",
        time: "14:00",
        location: "Quầy lễ tân",
      },
      ...(await currentIntent(db.admin, old)),
    );
    expect(r.kind).toBe("ok");
    expect(await appointmentStatus(db.admin, old)).toBe("Declined");
    const [n] = await q(
      "SELECT status, proposed_by_role, replaces_appointment_id, location FROM appointments WHERE id <> $1",
      [old],
    );
    expect(n).toMatchObject({
      status: "Pending Confirmation",
      proposed_by_role: "User",
      replaces_appointment_id: old,
      location: "Quầy lễ tân",
    });
  });

  it("the proposer cannot counter their own pending proposal", async () => {
    const app = await visitApp();
    const old = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
      proposedByRole: "Staff",
    });
    expect(
      await proposeNewTime(
        deps,
        STAFF_A_ACTOR,
        old,
        {
          date: "2030-02-02",
          time: "14:00",
          location: "x",
        },
        ...(await currentIntent(db.admin, old)),
      ),
    ).toMatchObject({ kind: "conflict" });
    expect(await appointmentStatus(db.admin, old)).toBe("Pending Confirmation");
  });

  it("reschedule a Confirmed one by either party: old Cancelled, new linked Pending, request unchanged", async () => {
    for (const actor of [U1_ACTOR, STAFF_B_ACTOR]) {
      await resetData(db.admin);
      const app = await visitApp();
      const old = await arrangeAppointment(db.admin, {
        adoptionApplicationId: app,
        type: "Adoption Visit",
        status: "Confirmed",
      });
      expect(
        (
          await proposeNewTime(
            deps,
            actor,
            old,
            {
              date: "2030-02-03",
              time: "09:00",
              location: "Trạm",
            },
            ...(await currentIntent(db.admin, old)),
          )
        ).kind,
      ).toBe("ok");
      expect(await appointmentStatus(db.admin, old)).toBe("Cancelled");
      expect(
        await count(
          "SELECT count(*) n FROM appointments WHERE replaces_appointment_id = $1 AND status = 'Pending Confirmation'",
          [old],
        ),
      ).toBe(1);
      expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    }
  });

  it("a declined replacement does not restore the old appointment; the chain stays traceable", async () => {
    const app = await visitApp();
    const old = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Confirmed",
    });
    await proposeNewTime(
      deps,
      U1_ACTOR,
      old,
      {
        date: "2030-02-03",
        time: "09:00",
        location: "Trạm",
      },
      ...(await currentIntent(db.admin, old)),
    );
    const [repl] = await q(
      "SELECT id FROM appointments WHERE replaces_appointment_id = $1",
      [old],
    );
    await declineAppointment(deps, STAFF_A_ACTOR, repl.id);
    expect(await appointmentStatus(db.admin, old)).toBe("Cancelled");
    expect(await appointmentStatus(db.admin, repl.id)).toBe("Declined");
  });

  it("an invalid new slot is refused and the current appointment is kept", async () => {
    const app = await visitApp();
    const old = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Confirmed",
    });
    const r = await proposeNewTime(
      deps,
      U1_ACTOR,
      old,
      {
        date: "2020-01-01",
        time: "09:00",
        location: "Trạm",
      },
      ...(await currentIntent(db.admin, old)),
    );
    expect(r.kind).toBe("validation");
    expect(await appointmentStatus(db.admin, old)).toBe("Confirmed");
  });

  it("case 14: a failure while creating the replacement rolls back the old status change", async () => {
    const app = await visitApp();
    const old = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Confirmed",
    });
    const failing: AppointmentDeps = {
      ...deps,
      repo: Object.assign(Object.create(deps.repo), {
        insert: async () => {
          throw new Error("injected failure");
        },
      }),
    };
    await expect(
      proposeNewTime(
        failing,
        U1_ACTOR,
        old,
        {
          date: "2030-02-03",
          time: "09:00",
          location: "Trạm",
        },
        ...(await currentIntent(db.admin, old)),
      ),
    ).rejects.toThrow("injected failure");
    expect(await appointmentStatus(db.admin, old)).toBe("Confirmed");
    expect(await count("SELECT count(*) n FROM appointments")).toBe(1);
    expect(await count("SELECT count(*) n FROM appointment_events")).toBe(0);
    expect(await count("SELECT count(*) n FROM notifications")).toBe(0);
  });
});

describe("cancel and request ending (case 10)", () => {
  it("either party cancels with an optional reason; the application keeps its status; the other party is notified", async () => {
    const app = await visitApp();
    const id = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Confirmed",
    });
    expect((await cancelAppointment(deps, U1_ACTOR, id, "Bận việc")).kind).toBe(
      "ok",
    );
    expect((await q("SELECT status, reason FROM appointments"))[0]).toEqual({
      status: "Cancelled",
      reason: "Bận việc",
    });
    expect(await statusOf(db.admin, app)).toBe("Approved for Visit");
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE recipient_shelter_id IS NOT NULL",
      ),
    ).toBe(1);
  });

  it("refuses an already terminal appointment and keeps history intact", async () => {
    const app = await visitApp();
    for (const status of ["Cancelled", "Declined", "Completed", "No-show"]) {
      const id = await arrangeAppointment(db.admin, {
        adoptionApplicationId: app,
        type: "Adoption Visit",
        status,
      });
      expect(await cancelAppointment(deps, U1_ACTOR, id)).toMatchObject({
        kind: "conflict",
        reason: "stale",
      });
      expect(await appointmentStatus(db.admin, id)).toBe(status);
    }
    expect(await count("SELECT count(*) n FROM appointment_events")).toBe(0);
  });

  it("withdrawal cancels Confirmed and Pending appointments and keeps final ones", async () => {
    const app = await visitApp();
    const mk = (status: string) =>
      arrangeAppointment(db.admin, {
        adoptionApplicationId: app,
        type: "Adoption Visit",
        status,
      });
    const [c, p, done] = [
      await mk("Confirmed"),
      await mk("Pending Confirmation"),
      await mk("Completed"),
    ];
    const adoption = buildAdoptionDeps(db.pool);
    expect((await withdrawApplication(adoption, U1_ACTOR, app)).kind).toBe(
      "ok",
    );
    expect(await appointmentStatus(db.admin, c)).toBe("Cancelled");
    expect(await appointmentStatus(db.admin, p)).toBe("Cancelled");
    expect(await appointmentStatus(db.admin, done)).toBe("Completed");
  });
});

describe("queries and time display", () => {
  it("shows the same instant with the shelter zone to both parties, and only to them", async () => {
    const app = await visitApp();
    await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
      proposedByRole: "Staff",
    });
    const mine = await listAppointments(
      deps,
      U1_ACTOR,
      app,
      "Asia/Ho_Chi_Minh",
    );
    const theirs = await listAppointments(
      deps,
      STAFF_A_ACTOR,
      app,
      "Asia/Ho_Chi_Minh",
    );
    expect(mine[0]!.startsAtText).toBe(theirs[0]!.startsAtText);
    expect(mine[0]!.startsAtText).toContain("GMT+7");
    expect(mine[0]!.actions).toEqual([
      "confirm",
      "decline",
      "counter",
      "cancel",
    ]);
    expect(theirs[0]!.actions).toEqual(["cancel"]);
    expect(
      await listAppointments(deps, U2_ACTOR, app, "Asia/Ho_Chi_Minh"),
    ).toEqual([]);
    expect(
      await listAppointments(deps, STAFF_C_ACTOR, app, "Asia/Ho_Chi_Minh"),
    ).toEqual([]);
    expect(U2).toBeTruthy();
  });
});

describe("an appointment left over from an earlier stage (AC18)", () => {
  /** Legacy data: the request is Approved for Handover but a visit time is still Pending. */
  async function staleVisit() {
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
    const visit = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
      proposedByRole: "Staff",
    });
    return { app, visit };
  }
  const snapshot = async () => ({
    appointments: await q("SELECT id, status FROM appointments ORDER BY id"),
    events: await count("SELECT count(*) n FROM appointment_events"),
    notifications: await count("SELECT count(*) n FROM notifications"),
  });

  it("refuses to confirm it and changes nothing", async () => {
    const { app, visit } = await staleVisit();
    const before = await snapshot();
    const r = await confirmAppointment(deps, U1_ACTOR, visit);
    expect(r).toMatchObject({ kind: "conflict", reason: "request_not_active" });
    expect(await snapshot()).toEqual(before);
    expect(await appointmentStatus(db.admin, visit)).toBe(
      "Pending Confirmation",
    );
    expect(await statusOf(db.admin, app)).toBe("Approved for Handover");
  });

  it("refuses a different time for it and changes nothing", async () => {
    const { app, visit } = await staleVisit();
    const before = await snapshot();
    const r = await proposeNewTime(
      deps,
      U1_ACTOR,
      visit,
      slot,
      ...(await currentIntent(db.admin, visit)),
    );
    expect(r).toMatchObject({ kind: "conflict", reason: "request_not_active" });
    expect(await snapshot()).toEqual(before);
    expect(await statusOf(db.admin, app)).toBe("Approved for Handover");
  });

  it("does not offer the answers on screen, but still lets either side cancel", async () => {
    const { app } = await staleVisit();
    const request = {
      kind: "adoption" as const,
      facts: {
        status: "Approved for Handover",
        hasSuitableDecision: true,
        furtherReviewUnresolved: false,
      },
    };
    const [item] = await listAppointments(
      deps,
      U1_ACTOR,
      app,
      "Asia/Ho_Chi_Minh",
      request,
    );
    expect(item!.actions).toEqual(["decline", "cancel"]);
    // Without the request the list is unchanged (the server still refuses).
    const [plain] = await listAppointments(
      deps,
      U1_ACTOR,
      app,
      "Asia/Ho_Chi_Minh",
    );
    expect(plain!.actions).toContain("confirm");
  });
});
