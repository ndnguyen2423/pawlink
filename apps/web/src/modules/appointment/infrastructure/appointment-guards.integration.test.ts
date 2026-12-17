import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAdoptionDeps } from "../../../app/_composition/adoption";
import { buildAppointmentDeps } from "../../../app/_composition/appointment";
import {
  appointmentStatus,
  arrangeAppointment,
  arrangeApplication,
  arrangeIntake,
  PET_P,
  resetData,
  rounds,
  seedAcceptanceData,
  STAFF_A_ACTOR,
  U1,
  U1_ACTOR,
} from "../../../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import { withdrawApplication } from "../../adoption/application/withdraw";
import type { AppointmentDeps } from "../application/ports";
import { listAppointments } from "../application/queries";
import {
  cancelAppointment,
  declineAppointment,
  proposeNewTime,
} from "../application/scheduling";

// PAW-108 and PAW-109: the server decides under the lock, not the screen.
let db: TestDatabase;
let deps: AppointmentDeps;
const NOW = new Date("2030-01-01T00:00:00Z");

beforeAll(async () => {
  db = await createTestDatabase("pawlink_appointment_guards_test");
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
const PENDING = "Pending Confirmation";
const q = async (sql: string, p: unknown[] = []) =>
  (await db.admin.query(sql, p)).rows;
const count = async (sql: string) => Number((await q(sql))[0].n);
const snapshot = async () => ({
  appointments: await count("SELECT count(*) n FROM appointments"),
  events: await count("SELECT count(*) n FROM appointment_events"),
  notices: await count("SELECT count(*) n FROM notifications"),
});

/** One request of each kind in a given status, with the type its appointments use. */
const KINDS = [
  {
    name: "adoption visit",
    type: "Adoption Visit" as const,
    ended: ["Rejected", "Withdrawn", "Closed", "Completed"],
    active: "Approved for Visit",
    activeIneligible: "Approved for Handover",
    request: async (status: string) =>
      arrangeApplication(db.admin, { userId: U1, petId: PET_P, status }),
    appointment: (request: string, status: string) =>
      arrangeAppointment(db.admin, {
        adoptionApplicationId: request,
        type: "Adoption Visit",
        status,
        proposedByRole: "Staff",
      }),
  },
  {
    name: "intake handover",
    type: "Intake Handover" as const,
    ended: ["Received", "Declined", "Withdrawn", "Closed"],
    active: "Accepted for Handover",
    activeIneligible: "Under Review",
    request: async (status: string) => arrangeIntake(db.admin, { status }),
    appointment: (request: string, status: string) =>
      arrangeAppointment(db.admin, {
        intakeRequestId: request,
        type: "Intake Handover",
        status,
        proposedByRole: "Staff",
      }),
  },
];

describe.each(KINDS)("PAW-108 ended request ($name)", (kind) => {
  it.each(kind.ended)(
    "decline and cancel of a leftover appointment on a %s request are refused and write nothing",
    async (ended) => {
      const request = await kind.request(ended);
      const pending = await kind.appointment(request, PENDING);
      const confirmed = await kind.appointment(request, "Confirmed");
      const before = await snapshot();
      expect(await declineAppointment(deps, U1_ACTOR, pending)).toMatchObject({
        kind: "conflict",
        reason: "request_not_active",
      });
      expect(await cancelAppointment(deps, U1_ACTOR, pending)).toMatchObject({
        kind: "conflict",
        reason: "request_not_active",
      });
      expect(
        await cancelAppointment(deps, STAFF_A_ACTOR, confirmed),
      ).toMatchObject({ kind: "conflict", reason: "request_not_active" });
      expect(await appointmentStatus(db.admin, pending)).toBe(PENDING);
      expect(await appointmentStatus(db.admin, confirmed)).toBe("Confirmed");
      expect(await snapshot()).toEqual(before);
    },
  );

  it("a valid decline and cancel on an active request still work although the type is no longer eligible (AC18)", async () => {
    const request = await kind.request(kind.activeIneligible);
    const a = await kind.appointment(request, PENDING);
    const b = await kind.appointment(request, PENDING);
    expect((await declineAppointment(deps, U1_ACTOR, a)).kind).toBe("ok");
    expect((await cancelAppointment(deps, STAFF_A_ACTOR, b)).kind).toBe("ok");
    expect(await appointmentStatus(db.admin, a)).toBe("Declined");
    expect(await appointmentStatus(db.admin, b)).toBe("Cancelled");
    expect(await count("SELECT count(*) n FROM appointment_events")).toBe(2);
    expect(await count("SELECT count(*) n FROM notifications")).toBe(2);
  });

  it("the screen offers neither decline nor cancel on an ended request", async () => {
    const endedStatus = kind.ended[0] as string;
    const request = await kind.request(endedStatus);
    await kind.appointment(request, PENDING);
    const facts =
      kind.type === "Intake Handover"
        ? ({ kind: "intake", status: endedStatus } as const)
        : ({
            kind: "adoption",
            facts: {
              status: endedStatus,
              hasSuitableDecision: false,
              furtherReviewUnresolved: false,
            },
          } as const);
    const items = await listAppointments(
      deps,
      U1_ACTOR,
      request,
      "Asia/Ho_Chi_Minh",
      facts,
    );
    expect(items).toHaveLength(1);
    expect(items[0]?.actions).toEqual([]);
  });
});

describe("PAW-108 race with the ending of the request", () => {
  it("a decline and a withdrawal at the same moment give one consistent history", async () => {
    for (let i = 0; i < rounds(10); i++) {
      await resetData(db.admin);
      const app = await arrangeApplication(db.admin, {
        userId: U1,
        petId: PET_P,
        status: "Approved for Visit",
      });
      const a = await arrangeAppointment(db.admin, {
        adoptionApplicationId: app,
        type: "Adoption Visit",
        status: PENDING,
        proposedByRole: "Staff",
      });
      const adoption = buildAdoptionDeps(db.pool);
      const [declined] = await Promise.all([
        declineAppointment(deps, U1_ACTOR, a),
        withdrawApplication(adoption, U1_ACTOR, app),
      ]);
      const status = await appointmentStatus(db.admin, a);
      const events = await q(
        "SELECT event_type, to_status FROM appointment_events WHERE appointment_id = $1",
        [a],
      );
      // Either the decline came first (Declined, then nothing to cancel) or the
      // withdrawal came first (Cancelled, decline refused): never both.
      expect(events).toHaveLength(1);
      if (declined.kind === "ok") expect(status).toBe("Declined");
      else {
        // The decline saw either the cancelled appointment or the ended request.
        expect(declined.kind).toBe("conflict");
        expect(["stale", "request_not_active"]).toContain(
          (declined as { reason: string }).reason,
        );
        expect(status).toBe("Cancelled");
      }
    }
  }, 60_000);
});

describe.each(KINDS)(
  "PAW-109 counter while another time is Confirmed ($name)",
  (kind) => {
    it("refuses the counter, keeps A and B, and writes nothing", async () => {
      const request = await kind.request(kind.active);
      const a = await kind.appointment(request, "Confirmed");
      const b = await kind.appointment(request, PENDING);
      const before = await snapshot();
      expect(
        await proposeNewTime(deps, U1_ACTOR, b, slot, "counter", PENDING),
      ).toMatchObject({ kind: "conflict", reason: "confirmed_exists" });
      expect(await appointmentStatus(db.admin, a)).toBe("Confirmed");
      expect(await appointmentStatus(db.admin, b)).toBe(PENDING);
      expect(await snapshot()).toEqual(before);
    });

    it("still lets either party reschedule the Confirmed one", async () => {
      const request = await kind.request(kind.active);
      const a = await kind.appointment(request, "Confirmed");
      await kind.appointment(request, PENDING);
      const result = await proposeNewTime(
        deps,
        U1_ACTOR,
        a,
        slot,
        "reschedule",
        "Confirmed",
      );
      expect(result.kind).toBe("ok");
      expect(await appointmentStatus(db.admin, a)).toBe("Cancelled");
    });

    it("a counter of a pending time still works when nothing is Confirmed", async () => {
      const request = await kind.request(kind.active);
      const b = await kind.appointment(request, PENDING);
      expect(
        (await proposeNewTime(deps, U1_ACTOR, b, slot, "counter", PENDING))
          .kind,
      ).toBe("ok");
      expect(await appointmentStatus(db.admin, b)).toBe("Declined");
    });

    it("the screen does not offer a counter while another time of the type is Confirmed", async () => {
      const request = await kind.request(kind.active);
      await kind.appointment(request, "Confirmed");
      await kind.appointment(request, PENDING);
      const items = await listAppointments(
        deps,
        U1_ACTOR,
        request,
        "Asia/Ho_Chi_Minh",
      );
      const pending = items.find((i) => i.status === PENDING)!;
      expect(pending.actions).not.toContain("counter");
      expect(pending.actions).not.toContain("confirm");
      expect(pending.actions).toContain("decline");
      const confirmed = items.find((i) => i.status === "Confirmed")!;
      expect(confirmed.actions).toContain("reschedule");
    });
  },
);
