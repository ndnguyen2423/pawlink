import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAppointmentDeps } from "../../../app/_composition/appointment";
import { buildIntakeDeps } from "../../../app/_composition/intake";
import {
  appointmentStatus,
  arrangeApplication,
  arrangeAppointment,
  arrangeIntake,
  PET_P,
  resetData,
  seedAcceptanceData,
  STAFF_A_ACTOR,
  STAFF_C_ACTOR,
  staffActor,
  STAFF_A,
  S1,
  U1,
  U1_ACTOR,
  U2,
  U2_ACTOR,
  U3_ACTOR,
  currentIntent,
} from "../../../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import { notificationHref } from "../../identity/application/notifications";
import { viewIntake } from "../../intake/application/use-cases";
import {
  confirmAdoptionHandover,
  recordNoShow,
  recordVisitOutcome,
} from "../application/outcomes";
import type { AppointmentDeps } from "../application/ports";
import {
  cancelAppointment,
  confirmAppointment,
  declineAppointment,
  proposeAppointment,
  proposeNewTime,
} from "../application/scheduling";

let db: TestDatabase;
let deps: AppointmentDeps;
const NOW = new Date("2030-01-01T00:00:00Z");

beforeAll(async () => {
  db = await createTestDatabase("pawlink_appointment_probes_test");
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
const slot = { date: "2030-02-01", time: "10:00", location: "Trạm" };

describe("notifications (case 15)", () => {
  it("go to the other party only, name only the recipient's own pet, never another applicant", async () => {
    const mine = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Approved for Visit",
    });
    await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_P,
      status: "Waitlisted",
    });
    await db.admin.query(
      "UPDATE users SET display_name = 'Người Khác Tên Riêng' WHERE id = $1",
      [U2],
    );
    await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "adoption",
      requestId: mine,
      type: "Adoption Visit",
      ...slot,
    });
    const rows = await q(
      "SELECT recipient_user_id, recipient_shelter_id, summary, target_type, target_id FROM notifications",
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      recipient_user_id: U1,
      recipient_shelter_id: null,
      target_type: "adoption_application",
      target_id: mine,
    });
    expect(rows[0].summary).toContain("Mochi");
    expect(rows[0].summary).not.toContain("Người Khác");
    expect(rows.some((r) => r.recipient_user_id === U2)).toBe(false);
  });

  it("each change notifies once per event, to the right side (confirm, decline, cancel, replace, no-show)", async () => {
    const app = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Approved for Visit",
    });
    const a = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
    });
    await confirmAppointment(deps, U1_ACTOR, a);
    await confirmAppointment(deps, U1_ACTOR, a); // repeat: stale, no second notification
    await proposeNewTime(
      deps,
      STAFF_A_ACTOR,
      a,
      {
        ...slot,
        date: "2030-02-05",
      },
      ...(await currentIntent(db.admin, a)),
    ); // reschedule
    const [repl] = await q(
      "SELECT id FROM appointments WHERE replaces_appointment_id = $1",
      [a],
    );
    await declineAppointment(deps, U1_ACTOR, repl.id);
    const b = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
      proposedByRole: "User",
    });
    await cancelAppointment(deps, U1_ACTOR, b);
    const c = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Confirmed",
    });
    await recordNoShow(deps, STAFF_A_ACTOR, c);
    const rows = await q(
      "SELECT type, recipient_user_id, recipient_shelter_id FROM notifications ORDER BY created_at, id",
    );
    const summary = rows.map(
      (r) => `${r.type}:${r.recipient_user_id ? "user" : "shelter"}`,
    );
    expect(summary).toEqual([
      "appointment_confirmed:shelter",
      "appointment_replaced:user",
      "appointment_declined:shelter",
      "appointment_cancelled:shelter",
      "appointment_no_show:user",
    ]);
  });

  it("the link target is re-checked on the page: a revoked Staff member and another shelter see nothing", async () => {
    const id = await arrangeIntake(db.admin);
    await proposeAppointment(deps, U1_ACTOR, {
      kind: "intake",
      requestId: id,
      type: "Intake Handover",
      ...slot,
    });
    const [n] = await q(
      "SELECT type, target_type, target_id, recipient_shelter_id FROM notifications",
    );
    expect(n.recipient_shelter_id).toBe(S1);
    expect(
      notificationHref({
        id: "x",
        type: n.type,
        summary: "",
        targetType: n.target_type,
        targetId: n.target_id,
        recipientKind: "shelter",
        createdAt: new Date(),
      }),
    ).toBe(`/staff/intake/${id}`);
    const intake = buildIntakeDeps(db.pool);
    expect((await viewIntake(intake, STAFF_A_ACTOR, id)).kind).toBe("ok");
    expect(await viewIntake(intake, staffActor(STAFF_A, []), id)).toEqual({
      kind: "not_found",
    });
    expect(await viewIntake(intake, STAFF_C_ACTOR, id)).toEqual({
      kind: "not_found",
    });
  });
});

describe("probes on every appointment action (case 15 / access)", () => {
  async function fixture() {
    const app = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Approved for Visit",
    });
    await db.admin.query(
      "UPDATE pets SET availability = 'On Hold' WHERE id = $1",
      [PET_P],
    );
    const pending = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
    });
    const confirmed = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Confirmed",
    });
    const handover = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Handover",
      status: "Confirmed",
    });
    return { app, pending, confirmed, handover };
  }

  const actors = [
    ["another user", U2_ACTOR, { kind: "not_found" }],
    ["a user with no requests", U3_ACTOR, { kind: "not_found" }],
    ["another shelter's Staff", STAFF_C_ACTOR, { kind: "not_found" }],
    ["a guest", null, { kind: "unauthenticated" }],
  ] as const;

  for (const [label, actor, expected] of actors) {
    it(`${label} is refused on every action and nothing changes`, async () => {
      const f = await fixture();
      const before = await q(
        "SELECT id, status, version FROM appointments ORDER BY id",
      );
      const results = [
        await proposeAppointment(deps, actor, {
          kind: "adoption",
          requestId: f.app,
          type: "Adoption Visit",
          ...slot,
        }),
        await confirmAppointment(deps, actor, f.pending),
        await declineAppointment(deps, actor, f.pending),
        await cancelAppointment(deps, actor, f.confirmed),
        await proposeNewTime(
          deps,
          actor,
          f.confirmed,
          slot,
          ...(await currentIntent(db.admin, f.confirmed)),
        ),
        await recordVisitOutcome(deps, actor, f.confirmed, {
          outcome: "Suitable",
        }),
        await recordNoShow(deps, actor, f.confirmed),
        await confirmAdoptionHandover(deps, actor, f.handover),
      ];
      for (const r of results) expect(r).toEqual(expected);
      expect(
        await q("SELECT id, status, version FROM appointments ORDER BY id"),
      ).toEqual(before);
      expect(await q("SELECT 1 FROM notifications")).toHaveLength(0);
    });
  }

  it("guessed, malformed and unknown appointment ids look identical", async () => {
    await fixture();
    for (const id of [
      "",
      "x",
      "00000000-0000-4000-8000-000000000000",
      "a1000000-0000-4000-8000-0000000000ff",
      "' OR 1=1 --",
    ]) {
      expect(await confirmAppointment(deps, STAFF_A_ACTOR, id)).toEqual({
        kind: "not_found",
      });
      expect(await cancelAppointment(deps, U1_ACTOR, id)).toEqual({
        kind: "not_found",
      });
      expect(await recordNoShow(deps, STAFF_A_ACTOR, id)).toEqual({
        kind: "not_found",
      });
    }
  });

  it("the owner cannot record outcomes, and Staff cannot answer a proposal they made", async () => {
    const f = await fixture();
    expect(
      await recordVisitOutcome(deps, U1_ACTOR, f.confirmed, {
        outcome: "Suitable",
      }),
    ).toEqual({ kind: "not_found" });
    expect(
      await confirmAppointment(deps, STAFF_A_ACTOR, f.pending),
    ).toMatchObject({ kind: "conflict", reason: "not_allowed" });
    expect(await appointmentStatus(db.admin, f.pending)).toBe(
      "Pending Confirmation",
    );
  });

  it("a request scope is taken from the stored request, not from the client input", async () => {
    const f = await fixture();
    // An appointment id of a request the actor cannot see cannot be reached through the actor's own request.
    const other = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_P,
      status: "Waitlisted",
    });
    const theirs = await arrangeAppointment(db.admin, {
      adoptionApplicationId: other,
      ownerUserId: U2,
      type: "Adoption Visit",
      status: "Pending Confirmation",
    });
    expect(await confirmAppointment(deps, U1_ACTOR, theirs)).toEqual({
      kind: "not_found",
    });
    expect(await appointmentStatus(db.admin, theirs)).toBe(
      "Pending Confirmation",
    );
    expect(f.app).toBeTruthy();
  });
});
