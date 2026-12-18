import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAdoptionDeps } from "../../../app/_composition/adoption";
import { buildSetAvailabilityDeps } from "../../../app/_composition/pet";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import {
  PET_P,
  S1,
  STAFF_A_ACTOR,
  STAFF_B_ACTOR,
  STAFF_C_ACTOR,
  U1,
  U1_ACTOR,
  U2,
  U3,
  arrangeApplication,
  petAvailability,
  resetData,
  seedAcceptanceData,
  statusOf,
  rounds,
} from "../../../test-support/fixtures";
import { setPetAvailability } from "../../pet/application/set-availability";
import type { AdoptionDeps, AppointmentCanceller } from "../application/ports";
import {
  approveForVisit,
  closeApplication,
  rejectApplication,
  requestInformation,
  startReview,
} from "../application/review";
import { getApplicationForStaff, listPool } from "../application/staff-queries";

let db: TestDatabase;
let deps: AdoptionDeps;
const cancelled: string[] = [];
const canceller: AppointmentCanceller = {
  async cancelActive(_tx, request) {
    cancelled.push(request.id);
  },
};

beforeAll(async () => {
  db = await createTestDatabase("pawlink_adoption_review_test");
  await seedAcceptanceData(db.admin);
  deps = { ...buildAdoptionDeps(db.pool), appointments: canceller };
});

afterAll(async () => {
  await db?.close();
});

beforeEach(async () => {
  await resetData(db.admin);
  cancelled.length = 0;
});

const count = async (sql: string) =>
  (await db.admin.query(sql)).rows[0].n as number;
const app = (userId: string, status: string, petId = PET_P) =>
  arrangeApplication(db.admin, { userId, petId, status });

describe("shelter scope (case 03, staff side)", () => {
  it("answers another shelter's Staff exactly like a missing record, for reads and writes", async () => {
    const id = await app(U1, "Under Review");
    const missing = "d0000000-0000-4000-8000-0000000000ff";
    for (const run of [
      (a: string) => startReview(deps, STAFF_C_ACTOR, a),
      (a: string) => requestInformation(deps, STAFF_C_ACTOR, a, "câu hỏi"),
      (a: string) => approveForVisit(deps, STAFF_C_ACTOR, a),
      (a: string) => rejectApplication(deps, STAFF_C_ACTOR, a, "lý do"),
      (a: string) => closeApplication(deps, STAFF_C_ACTOR, a, "lý do"),
      (a: string) => getApplicationForStaff(deps, STAFF_C_ACTOR, a),
    ]) {
      expect(await run(id)).toEqual({ kind: "not_found" });
      expect(await run(missing)).toEqual({ kind: "not_found" });
      expect(await run("abc")).toEqual({ kind: "not_found" });
    }
    expect(await statusOf(db.admin, id)).toBe("Under Review");
  });

  it("refuses a guest and a User on every staff action", async () => {
    const id = await app(U1, "Under Review");
    expect((await approveForVisit(deps, null, id)).kind).toBe(
      "unauthenticated",
    );
    expect(await approveForVisit(deps, U1_ACTOR, id)).toEqual({
      kind: "not_found",
    });
    expect(await rejectApplication(deps, U1_ACTOR, id, "x")).toEqual({
      kind: "not_found",
    });
    expect(await getApplicationForStaff(deps, U1_ACTOR, id)).toEqual({
      kind: "not_found",
    });
    expect(await statusOf(db.admin, id)).toBe("Under Review");
  });

  it("ignores a revoked membership at once", async () => {
    const id = await app(U1, "Submitted");
    const revoked = { ...STAFF_A_ACTOR, shelterIds: [] };
    expect(await startReview(deps, revoked, id)).toEqual({ kind: "not_found" });
  });
});

describe("decisions", () => {
  it("starts review and notifies the applicant; a repeat is safe", async () => {
    const id = await app(U1, "Submitted");
    expect(await startReview(deps, STAFF_A_ACTOR, id)).toEqual({
      kind: "ok",
      repeated: false,
    });
    expect(await statusOf(db.admin, id)).toBe("Under Review");
    expect(await startReview(deps, STAFF_A_ACTOR, id)).toEqual({
      kind: "ok",
      repeated: true,
    });
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_events WHERE event_type = 'review_started'",
      ),
    ).toBe(1);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM notifications WHERE type = 'application_review_started'",
      ),
    ).toBe(1);
  });

  it("refuses to start review from another status", async () => {
    const id = await app(U1, "Waitlisted");
    const r = await startReview(deps, STAFF_A_ACTOR, id);
    expect(r.kind === "conflict" && r.reason).toBe("not_submitted");
  });

  it("records a question and moves to Needs Information (case 04)", async () => {
    const id = await app(U1, "Under Review");
    expect(
      await requestInformation(deps, STAFF_A_ACTOR, id, "Bạn có sân không?"),
    ).toEqual({ kind: "ok", repeated: false });
    expect(await statusOf(db.admin, id)).toBe("Needs Information");
    expect(
      (
        await db.admin.query(
          "SELECT question FROM adoption_information_requests",
        )
      ).rows,
    ).toEqual([{ question: "Bạn có sân không?" }]);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM notifications WHERE type = 'information_requested'",
      ),
    ).toBe(1);
  });

  it("requires a question and an Under Review application", async () => {
    const id = await app(U1, "Under Review");
    expect((await requestInformation(deps, STAFF_A_ACTOR, id, "  ")).kind).toBe(
      "validation",
    );
    const submitted = await app(U2, "Submitted");
    const r = await requestInformation(
      deps,
      STAFF_A_ACTOR,
      submitted,
      "câu hỏi",
    );
    expect(r.kind === "conflict" && r.reason).toBe("not_under_review");
  });

  it("rejects with a required reason and refuses a disallowed transition", async () => {
    const id = await app(U1, "Under Review");
    expect((await rejectApplication(deps, STAFF_A_ACTOR, id, " ")).kind).toBe(
      "validation",
    );
    expect(await statusOf(db.admin, id)).toBe("Under Review");
    expect(
      await rejectApplication(deps, STAFF_A_ACTOR, id, "Chưa phù hợp"),
    ).toEqual({ kind: "ok", repeated: false });
    expect(await statusOf(db.admin, id)).toBe("Rejected");
    const waitlisted = await app(U2, "Waitlisted");
    const r = await rejectApplication(deps, STAFF_A_ACTOR, waitlisted, "lý do");
    expect(r.kind === "conflict" && r.reason).toBe("invalid_transition");
  });

  it("closes with a reason, cancels appointments, and repeating returns the saved result", async () => {
    const id = await app(U1, "Needs Information");
    expect(
      await closeApplication(deps, STAFF_A_ACTOR, id, "Không liên lạc được"),
    ).toEqual({ kind: "ok", repeated: false });
    expect(
      await closeApplication(deps, STAFF_A_ACTOR, id, "Không liên lạc được"),
    ).toEqual({ kind: "ok", repeated: true });
    expect(await statusOf(db.admin, id)).toBe("Closed");
    expect(cancelled).toEqual([id]);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_events WHERE event_type = 'closed'",
      ),
    ).toBe(1);
  });
});

describe("approve for visit: one atomic hold (case 05)", () => {
  it("selects the holder, holds the pet, waitlists every competitor, and notifies each privately", async () => {
    const a1 = await app(U1, "Under Review");
    const a2 = await app(U2, "Under Review");
    const a3 = await app(U3, "Needs Information");
    expect(await approveForVisit(deps, STAFF_A_ACTOR, a1)).toEqual({
      kind: "ok",
      repeated: false,
    });
    expect(await statusOf(db.admin, a1)).toBe("Approved for Visit");
    expect(await statusOf(db.admin, a2)).toBe("Waitlisted");
    expect(await statusOf(db.admin, a3)).toBe("Waitlisted");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
    const n = (
      await db.admin.query(
        "SELECT recipient_user_id, type FROM notifications ORDER BY type, recipient_user_id",
      )
    ).rows;
    expect(n).toHaveLength(3);
    expect(
      n
        .filter((x) => x.type === "application_selected")
        .map((x) => x.recipient_user_id),
    ).toEqual([U1]);
    expect(
      n
        .filter((x) => x.type === "application_waitlisted")
        .map((x) => x.recipient_user_id)
        .sort(),
    ).toEqual([U2, U3].sort());
  });

  it("never reveals the holder or other applicants in a competitor's notification", async () => {
    await db.admin.query(
      "INSERT INTO adoption_applications (user_id, pet_id, shelter_id, status, contact_name, contact_phone, contact_address, housing_type, experience, care_plan, policy_version_id, policy_snapshot, acknowledged_at) VALUES ($1,$2,$3,'Under Review','TênNgườiMột','0912345678','Địa chỉ 123','House','kn','cs','31111111-1111-4111-8111-111111111111','s', now())",
      [U1, PET_P, S1],
    );
    const holder = (
      await db.admin.query("SELECT id FROM adoption_applications")
    ).rows[0].id as string;
    await app(U2, "Under Review");
    await approveForVisit(deps, STAFF_A_ACTOR, holder);
    const forU2 = (
      await db.admin.query(
        "SELECT summary FROM notifications WHERE recipient_user_id = $1",
        [U2],
      )
    ).rows
      .map((r) => r.summary as string)
      .join(" ");
    expect(forU2.length).toBeGreaterThan(0);
    expect(forU2).not.toContain("TênNgườiMột");
    expect(forU2).not.toContain(U1);
  });

  it("lets exactly one of two simultaneous approvals win, over many rounds", async () => {
    for (let round = 0; round < rounds(25); round += 1) {
      await resetData(db.admin);
      const a1 = await app(U1, "Under Review");
      const a2 = await app(U2, "Under Review");
      const [r1, r2] = await Promise.all([
        approveForVisit(deps, STAFF_A_ACTOR, a1),
        approveForVisit(deps, STAFF_B_ACTOR, a2),
      ]);
      const oks = [r1, r2].filter((r) => r.kind === "ok");
      expect(oks).toHaveLength(1);
      const lost = [r1, r2].find((r) => r.kind !== "ok");
      expect(lost?.kind).toBe("conflict");
      expect(
        await count(
          "SELECT count(*)::int AS n FROM adoption_applications WHERE status = 'Approved for Visit'",
        ),
      ).toBe(1);
      expect(
        await count(
          "SELECT count(*)::int AS n FROM adoption_applications WHERE status = 'Waitlisted'",
        ),
      ).toBe(1);
      expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
    }
  });

  it("handles three applicants approved at once", async () => {
    const ids = [
      await app(U1, "Under Review"),
      await app(U2, "Under Review"),
      await app(U3, "Under Review"),
    ];
    const actors = [STAFF_A_ACTOR, STAFF_B_ACTOR, STAFF_A_ACTOR];
    const results = await Promise.all(
      ids.map((id, i) => approveForVisit(deps, actors[i]!, id)),
    );
    expect(results.filter((r) => r.kind === "ok")).toHaveLength(1);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_applications WHERE status = 'Approved for Visit'",
      ),
    ).toBe(1);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_applications WHERE status = 'Waitlisted'",
      ),
    ).toBe(2);
  });

  it("refuses a second approval on a stale view and leaves everything as it was", async () => {
    const a1 = await app(U1, "Under Review");
    const a2 = await app(U2, "Under Review");
    await approveForVisit(deps, STAFF_A_ACTOR, a1);
    const r = await approveForVisit(deps, STAFF_B_ACTOR, a2);
    expect(r.kind).toBe("conflict");
    expect(await statusOf(db.admin, a2)).toBe("Waitlisted");
    expect(await statusOf(db.admin, a1)).toBe("Approved for Visit");
  });

  it.each(["Not Ready", "Adopted", "On Hold"])(
    "refuses when the pet is %s at write time",
    async (availability) => {
      const id = await app(U1, "Under Review");
      await db.admin.query("UPDATE pets SET availability = $2 WHERE id = $1", [
        PET_P,
        availability,
      ]);
      const r = await approveForVisit(deps, STAFF_A_ACTOR, id);
      expect(r.kind).toBe("conflict");
      expect(await statusOf(db.admin, id)).toBe("Under Review");
    },
  );

  it("refuses an application that is not Under Review", async () => {
    const id = await app(U1, "Submitted");
    const r = await approveForVisit(deps, STAFF_A_ACTOR, id);
    expect(r.kind === "conflict" && r.reason).toBe("not_under_review");
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
  });

  it("is safe to repeat: one holder, one event, one notification", async () => {
    const id = await app(U1, "Under Review");
    await approveForVisit(deps, STAFF_A_ACTOR, id);
    expect(await approveForVisit(deps, STAFF_A_ACTOR, id)).toEqual({
      kind: "ok",
      repeated: true,
    });
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_events WHERE event_type = 'selected_for_visit'",
      ),
    ).toBe(1);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM notifications WHERE type = 'application_selected'",
      ),
    ).toBe(1);
  });

  it("leaves the database as the only guard: a second holder is impossible even by direct insert", async () => {
    await app(U1, "Approved for Visit");
    await expect(app(U2, "Approved for Handover")).rejects.toThrow();
  });
});

describe("releasing the hold (case 06, staff side)", () => {
  it("rejecting the holder of an eligible pet frees the pet and returns the waitlist to review without choosing anyone", async () => {
    const holder = await app(U1, "Under Review");
    const waiting = await app(U2, "Under Review");
    await approveForVisit(deps, STAFF_A_ACTOR, holder);
    expect(
      await rejectApplication(deps, STAFF_A_ACTOR, holder, "Không phù hợp"),
    ).toEqual({ kind: "ok", repeated: false });
    expect(await statusOf(db.admin, holder)).toBe("Rejected");
    expect(await statusOf(db.admin, waiting)).toBe("Under Review");
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_applications WHERE status IN ('Approved for Visit','Approved for Handover')",
      ),
    ).toBe(0);
    expect(cancelled).toContain(holder);
  });

  it("closing the holder behaves the same", async () => {
    const holder = await app(U1, "Under Review");
    const waiting = await app(U2, "Under Review");
    await approveForVisit(deps, STAFF_A_ACTOR, holder);
    await closeApplication(deps, STAFF_A_ACTOR, holder, "Lý do vận hành");
    expect(await statusOf(db.admin, holder)).toBe("Closed");
    expect(await statusOf(db.admin, waiting)).toBe("Under Review");
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
  });

  it("a Staff can choose a new holder after the release", async () => {
    const holder = await app(U1, "Under Review");
    const waiting = await app(U2, "Under Review");
    await approveForVisit(deps, STAFF_A_ACTOR, holder);
    await rejectApplication(deps, STAFF_A_ACTOR, holder, "lý do");
    expect(await approveForVisit(deps, STAFF_A_ACTOR, waiting)).toEqual({
      kind: "ok",
      repeated: false,
    });
    expect(await statusOf(db.admin, waiting)).toBe("Approved for Visit");
  });
});

describe("pet becomes Not Ready while on hold (case 07, D2-A)", () => {
  async function onHoldWithWaitlist() {
    const holder = await app(U1, "Under Review");
    const waiting = await app(U2, "Under Review");
    await approveForVisit(deps, STAFF_A_ACTOR, holder);
    return { holder, waiting };
  }
  const setDeps = () => ({ ...buildSetAvailabilityDeps(db.pool) });

  it("closes every active application with a reason, cancels appointments, and notifies each applicant", async () => {
    const { holder, waiting } = await onHoldWithWaitlist();
    const adoption = { ...buildAdoptionDeps(db.pool), appointments: canceller };
    const set = buildSetAvailabilityDeps(db.pool);
    set.onNotReady = {
      onNotReadyWhileOnHold: async (tx, petId, actor) => {
        const { closeApplicationsForNotReady } =
          await import("../application/review");
        await closeApplicationsForNotReady(adoption, tx, petId, actor);
      },
    };
    cancelled.length = 0;
    expect(
      await setPetAvailability(
        set,
        STAFF_A_ACTOR,
        PET_P,
        "Not Ready",
        "Needs care",
      ),
    ).toEqual({ kind: "ok", repeated: false });
    expect(await petAvailability(db.admin, PET_P)).toBe("Not Ready");
    for (const id of [holder, waiting]) {
      expect(await statusOf(db.admin, id)).toBe("Closed");
      const reason = (
        await db.admin.query(
          "SELECT status_reason FROM adoption_applications WHERE id = $1",
          [id],
        )
      ).rows[0].status_reason as string;
      expect(reason.length).toBeGreaterThan(0);
    }
    expect([...cancelled].sort()).toEqual([holder, waiting].sort());
    expect(
      await count(
        "SELECT count(*)::int AS n FROM notifications WHERE type = 'application_closed'",
      ),
    ).toBe(2);
  });

  it("does not reopen closed applications when the pet becomes Available again, and takes new ones", async () => {
    const { holder, waiting } = await onHoldWithWaitlist();
    const set = setDeps();
    await setPetAvailability(
      set,
      STAFF_A_ACTOR,
      PET_P,
      "Not Ready",
      "Needs care",
    );
    expect(
      await setPetAvailability(set, STAFF_A_ACTOR, PET_P, "Available"),
    ).toEqual({ kind: "ok", repeated: false });
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
    expect(await statusOf(db.admin, holder)).toBe("Closed");
    expect(await statusOf(db.admin, waiting)).toBe("Closed");
    const { submitApplication } = await import("../application/submit");
    const fresh = await submitApplication(deps, U1_ACTOR, {
      petId: PET_P,
      policyVersionId: "31111111-1111-4111-8111-111111111111",
      raw: {
        contactName: "A",
        contactPhone: "0912345678",
        contactAddress: "Địa chỉ 123",
        housingType: "House",
        housingNotes: "",
        experience: "x",
        carePlan: "y",
        acknowledged: "yes",
      },
    });
    expect(fresh.kind).toBe("ok");
  });

  it("changes nothing for another shelter's Staff, a User, a guest, or an adopted pet", async () => {
    const set = setDeps();
    expect(
      await setPetAvailability(set, STAFF_C_ACTOR, PET_P, "Not Ready"),
    ).toEqual({ kind: "not_found" });
    expect(await setPetAvailability(set, U1_ACTOR, PET_P, "Not Ready")).toEqual(
      { kind: "not_found" },
    );
    expect((await setPetAvailability(set, null, PET_P, "Not Ready")).kind).toBe(
      "unauthenticated",
    );
    await db.admin.query(
      "UPDATE pets SET availability = 'Adopted' WHERE id = $1",
      [PET_P],
    );
    const adopted = await setPetAvailability(
      set,
      STAFF_A_ACTOR,
      PET_P,
      "Not Ready",
    );
    expect(adopted).toEqual({ kind: "conflict", reason: "adopted" });
    expect(await petAvailability(db.admin, PET_P)).toBe("Adopted");
  });

  it("leaves applications alone when an Available pet becomes Not Ready", async () => {
    const id = await app(U1, "Under Review");
    await setPetAvailability(setDeps(), STAFF_A_ACTOR, PET_P, "Not Ready");
    expect(await statusOf(db.admin, id)).toBe("Under Review");
  });
});

describe("all or nothing (case 14)", () => {
  async function setup() {
    const a1 = await app(U1, "Under Review");
    const a2 = await app(U2, "Under Review");
    return { a1, a2 };
  }
  const snapshot = async () => ({
    apps: (
      await db.admin.query(
        "SELECT id, status FROM adoption_applications ORDER BY id",
      )
    ).rows,
    pet: await petAvailability(db.admin, PET_P),
    events: await count("SELECT count(*)::int AS n FROM adoption_events"),
    notifications: await count("SELECT count(*)::int AS n FROM notifications"),
  });

  it("rolls back the hold when publishing notifications fails after the application and pet were updated", async () => {
    const { a1 } = await setup();
    const before = await snapshot();
    const failing: AdoptionDeps = {
      ...deps,
      notifications: {
        publish: async () => {
          throw new Error("injected failure");
        },
      },
    };
    await expect(approveForVisit(failing, STAFF_A_ACTOR, a1)).rejects.toThrow(
      "injected failure",
    );
    expect(await snapshot()).toEqual(before);
  });

  it("rolls back when the pet cannot be held, with no application left as holder", async () => {
    const { a1 } = await setup();
    const before = await snapshot();
    const failingPets = Object.assign(Object.create(deps.pets), {
      hold: async () => {
        throw new Error("pet update failed");
      },
    });
    const failing: AdoptionDeps = { ...deps, pets: failingPets };
    await expect(approveForVisit(failing, STAFF_A_ACTOR, a1)).rejects.toThrow(
      "pet update failed",
    );
    expect(await snapshot()).toEqual(before);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_applications WHERE status = 'Approved for Visit'",
      ),
    ).toBe(0);
  });

  it("rolls back a waitlist update failing midway, so no pet has a holder while a competitor is still Under Review", async () => {
    const { a1 } = await setup();
    const before = await snapshot();
    let events = 0;
    const failing: AdoptionDeps = {
      ...deps,
      repo: Object.assign(
        Object.create(Object.getPrototypeOf(deps.repo)),
        deps.repo,
        {
          addEvent: async (tx: never, e: { eventType: string }) => {
            events += 1;
            if (e.eventType === "waitlisted")
              throw new Error("waitlist step failed");
            return deps.repo.addEvent(tx, e as never);
          },
        },
      ),
    };
    await expect(approveForVisit(failing, STAFF_A_ACTOR, a1)).rejects.toThrow(
      "waitlist step failed",
    );
    expect(events).toBeGreaterThan(1);
    expect(await snapshot()).toEqual(before);
  });

  it("rolls back a rejection of the holder when releasing the waitlist fails", async () => {
    const { a1 } = await setup();
    await approveForVisit(deps, STAFF_A_ACTOR, a1);
    const before = await snapshot();
    const failing: AdoptionDeps = {
      ...deps,
      appointments: {
        cancelActive: async () => {
          throw new Error("cancel failed");
        },
      },
    };
    await expect(
      rejectApplication(failing, STAFF_A_ACTOR, a1, "lý do"),
    ).rejects.toThrow("cancel failed");
    expect(await snapshot()).toEqual(before);
  });
});

describe("pool (UC20, OP07)", () => {
  it("lists only the shelter's applications, in a stable order, with filters", async () => {
    const a = await app(U1, "Submitted");
    await app(U2, "Under Review");
    await arrangeApplication(db.admin, {
      userId: U3,
      petId: "c1000000-0000-4000-8000-000000000003",
      shelterId: "22222222-2222-4222-8222-222222222222",
      status: "Submitted",
      policyVersionId: "32222222-2222-4222-8222-222222222222",
    });
    const all = await listPool(deps, STAFF_A_ACTOR, {});
    expect(all.kind === "ok" && all.total).toBe(2);
    expect(all.kind === "ok" && all.items[0]?.id).toBe(a);
    const filtered = await listPool(deps, STAFF_A_ACTOR, {
      status: "Under Review",
    });
    expect(
      filtered.kind === "ok" && filtered.items.map((i) => i.status),
    ).toEqual(["Under Review"]);
    const other = await listPool(deps, STAFF_C_ACTOR, {});
    expect(other.kind === "ok" && other.total).toBe(1);
    expect(
      other.kind === "ok" && other.items.every((i) => i.petName === "Luna"),
    ).toBe(true);
  });

  it("pages at 20 and returns the same order twice", async () => {
    for (let i = 0; i < 23; i += 1) {
      await db.admin.query("DELETE FROM users WHERE email = $1", [
        `bulk${i}@example.test`,
      ]);
      const u = (
        await db.admin.query(
          "INSERT INTO users (email, display_name, password_hash, role) VALUES ($1,'b','h','User') RETURNING id",
          [`bulk${i}@example.test`],
        )
      ).rows[0].id as string;
      await arrangeApplication(db.admin, {
        userId: u,
        petId: PET_P,
        status: "Submitted",
      });
    }
    const p1 = await listPool(deps, STAFF_A_ACTOR, {});
    const p2 = await listPool(deps, STAFF_A_ACTOR, { page: "2" });
    const again = await listPool(deps, STAFF_A_ACTOR, {});
    expect(p1.kind === "ok" && p1.items).toHaveLength(20);
    expect(p2.kind === "ok" && p2.items).toHaveLength(3);
    expect(p1.kind === "ok" && p1.total).toBe(23);
    expect(again.kind === "ok" && again.items.map((i) => i.id)).toEqual(
      p1.kind === "ok" ? p1.items.map((i) => i.id) : [],
    );
  });

  it("rejects invalid parameters, and shows nothing to Staff without a membership or a User", async () => {
    expect((await listPool(deps, STAFF_A_ACTOR, { status: "Nope" })).kind).toBe(
      "validation",
    );
    expect(
      await listPool(deps, { ...STAFF_A_ACTOR, shelterIds: [] }, {}),
    ).toEqual({ kind: "not_found" });
    expect(await listPool(deps, U1_ACTOR, {})).toEqual({ kind: "not_found" });
    expect((await listPool(deps, null, {})).kind).toBe("unauthenticated");
  });

  it("offers only valid decisions on the application page", async () => {
    const id = await app(U1, "Under Review");
    const r = await getApplicationForStaff(deps, STAFF_A_ACTOR, id);
    expect(r.kind === "ok" && r.application.decisions).toEqual([
      "request_information",
      "approve_for_visit",
      "reject",
      "close",
    ]);
    await db.admin.query(
      "UPDATE pets SET availability = 'On Hold' WHERE id = $1",
      [PET_P],
    );
    const held = await getApplicationForStaff(deps, STAFF_A_ACTOR, id);
    expect(held.kind === "ok" && held.application.decisions).not.toContain(
      "approve_for_visit",
    );
  });
});
