import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { buildAppointmentDeps } from "../src/app/_composition/appointment";
import { buildIntakeDeps } from "../src/app/_composition/intake";
import {
  appointmentStatus,
  arrangeAppointment,
  arrangeIntake,
  resetData,
  seedAcceptanceData,
  S1,
  S2,
  STAFF_A_ACTOR as staff,
  STAFF_B_ACTOR as colleague,
  STAFF_C_ACTOR as outside,
  U1_ACTOR as owner,
} from "../src/test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../src/test-support/test-database";
import { confirmAppointment } from "../src/modules/appointment/application/scheduling";
import { recordNoShow } from "../src/modules/appointment/application/outcomes";
import {
  confirmReceived,
  decideIntake,
  submitIntake,
  withdrawIntake,
} from "../src/modules/intake/application/use-cases";

let db: TestDatabase;
let intake: ReturnType<typeof buildIntakeDeps>;
let calendar: ReturnType<typeof buildAppointmentDeps>;
const accepted = "Accepted for Handover";
const clock = { now: () => new Date("2030-01-01T00:00:00Z") };

beforeAll(async () => {
  db = await createTestDatabase("pawlink_h6_uc23");
  await seedAcceptanceData(db.admin);
  intake = { ...buildIntakeDeps(db.pool), clock };
  calendar = { ...buildAppointmentDeps(db.pool), clock };
});
beforeEach(async () => {
  await resetData(db.admin);
});
afterAll(async () => {
  await db?.close();
});

async function submitted(found = false) {
  const details = found
    ? {
        kind: "Found Animal",
        foundDate: "2026-01-01",
        foundTime: "08:30",
        foundLocation: "Park gate",
        identifyingFeatures: "Red collar",
        observedCondition: "Alert and walking",
        animalName: "",
      }
    : {
        kind: "Owner Surrender",
        animalName: "Mochi",
        description: "Adult cat with white paws",
        carerName: "Test Carer",
        surrenderReason: "Moving away",
      };
  const result = await submitIntake(intake, owner, {
    ...details,
    shelterId: S1,
    species: "Cat",
  });
  if (result.kind !== "ok") throw new Error(result.kind);
  return result.intakeId;
}
async function accept(id: string) {
  for (const action of ["start_review", "accept"] as const) {
    expect((await decideIntake(intake, staff, id, action, {})).kind).toBe("ok");
  }
}
async function receipt(id: string) {
  const result = await db.admin.query(
    `SELECT status,received_by,received_at IS NOT NULL AS stamped,
  (SELECT count(*)::int FROM intake_events WHERE intake_request_id=r.id AND event_type='received') AS events,
  (SELECT count(*)::int FROM pets WHERE intake_request_id=r.id) AS pets,
  (SELECT count(*)::int FROM notifications WHERE type='intake_received' AND target_id=r.id AND recipient_user_id=r.user_id) AS notices
  FROM intake_requests r WHERE id=$1`,
    [id],
  );
  return result.rows[0];
}
function untouched(status = accepted) {
  return {
    status,
    received_by: null,
    stamped: false,
    events: 0,
    pets: 0,
    notices: 0,
  };
}
async function verifyReceipt(id: string, petId: string, actor = staff) {
  expect(await receipt(id)).toEqual({
    status: "Received",
    received_by: actor.userId,
    stamped: true,
    events: 1,
    pets: 1,
    notices: 1,
  });
  const pets = await db.admin.query(
    "SELECT id,shelter_id,listing_status,availability FROM pets WHERE intake_request_id=$1",
    [id],
  );
  expect(pets.rows).toEqual([
    {
      id: petId,
      shelter_id: S1,
      listing_status: "Draft",
      availability: "Not Ready",
    },
  ]);
}

it("UC23-01 accepting a surrender alone does not record receipt", async () => {
  const id = await submitted();
  await accept(id);
  expect(await receipt(id)).toEqual(untouched());
});

it("UC23-02 staff cannot receive a submitted request before approval", async () => {
  const id = await submitted();
  expect(await confirmReceived(intake, staff, id)).toMatchObject({
    kind: "conflict",
    reason: "not_receivable",
  });
  expect(await receipt(id)).toEqual(untouched("Submitted"));
});

it("UC23-03 neither outside staff nor the owner can confirm receipt", async () => {
  const id = await arrangeIntake(db.admin);
  for (const actor of [outside, owner]) {
    expect(await confirmReceived(intake, actor, id)).toEqual({
      kind: "not_found",
    });
    expect(await receipt(id)).toEqual(untouched());
  }
});

it("UC23-04 confirming the appointment alone creates no pet", async () => {
  const id = await arrangeIntake(db.admin);
  const slot = await arrangeAppointment(db.admin, {
    intakeRequestId: id,
    type: "Intake Handover",
    status: "Pending Confirmation",
  });
  expect((await confirmAppointment(calendar, owner, slot)).kind).toBe("ok");
  expect(await appointmentStatus(db.admin, slot)).toBe("Confirmed");
  expect(await receipt(id)).toEqual(untouched());
});

it("UC23-05 no-show preserves the accepted request without a pet", async () => {
  const id = await arrangeIntake(db.admin);
  const slot = await arrangeAppointment(db.admin, {
    intakeRequestId: id,
    type: "Intake Handover",
    status: "Confirmed",
    startsAt: new Date("2029-12-30T03:00:00Z"),
  });
  expect((await recordNoShow(calendar, staff, slot, "User")).kind).toBe("ok");
  expect(await appointmentStatus(db.admin, slot)).toBe("No-show");
  expect(await receipt(id)).toEqual(untouched());
});

it("UC23-06 direct receipt of a found animal creates one internal draft", async () => {
  const id = await submitted(true);
  await accept(id);
  const result = await confirmReceived(intake, staff, id);
  if (result.kind !== "ok") throw new Error(result.kind);
  expect(result.repeated).toBe(false);
  await verifyReceipt(id, result.petId);
  expect(
    (
      await db.admin.query(
        "SELECT id FROM appointments WHERE intake_request_id=$1",
        [id],
      )
    ).rows,
  ).toEqual([]);
});

it("UC23-07 scheduled surrender completes the slot and closes outstanding alternatives", async () => {
  const id = await submitted();
  await accept(id);
  const slot = await arrangeAppointment(db.admin, {
    intakeRequestId: id,
    type: "Intake Handover",
    status: "Confirmed",
    startsAt: new Date("2029-12-30T03:00:00Z"),
  });
  const extra = await arrangeAppointment(db.admin, {
    intakeRequestId: id,
    type: "Intake Handover",
    status: "Pending Confirmation",
  });
  const result = await confirmReceived(intake, staff, id);
  if (result.kind !== "ok") throw new Error(result.kind);
  await verifyReceipt(id, result.petId);
  expect(await appointmentStatus(db.admin, slot)).toBe("Completed");
  expect(await appointmentStatus(db.admin, extra)).toBe("Cancelled");
});

it("UC23-08 an owner withdrawal blocks a later receipt", async () => {
  const id = await arrangeIntake(db.admin);
  expect((await withdrawIntake(intake, owner, id)).kind).toBe("ok");
  expect(await confirmReceived(intake, staff, id)).toMatchObject({
    kind: "conflict",
    reason: "not_receivable",
  });
  expect(await receipt(id)).toEqual(untouched("Withdrawn"));
});

it("UC23-09 two staff confirmations and a retry return one receipt", async () => {
  const id = await arrangeIntake(db.admin);
  const actors = [staff, colleague];
  const results = await Promise.all(
    actors.map((actor) => confirmReceived(intake, actor, id)),
  );
  const winner = results.findIndex((r) => r.kind === "ok" && !r.repeated);
  const saved = results[winner];
  if (saved?.kind !== "ok") throw new Error("Missing first receipt");
  const repeat = { ...saved, repeated: true };
  expect(results[1 - winner]).toEqual(repeat);
  expect(await confirmReceived(intake, staff, id)).toEqual(repeat);
  await verifyReceipt(id, saved.petId, actors[winner]);
});

it("UC23-10 inconsistent appointment shelter must roll back the receipt (PAW-103)", async () => {
  const id = await arrangeIntake(db.admin);
  // Deliberately inconsistent synthetic data, not created through normal scheduling.
  const slot = await arrangeAppointment(db.admin, {
    intakeRequestId: id,
    shelterId: S2,
    type: "Intake Handover",
    status: "Confirmed",
  });
  const result = await confirmReceived(intake, staff, id);
  const first = await receipt(id);
  const retry = await confirmReceived(intake, staff, id);
  expect({
    kind: result.kind,
    slot: await appointmentStatus(db.admin, slot),
    first,
    retry,
  }).toEqual({
    kind: "not_found",
    slot: "Confirmed",
    first: untouched(),
    retry: { kind: "not_found" },
  });
  expect(await receipt(id)).toEqual(untouched());
});
