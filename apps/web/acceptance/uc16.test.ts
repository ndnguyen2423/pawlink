import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { buildAppointmentDeps } from "../src/app/_composition/appointment";
import {
  appointmentStatus,
  arrangeAppointment,
  arrangeApplication,
  arrangeIntake,
  PET_P,
  resetData,
  seedAcceptanceData,
  STAFF_A_ACTOR as staff,
  STAFF_C_ACTOR as outside,
  statusOf,
  U1,
  U1_ACTOR as owner,
} from "../src/test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../src/test-support/test-database";
import {
  confirmAppointment,
  declineAppointment,
  proposeNewTime,
} from "../src/modules/appointment/application/scheduling";

let db: TestDatabase;
let deps: ReturnType<typeof buildAppointmentDeps>;
const slot = { date: "2030-02-05", time: "10:00", location: "Gate B" };
const pending = "Pending Confirmation";
beforeAll(async () => {
  db = await createTestDatabase("pawlink_h6_uc16");
  await seedAcceptanceData(db.admin);
  deps = {
    ...buildAppointmentDeps(db.pool),
    clock: { now: () => new Date("2030-01-01T00:00:00Z") },
  };
});
beforeEach(async () => {
  await resetData(db.admin);
});
afterAll(async () => {
  await db?.close();
});

async function visit(status = pending, stage = "Approved for Visit") {
  const application = await arrangeApplication(db.admin, {
    userId: U1,
    petId: PET_P,
    status: stage,
  });
  const id = await arrangeAppointment(db.admin, {
    adoptionApplicationId: application,
    type: "Adoption Visit",
    status,
  });
  return { application, id };
}

async function snapshot() {
  const appointments = await db.admin.query(
    "SELECT id,status,version,starts_at,reason,replaces_appointment_id FROM appointments ORDER BY id",
  );
  const counts = await db.admin.query(`SELECT
    (SELECT count(*)::int FROM appointment_events) AS events,
    (SELECT count(*)::int FROM notifications) AS notices`);
  return { appointments: appointments.rows, ...counts.rows[0] };
}

it("UC16-01 recipient counters a pending visit with linked history", async () => {
  const { id, application } = await visit();
  const result = await proposeNewTime(
    deps,
    owner,
    id,
    slot,
    "counter",
    pending,
  );
  if (result.kind !== "ok") throw new Error(result.kind);
  const prior = await db.admin.query(
    "SELECT status,reason FROM appointments WHERE id=$1",
    [id],
  );
  expect(prior.rows).toEqual([
    { status: "Declined", reason: "Đề xuất thời gian khác" },
  ]);
  const next = await db.admin.query(
    "SELECT id, status, proposed_by_user_id, starts_at, location, replaces_appointment_id FROM appointments WHERE adoption_application_id=$1 AND id<>$2",
    [application, id],
  );
  expect(next.rows).toEqual([
    {
      id: result.appointmentId,
      status: pending,
      proposed_by_user_id: U1,
      starts_at: new Date("2030-02-05T03:00:00Z"),
      location: slot.location,
      replaces_appointment_id: id,
    },
  ]);
  const events = await db.admin.query(
    "SELECT appointment_id, event_type, actor_user_id FROM appointment_events ORDER BY event_type",
  );
  expect(events.rows).toEqual([
    { appointment_id: id, event_type: "countered", actor_user_id: U1 },
    {
      appointment_id: result.appointmentId,
      event_type: "replacement_proposed",
      actor_user_id: U1,
    },
  ]);
  expect((await db.admin.query("SELECT type FROM notifications")).rows).toEqual(
    [{ type: "appointment_replaced" }],
  );
  expect(await statusOf(db.admin, application)).toBe("Approved for Visit");
});

it("UC16-02 staff moves a confirmed visit and the owner declines the replacement", async () => {
  const { id, application } = await visit("Confirmed");
  const result = await proposeNewTime(
    deps,
    staff,
    id,
    slot,
    "reschedule",
    "Confirmed",
  );
  if (result.kind !== "ok") throw new Error(result.kind);
  expect(await appointmentStatus(db.admin, id)).toBe("Cancelled");
  expect(await appointmentStatus(db.admin, result.appointmentId)).toBe(pending);
  expect(
    (await declineAppointment(deps, owner, result.appointmentId, "Unavailable"))
      .kind,
  ).toBe("ok");
  expect(await appointmentStatus(db.admin, result.appointmentId)).toBe(
    "Declined",
  );
  expect(await appointmentStatus(db.admin, id)).toBe("Cancelled");
  expect(await statusOf(db.admin, application)).toBe("Approved for Visit");
});

it("UC16-03 owner moves a confirmed intake and staff confirms the new slot", async () => {
  const request = await arrangeIntake(db.admin);
  const id = await arrangeAppointment(db.admin, {
    intakeRequestId: request,
    type: "Intake Handover",
    status: "Confirmed",
  });
  const next = await proposeNewTime(
    deps,
    owner,
    id,
    slot,
    "reschedule",
    "Confirmed",
  );
  if (next.kind !== "ok") throw new Error(next.kind);
  expect((await confirmAppointment(deps, staff, next.appointmentId)).kind).toBe(
    "ok",
  );
  expect(await appointmentStatus(db.admin, id)).toBe("Cancelled");
  const rows = await db.admin.query(
    "SELECT id, status, location FROM appointments WHERE replaces_appointment_id=$1 AND intake_request_id=$2",
    [id, request],
  );
  expect(rows.rows).toEqual([
    { id: next.appointmentId, status: "Confirmed", location: "Trạm S1" },
  ]);
});

it("UC16-04 a past time preserves the confirmed slot", async () => {
  const { id } = await visit("Confirmed");
  const before = await snapshot();
  expect(
    (
      await proposeNewTime(
        deps,
        owner,
        id,
        { ...slot, date: "2029-12-31" },
        "reschedule",
        "Confirmed",
      )
    ).kind,
  ).toBe("validation");
  expect(await snapshot()).toEqual(before);
});

it("UC16-05 staff outside S1 cannot move its confirmed visit", async () => {
  const { id } = await visit("Confirmed");
  const before = await snapshot();
  expect(
    await proposeNewTime(deps, outside, id, slot, "reschedule", "Confirmed"),
  ).toEqual({
    kind: "not_found",
  });
  expect(await snapshot()).toEqual(before);
});

it("UC16-06 the proposer cannot counter their own proposal", async () => {
  const { id } = await visit();
  const before = await snapshot();
  expect(
    await proposeNewTime(deps, staff, id, slot, "counter", pending),
  ).toMatchObject({
    kind: "conflict",
    reason: "not_allowed",
  });
  expect(await snapshot()).toEqual(before);
});

it("UC16-07 duplicate submission cannot create a second replacement", async () => {
  const { id } = await visit();
  expect(
    (await proposeNewTime(deps, owner, id, slot, "counter", pending)).kind,
  ).toBe("ok");
  const before = await snapshot();
  expect(before.appointments).toHaveLength(2);
  expect(
    await proposeNewTime(deps, owner, id, slot, "counter", pending),
  ).toMatchObject({
    kind: "conflict",
    reason: "schedule_changed",
  });
  expect(await snapshot()).toEqual(before);
});

it("UC16-08 obsolete visits cannot be countered or moved after handover approval", async () => {
  const { id, application } = await visit(pending, "Approved for Handover");
  await db.admin.query(
    "INSERT INTO adoption_visit_outcomes (application_id, appointment_id, outcome, decided_by) VALUES ($1,gen_random_uuid(),'Suitable',$2)",
    [application, staff.userId],
  );
  const confirmed = await arrangeAppointment(db.admin, {
    adoptionApplicationId: application,
    type: "Adoption Visit",
    status: "Confirmed",
  });
  const before = await snapshot();
  for (const [old, intent, expectedStatus] of [
    [id, "counter", pending],
    [confirmed, "reschedule", "Confirmed"],
  ] as const) {
    expect(
      await proposeNewTime(deps, owner, old, slot, intent, expectedStatus),
    ).toMatchObject({
      kind: "conflict",
      reason: "request_not_active",
    });
    expect(await snapshot()).toEqual(before);
  }
  expect(await statusOf(db.admin, application)).toBe("Approved for Handover");
});

// PAW-102. Capture the action while A is pending, then confirm A in a second tab.
for (const [code, type] of [
  ["09", "Intake Handover"],
  ["10", "Adoption Visit"],
] as const) {
  it(`UC16-${code} stale counter must not cancel a confirmed ${type} (PAW-102)`, async () => {
    const id =
      type === "Adoption Visit"
        ? (await visit()).id
        : await arrangeAppointment(db.admin, {
            type,
            intakeRequestId: await arrangeIntake(db.admin),
            status: pending,
          });
    expect(await appointmentStatus(db.admin, id)).toBe(pending);
    const originalForm = {
      intent: "counter",
      expectedStatus: pending,
    } as const;
    expect((await confirmAppointment(deps, owner, id)).kind).toBe("ok");
    const before = await snapshot();
    const result = await proposeNewTime(
      deps,
      owner,
      id,
      slot,
      originalForm.intent,
      originalForm.expectedStatus,
    );
    const after = await snapshot();
    expect(result).toMatchObject({
      kind: "conflict",
      reason: "schedule_changed",
    });
    expect({
      kind: result.kind,
      original: await appointmentStatus(db.admin, id),
      added: after.appointments.length - before.appointments.length,
      events: after.events - before.events,
      notices: after.notices - before.notices,
    }).toEqual({
      kind: "conflict",
      original: "Confirmed",
      added: 0,
      events: 0,
      notices: 0,
    });
    expect(after).toEqual(before);
  });
}
