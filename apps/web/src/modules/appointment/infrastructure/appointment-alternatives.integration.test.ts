import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAppointmentDeps } from "../../../app/_composition/appointment";
import {
  appointmentStatus,
  arrangeAppointment,
  arrangeApplication,
  arrangeIntake,
  PET_P,
  PET_Q,
  rounds,
  resetData,
  seedAcceptanceData,
  STAFF_A_ACTOR,
  STAFF_C_ACTOR,
  statusOf,
  U1,
  U1_ACTOR,
  U2,
  U2_ACTOR,
  currentIntent,
} from "../../../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import type { AppointmentDeps } from "../application/ports";
import {
  cancelAppointment,
  confirmAppointment,
  declineAppointment,
  proposeAppointment,
  proposeNewTime,
} from "../application/scheduling";
import { recordNoShow } from "../application/outcomes";

// D9-A / BR15 / AC17: confirming one time cancels the other pending times of
// the same request and type, as one business event.
let db: TestDatabase;
let deps: AppointmentDeps;
const NOW = new Date("2030-01-01T00:00:00Z");
const REASON = "Another appointment confirmed";
const slot = { date: "2030-02-05", time: "10:00", location: "Cổng trạm" };

beforeAll(async () => {
  db = await createTestDatabase("pawlink_appointment_alternatives_test");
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
const statuses = async (ids: string[]) =>
  Promise.all(ids.map((id) => appointmentStatus(db.admin, id)));

type Kind = "Adoption Visit" | "Adoption Handover" | "Intake Handover";
/** A request that is eligible for the type, and the helper to add pending times to it. */
async function request(type: Kind, userId = U1) {
  if (type === "Intake Handover") {
    const intake = await arrangeIntake(db.admin, { userId });
    return {
      add: (
        status = "Pending Confirmation",
        proposedByRole?: "User" | "Staff",
      ) =>
        arrangeAppointment(db.admin, {
          intakeRequestId: intake,
          ownerUserId: userId,
          type,
          status,
          proposedByRole,
        }),
      id: intake,
    };
  }
  const app = await arrangeApplication(db.admin, {
    userId,
    petId: PET_P,
    status:
      type === "Adoption Visit"
        ? "Approved for Visit"
        : "Approved for Handover",
  });
  if (type === "Adoption Handover") {
    await db.admin.query(
      "INSERT INTO adoption_visit_outcomes (application_id, appointment_id, outcome, decided_by) VALUES ($1, gen_random_uuid(), 'Suitable', $2)",
      [app, STAFF_A_ACTOR.userId],
    );
  }
  return {
    add: (status = "Pending Confirmation", proposedByRole?: "User" | "Staff") =>
      arrangeAppointment(db.admin, {
        adoptionApplicationId: app,
        ownerUserId: userId,
        type,
        status,
        proposedByRole,
      }),
    id: app,
  };
}

describe("AC17.1 choosing B among A, B and C", () => {
  for (const type of [
    "Adoption Visit",
    "Adoption Handover",
    "Intake Handover",
  ] as const) {
    it(`${type}: B is Confirmed, A and C are Cancelled with a traceable history`, async () => {
      const r = await request(type);
      const a = await r.add();
      const b = await r.add();
      const c = await r.add();
      const result = await confirmAppointment(deps, U1_ACTOR, b);
      expect(result.kind).toBe("ok");
      expect(await statuses([a, b, c])).toEqual([
        "Cancelled",
        "Confirmed",
        "Cancelled",
      ]);
      for (const id of [a, c]) {
        const [row] = await q("SELECT reason FROM appointments WHERE id = $1", [
          id,
        ]);
        expect(row.reason).toBe(REASON);
        const events = await q(
          "SELECT event_type, from_status, to_status, reason, caused_by_appointment_id, actor_user_id, created_at FROM appointment_events WHERE appointment_id = $1",
          [id],
        );
        expect(events).toHaveLength(1);
        expect(events[0]).toMatchObject({
          event_type: "auto_cancelled",
          from_status: "Pending Confirmation",
          to_status: "Cancelled",
          reason: REASON,
          caused_by_appointment_id: b,
          actor_user_id: U1,
        });
        expect(events[0].created_at).toBeInstanceOf(Date);
      }
      // Exactly one event for the winner too, and the request is untouched.
      expect(
        await count(
          "SELECT count(*) n FROM appointment_events WHERE appointment_id = $1",
          [b],
        ),
      ).toBe(1);
      if (type !== "Intake Handover") {
        expect(await statusOf(db.admin, r.id)).toBe(
          type === "Adoption Visit"
            ? "Approved for Visit"
            : "Approved for Handover",
        );
      }
    });
  }

  it("leaves other requests, other types and finished times untouched", async () => {
    const r = await request("Adoption Visit");
    const a = await r.add();
    const b = await r.add();
    const done = await r.add("Declined");
    const old = await r.add("Cancelled");
    // Another type on the same request (pending), another request of the same type.
    const otherType = await arrangeAppointment(db.admin, {
      adoptionApplicationId: r.id,
      type: "Adoption Handover",
      status: "Pending Confirmation",
    });
    const other = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_Q,
      status: "Approved for Visit",
    });
    const elsewhere = await arrangeAppointment(db.admin, {
      adoptionApplicationId: other,
      ownerUserId: U2,
      type: "Adoption Visit",
      status: "Pending Confirmation",
    });
    expect((await confirmAppointment(deps, U1_ACTOR, b)).kind).toBe("ok");
    expect(await statuses([a, b, done, old, otherType, elsewhere])).toEqual([
      "Cancelled",
      "Confirmed",
      "Declined",
      "Cancelled",
      "Pending Confirmation",
      "Pending Confirmation",
    ]);
    // The finished times kept their own history (none added).
    expect(
      await count(
        "SELECT count(*) n FROM appointment_events WHERE appointment_id = ANY($1)",
        [[done, old, otherType, elsewhere]],
      ),
    ).toBe(0);
  });

  it("cancels alternatives whoever proposed them", async () => {
    const r = await request("Adoption Visit");
    const fromStaff = await r.add("Pending Confirmation", "Staff");
    const chosen = await r.add("Pending Confirmation", "Staff");
    const fromUser = await r.add("Pending Confirmation", "User");
    // The User chooses among Staff proposals; the User's own proposal is also discarded.
    expect((await confirmAppointment(deps, U1_ACTOR, chosen)).kind).toBe("ok");
    expect(await statuses([fromStaff, chosen, fromUser])).toEqual([
      "Cancelled",
      "Confirmed",
      "Cancelled",
    ]);
  });

  it("works in the other direction: Staff chooses among User proposals", async () => {
    const r = await request("Intake Handover");
    const a = await r.add("Pending Confirmation", "User");
    const b = await r.add("Pending Confirmation", "User");
    expect((await confirmAppointment(deps, STAFF_A_ACTOR, b)).kind).toBe("ok");
    expect(await statuses([a, b])).toEqual(["Cancelled", "Confirmed"]);
  });
});

describe("AC17.1-2 one combined notice per party", () => {
  it("sends the owner and the shelter one summary each, with no per-time alerts", async () => {
    const r = await request("Adoption Visit");
    await r.add();
    const b = await r.add();
    await r.add();
    await confirmAppointment(deps, U1_ACTOR, b);
    const rows = await q(
      "SELECT recipient_user_id, recipient_shelter_id, summary, type FROM notifications",
    );
    expect(rows).toHaveLength(2);
    expect(rows.filter((n) => n.recipient_user_id === U1)).toHaveLength(1);
    expect(
      rows.filter(
        (n) =>
          n.recipient_shelter_id === "11111111-1111-4111-8111-111111111111",
      ),
    ).toHaveLength(1);
    // Each summary names the chosen time and both discarded ones.
    for (const n of rows) {
      expect(n.summary).toContain("đã được xác nhận vào");
      expect(n.summary.split(";")).toHaveLength(2);
    }
  });

  it("keeps the ordinary single notice when there are no alternatives", async () => {
    const r = await request("Adoption Visit");
    const only = await r.add("Pending Confirmation", "Staff");
    await confirmAppointment(deps, U1_ACTOR, only);
    const rows = await q(
      "SELECT recipient_user_id, recipient_shelter_id FROM notifications",
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].recipient_user_id).toBeNull();
  });

  it("does not show another user's or shelter's inbox the update", async () => {
    const r = await request("Adoption Visit");
    await r.add();
    const b = await r.add();
    await confirmAppointment(deps, U1_ACTOR, b);
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE recipient_user_id = $1",
        [U2],
      ),
    ).toBe(0);
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE recipient_shelter_id = '22222222-2222-4222-8222-222222222222'",
      ),
    ).toBe(0);
  });
});

describe("AC17.1 many alternatives and long names (review of 690460b)", () => {
  const SHELTER = "11111111-1111-4111-8111-111111111111";
  async function many(n: number) {
    const r = await request("Adoption Visit");
    const ids: string[] = [];
    for (let i = 1; i <= n; i++) {
      ids.push(
        await arrangeAppointment(db.admin, {
          adoptionApplicationId: r.id,
          type: "Adoption Visit",
          status: "Pending Confirmation",
          startsAt: new Date(`2030-02-${String(i).padStart(2, "0")}T03:00:00Z`),
        }),
      );
    }
    return { r, ids };
  }

  for (const [n, name] of [
    [3, null],
    [20, null],
    [20, "Đ".repeat(80)],
  ] as const) {
    it(`choosing the second of ${n} times${name ? " with a 80-character pet name" : ""}: one Confirmed, the rest Cancelled, one notice per party`, async () => {
      if (name)
        await db.admin.query("UPDATE pets SET name = $2 WHERE id = $1", [
          PET_P,
          name,
        ]);
      const { ids } = await many(n);
      const result = await confirmAppointment(deps, U1_ACTOR, ids[1]!);
      expect(result.kind).toBe("ok");
      const all = await statuses(ids);
      expect(all.filter((x) => x === "Confirmed")).toHaveLength(1);
      expect(all[1]).toBe("Confirmed");
      expect(all.filter((x) => x === "Cancelled")).toHaveLength(n - 1);
      expect(all.filter((x) => x === "Pending Confirmation")).toHaveLength(0);
      // Full history for each discarded time and exactly one notice per party.
      expect(
        await count(
          "SELECT count(*) n FROM appointment_events WHERE event_type = 'auto_cancelled' AND caused_by_appointment_id = $1",
          [ids[1]],
        ),
      ).toBe(n - 1);
      const notes = await q(
        "SELECT recipient_user_id, recipient_shelter_id, summary FROM notifications",
      );
      expect(notes).toHaveLength(2);
      expect(notes.filter((x) => x.recipient_user_id === U1)).toHaveLength(1);
      expect(
        notes.filter((x) => x.recipient_shelter_id === SHELTER),
      ).toHaveLength(1);
      for (const note of notes) {
        expect(note.summary.length).toBeLessThanOrEqual(500);
        expect(note.summary).toContain("đã được xác nhận vào");
      }
      if (n === 20) expect(notes[0].summary).toContain("Đã huỷ 19 lịch khác");
      // A retry adds nothing.
      await confirmAppointment(deps, U1_ACTOR, ids[1]!);
      expect(await count("SELECT count(*) n FROM notifications")).toBe(2);
    });
  }
});

describe("AC17.2 who may choose, and what does not trigger it", () => {
  async function trio() {
    const r = await request("Adoption Visit");
    const a = await r.add("Pending Confirmation", "Staff");
    const b = await r.add("Pending Confirmation", "Staff");
    return { r, a, b };
  }
  const untouched = async (ids: string[]) =>
    expect(await statuses(ids)).toEqual(ids.map(() => "Pending Confirmation"));

  it("the proposer cannot choose their own time: nothing is cancelled", async () => {
    const { a, b } = await trio();
    const r = await confirmAppointment(deps, STAFF_A_ACTOR, b);
    expect(r.kind).toBe("conflict");
    await untouched([a, b]);
    expect(await count("SELECT count(*) n FROM notifications")).toBe(0);
  });

  it("another user or another shelter's Staff cannot choose", async () => {
    const { a, b } = await trio();
    expect((await confirmAppointment(deps, U2_ACTOR, b)).kind).toBe(
      "not_found",
    );
    expect((await confirmAppointment(deps, STAFF_C_ACTOR, b)).kind).toBe(
      "not_found",
    );
    await untouched([a, b]);
    expect(await count("SELECT count(*) n FROM appointment_events")).toBe(0);
  });

  it("declining one time leaves the others pending", async () => {
    const { a, b } = await trio();
    expect((await declineAppointment(deps, U1_ACTOR, a)).kind).toBe("ok");
    expect(await statuses([a, b])).toEqual([
      "Declined",
      "Pending Confirmation",
    ]);
  });

  it("a different time for one keeps the others pending", async () => {
    const { a, b } = await trio();
    expect(
      (
        await proposeNewTime(
          deps,
          U1_ACTOR,
          a,
          slot,
          ...(await currentIntent(db.admin, a)),
        )
      ).kind,
    ).toBe("ok");
    expect(await appointmentStatus(db.admin, a)).toBe("Declined");
    expect(await appointmentStatus(db.admin, b)).toBe("Pending Confirmation");
  });
});

describe("AC17.3 simultaneous, repeated and failing choices", () => {
  it("two confirmations at once leave exactly one Confirmed (repeated rounds)", async () => {
    for (let i = 0; i < rounds(15); i++) {
      await resetData(db.admin);
      const r = await request("Adoption Visit");
      const a = await r.add("Pending Confirmation", "Staff");
      const b = await r.add("Pending Confirmation", "Staff");
      const results = await Promise.all([
        confirmAppointment(deps, U1_ACTOR, a),
        confirmAppointment(deps, U1_ACTOR, b),
      ]);
      expect(results.filter((x) => x.kind === "ok")).toHaveLength(1);
      expect((await statuses([a, b])).sort()).toEqual([
        "Cancelled",
        "Confirmed",
      ]);
      // One choice: two summaries, one winning event and one automatic cancellation.
      expect(await count("SELECT count(*) n FROM notifications")).toBe(2);
      expect(
        await count(
          "SELECT count(*) n FROM appointment_events WHERE event_type = 'auto_cancelled'",
        ),
      ).toBe(1);
    }
  });

  it("a repeated request adds no history and no notification", async () => {
    const r = await request("Adoption Visit");
    await r.add();
    const b = await r.add();
    expect((await confirmAppointment(deps, U1_ACTOR, b)).kind).toBe("ok");
    const events = await count("SELECT count(*) n FROM appointment_events");
    const notes = await count("SELECT count(*) n FROM notifications");
    const again = await confirmAppointment(deps, U1_ACTOR, b);
    expect(again.kind).toBe("conflict");
    expect(await count("SELECT count(*) n FROM appointment_events")).toBe(
      events,
    );
    expect(await count("SELECT count(*) n FROM notifications")).toBe(notes);
  });

  async function failingAt(
    failing: AppointmentDeps,
    what: string,
  ): Promise<void> {
    const r = await request("Adoption Visit");
    const a = await r.add("Pending Confirmation", "Staff");
    const b = await r.add("Pending Confirmation", "Staff");
    const c = await r.add("Pending Confirmation", "Staff");
    const before = await q(
      "SELECT id, status, reason, version FROM appointments ORDER BY id",
    );
    await expect(confirmAppointment(failing, U1_ACTOR, b)).rejects.toThrow(
      what,
    );
    expect(
      await q(
        "SELECT id, status, reason, version FROM appointments ORDER BY id",
      ),
    ).toEqual(before);
    expect(await statuses([a, b, c])).toEqual([
      "Pending Confirmation",
      "Pending Confirmation",
      "Pending Confirmation",
    ]);
    expect(await count("SELECT count(*) n FROM appointment_events")).toBe(0);
    expect(await count("SELECT count(*) n FROM notifications")).toBe(0);
  }

  it("a failure while recording a cancellation rolls everything back", async () => {
    const failing: AppointmentDeps = {
      ...deps,
      repo: Object.assign(Object.create(deps.repo), {
        addEvent: async (tx: never, e: { eventType: string }) => {
          if (e.eventType === "auto_cancelled") throw new Error("event failed");
          return deps.repo.addEvent(tx, e as never);
        },
      }),
    };
    await failingAt(failing, "event failed");
  });

  it("a failure while delivering the notices rolls everything back", async () => {
    const failing: AppointmentDeps = {
      ...deps,
      notifications: {
        publish: async () => {
          throw new Error("inbox failed");
        },
      },
    };
    await failingAt(failing, "inbox failed");
  });
});

describe("AC17.4 a discarded time never comes back", () => {
  async function chosen() {
    const r = await request("Adoption Visit");
    const a = await r.add("Pending Confirmation", "Staff");
    const b = await r.add("Pending Confirmation", "Staff");
    const c = await r.add("Pending Confirmation", "Staff");
    await confirmAppointment(deps, U1_ACTOR, b);
    return { r, a, b, c };
  }

  it("cancelling the chosen time leaves the others Cancelled and they cannot be confirmed", async () => {
    const { a, b, c } = await chosen();
    expect((await cancelAppointment(deps, U1_ACTOR, b)).kind).toBe("ok");
    expect(await statuses([a, b, c])).toEqual([
      "Cancelled",
      "Cancelled",
      "Cancelled",
    ]);
    expect((await confirmAppointment(deps, U1_ACTOR, a)).kind).toBe("conflict");
    expect(await appointmentStatus(db.admin, a)).toBe("Cancelled");
  });

  it("rescheduling the chosen time does not revive the others", async () => {
    const { a, b, c } = await chosen();
    expect(
      (
        await proposeNewTime(
          deps,
          U1_ACTOR,
          b,
          slot,
          ...(await currentIntent(db.admin, b)),
        )
      ).kind,
    ).toBe("ok");
    expect(await statuses([a, c])).toEqual(["Cancelled", "Cancelled"]);
  });

  it("a no-show on the chosen time does not revive the others", async () => {
    const { a, b, c } = await chosen();
    expect((await recordNoShow(deps, STAFF_A_ACTOR, b, "User")).kind).toBe(
      "ok",
    );
    expect(await appointmentStatus(db.admin, b)).toBe("No-show");
    expect(await statuses([a, c])).toEqual(["Cancelled", "Cancelled"]);
  });

  it("an eligible fresh proposal still works afterwards", async () => {
    const { r, b } = await chosen();
    await cancelAppointment(deps, U1_ACTOR, b);
    const fresh = await proposeAppointment(deps, STAFF_A_ACTOR, {
      kind: "adoption",
      requestId: r.id,
      type: "Adoption Visit",
      ...slot,
    });
    expect(fresh.kind).toBe("ok");
    expect(
      await count(
        "SELECT count(*) n FROM appointments WHERE status = 'Pending Confirmation'",
      ),
    ).toBe(1);
  });
});
