import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAppointmentDeps } from "../../../app/_composition/appointment";
import {
  appointmentStatus,
  arrangeAppointment,
  arrangeApplication,
  arrangeIntake,
  PET_P,
  PET_Q,
  resetData,
  rounds,
  seedAcceptanceData,
  STAFF_A_ACTOR,
  STAFF_C_ACTOR,
  U1,
  U1_ACTOR,
  U2_ACTOR,
} from "../../../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import type { Actor } from "../../identity/application/contracts";
import type { AppointmentDeps } from "../application/ports";
import { confirmAppointment, proposeNewTime } from "../application/scheduling";

let db: TestDatabase;
let deps: AppointmentDeps;
const NOW = new Date("2030-01-01T00:00:00Z");

beforeAll(async () => {
  db = await createTestDatabase("pawlink_appointment_intent_test");
  await seedAcceptanceData(db.admin);
  deps = { ...buildAppointmentDeps(db.pool), clock: { now: () => NOW } };
});
afterAll(async () => {
  await db?.close();
});
beforeEach(async () => {
  await resetData(db.admin);
});

const slot = { date: "2030-02-03", time: "15:00", location: "Cổng trạm" };
const q = async (sql: string, p: unknown[] = []) =>
  (await db.admin.query(sql, p)).rows;
const count = async (sql: string, p: unknown[] = []) =>
  Number((await q(sql, p))[0].n);
const PENDING = "Pending Confirmation";

type Intent = "counter" | "reschedule";
const go = (
  actor: Actor | null,
  id: string,
  intent: unknown,
  expected: unknown,
  input = slot,
) => proposeNewTime(deps, actor, id, input, intent, expected);

/** The same guard applies to an adoption visit and to an intake handover. */
const KINDS = [
  {
    name: "adoption visit",
    arrange: async (status: string, second = false) => {
      const app = await arrangeApplication(db.admin, {
        userId: U1,
        petId: second ? PET_Q : PET_P,
        status: "Approved for Visit",
      });
      return arrangeAppointment(db.admin, {
        adoptionApplicationId: app,
        type: "Adoption Visit",
        status,
        proposedByRole: "Staff",
      });
    },
  },
  {
    name: "intake handover",
    arrange: async (status: string, _second = false) => {
      const id = await arrangeIntake(db.admin);
      return arrangeAppointment(db.admin, {
        intakeRequestId: id,
        type: "Intake Handover",
        status,
        proposedByRole: "Staff",
      });
    },
  },
];

const snapshot = async () => ({
  appointments: await count("SELECT count(*) n FROM appointments"),
  events: await count("SELECT count(*) n FROM appointment_events"),
  notices: await count("SELECT count(*) n FROM notifications"),
});

describe.each(KINDS)("explicit intent for a different time ($name)", (kind) => {
  it("a stale counter after the appointment was confirmed keeps it Confirmed and writes nothing", async () => {
    const a = await kind.arrange(PENDING);
    // The recipient opened the counter form (it saw Pending Confirmation), then confirmed in another tab.
    expect((await confirmAppointment(deps, U1_ACTOR, a)).kind).toBe("ok");
    const before = await snapshot();
    expect(await go(U1_ACTOR, a, "counter", PENDING)).toEqual({
      kind: "conflict",
      reason: "schedule_changed",
      data: { status: "Confirmed" },
    });
    expect(await appointmentStatus(db.admin, a)).toBe("Confirmed");
    expect(await snapshot()).toEqual(before);
  });

  it("a counter on a Confirmed appointment and a reschedule on a pending one are refused, never switched", async () => {
    const pending = await kind.arrange(PENDING);
    const confirmed = await kind.arrange("Confirmed", true);
    const before = await snapshot();
    expect(await go(U1_ACTOR, confirmed, "counter", "Confirmed")).toMatchObject(
      { kind: "conflict", reason: "schedule_changed" },
    );
    expect(await go(U1_ACTOR, pending, "reschedule", PENDING)).toMatchObject({
      kind: "conflict",
      reason: "schedule_changed",
    });
    expect(await appointmentStatus(db.admin, confirmed)).toBe("Confirmed");
    expect(await appointmentStatus(db.admin, pending)).toBe(PENDING);
    expect(await snapshot()).toEqual(before);
  });

  it("a state the party did not see is a conflict even with the right intent", async () => {
    const confirmed = await kind.arrange("Confirmed");
    const before = await snapshot();
    expect(await go(U1_ACTOR, confirmed, "reschedule", PENDING)).toMatchObject({
      kind: "conflict",
      reason: "schedule_changed",
    });
    expect(await snapshot()).toEqual(before);
  });

  it("a missing, unknown or malformed intent or state is refused", async () => {
    const a = await kind.arrange(PENDING);
    const before = await snapshot();
    for (const [intent, expected] of [
      [undefined, PENDING],
      ["counter", undefined],
      ["", ""],
      ["cancel", PENDING],
      ["counter", "Cancelled"],
    ] as const) {
      expect(await go(U1_ACTOR, a, intent, expected)).toMatchObject({
        kind: "conflict",
        reason: "schedule_changed",
      });
    }
    expect(await snapshot()).toEqual(before);
  });

  it("a valid counter by the recipient declines the old one and links a new pending one", async () => {
    const a = await kind.arrange(PENDING);
    const r = await go(U1_ACTOR, a, "counter", PENDING);
    expect(r.kind).toBe("ok");
    expect(await appointmentStatus(db.admin, a)).toBe("Declined");
    expect(
      await count(
        "SELECT count(*) n FROM appointments WHERE replaces_appointment_id = $1 AND status = 'Pending Confirmation'",
        [a],
      ),
    ).toBe(1);
  });

  it.each([
    ["the User", U1_ACTOR],
    ["Staff", STAFF_A_ACTOR],
  ] as const)(
    "a valid reschedule by %s cancels the Confirmed one at once and links a new pending one",
    async (_who, actor) => {
      const a = await kind.arrange("Confirmed");
      const r = await go(actor, a, "reschedule", "Confirmed");
      expect(r.kind).toBe("ok");
      expect(await appointmentStatus(db.admin, a)).toBe("Cancelled");
      expect(
        await count(
          "SELECT count(*) n FROM appointments WHERE replaces_appointment_id = $1 AND status = 'Pending Confirmation'",
          [a],
        ),
      ).toBe(1);
    },
  );

  it("an invalid time with the right intent is refused and the appointment is kept", async () => {
    const a = await kind.arrange("Confirmed");
    const before = await snapshot();
    const r = await go(U1_ACTOR, a, "reschedule", "Confirmed", {
      ...slot,
      date: "2020-01-01",
    });
    expect(r.kind).toBe("validation");
    expect(await appointmentStatus(db.admin, a)).toBe("Confirmed");
    expect(await snapshot()).toEqual(before);
  });

  it("another account and Staff of another shelter get not-found and nothing changes", async () => {
    const a = await kind.arrange(PENDING);
    const before = await snapshot();
    expect(await go(U2_ACTOR, a, "counter", PENDING)).toEqual({
      kind: "not_found",
    });
    expect(await go(STAFF_C_ACTOR, a, "counter", PENDING)).toEqual({
      kind: "not_found",
    });
    expect(await go(null, a, "counter", PENDING)).toEqual({
      kind: "unauthenticated",
    });
    expect(await snapshot()).toEqual(before);
  });

  it("the proposer cannot counter their own pending proposal", async () => {
    const a = await kind.arrange(PENDING);
    expect(await go(STAFF_A_ACTOR, a, "counter", PENDING)).toMatchObject({
      kind: "conflict",
      reason: "not_allowed",
    });
    expect(await appointmentStatus(db.admin, a)).toBe(PENDING);
  });

  it("confirm and counter at once: exactly one takes effect and the history matches (repeated rounds)", async () => {
    for (let i = 0; i < rounds(15); i++) {
      await resetData(db.admin);
      const a = await kind.arrange(PENDING);
      const [confirm, counter] = await Promise.all([
        confirmAppointment(deps, U1_ACTOR, a),
        go(U1_ACTOR, a, "counter" as Intent, PENDING),
      ]);
      const status = await appointmentStatus(db.admin, a);
      const replacements = await count(
        "SELECT count(*) n FROM appointments WHERE replaces_appointment_id = $1",
        [a],
      );
      if (status === "Confirmed") {
        expect(confirm.kind).toBe("ok");
        expect(counter.kind).not.toBe("ok");
        expect(replacements).toBe(0);
      } else {
        expect(status).toBe("Declined");
        expect(counter.kind).toBe("ok");
        expect(confirm.kind).not.toBe("ok");
        expect(replacements).toBe(1);
      }
    }
  });
});
