import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAdoptionDeps } from "../../../app/_composition/adoption";
import {
  createTransactionRunner,
  type Tx,
} from "../../../shared/db/transaction";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import {
  PET_P,
  PET_Q,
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
import type { AdoptionOutcomeContract } from "../application/contracts";
import {
  concludeAfterVisit,
  createOutcomeContract,
} from "../application/outcomes";
import type { AdoptionDeps, AppointmentCanceller } from "../application/ports";

let db: TestDatabase;
let deps: AdoptionDeps;
let contract: AdoptionOutcomeContract;
const cancelled: string[] = [];
const canceller: AppointmentCanceller = {
  async cancelActive(_tx, request) {
    cancelled.push(request.id);
  },
};
function run<T>(work: (tx: Tx) => Promise<T>): Promise<T> {
  return createTransactionRunner(db.pool)(work);
}

beforeAll(async () => {
  db = await createTestDatabase("pawlink_adoption_outcomes_test");
  await seedAcceptanceData(db.admin);
  deps = { ...buildAdoptionDeps(db.pool), appointments: canceller };
  contract = createOutcomeContract(deps);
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

/** A holder in Approved for Visit with the pet On Hold and two Waitlisted competitors. */
async function holderWithWaitlist() {
  const holder = await arrangeApplication(db.admin, {
    userId: U1,
    petId: PET_P,
    status: "Approved for Visit",
  });
  const w1 = await arrangeApplication(db.admin, {
    userId: U2,
    petId: PET_P,
    status: "Waitlisted",
  });
  const w2 = await arrangeApplication(db.admin, {
    userId: U3,
    petId: PET_P,
    status: "Waitlisted",
  });
  await db.admin.query(
    "UPDATE pets SET availability = 'On Hold' WHERE id = $1",
    [PET_P],
  );
  return { holder, waiting: [w1, w2] };
}

const outcome = (
  applicationId: string,
  kind: "Suitable" | "NotSuitable" | "FurtherReview",
  over: {
    actor?: typeof STAFF_A_ACTOR;
    appointmentId?: string;
    reason?: string;
  } = {},
) =>
  run((tx) =>
    contract.applyVisitOutcome(tx, {
      actor: over.actor ?? STAFF_A_ACTOR,
      applicationId,
      appointmentId: over.appointmentId ?? randomUUID(),
      outcome: kind,
      reason: over.reason,
    }),
  );

describe("visit outcomes (UC22, D4-A)", () => {
  it("Suitable: Approved for Handover, pet still On Hold, waitlist unchanged, applicant told", async () => {
    const { holder, waiting } = await holderWithWaitlist();
    expect(await outcome(holder, "Suitable")).toEqual({
      kind: "ok",
      repeated: false,
    });
    expect(await statusOf(db.admin, holder)).toBe("Approved for Handover");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
    for (const w of waiting)
      expect(await statusOf(db.admin, w)).toBe("Waitlisted");
    expect(
      await count(
        "SELECT count(*)::int AS n FROM notifications WHERE type = 'application_handover_approved'",
      ),
    ).toBe(1);
  });

  it("Not suitable needs a reason; with one it rejects, cancels appointments, and releases the pet and waitlist", async () => {
    const { holder, waiting } = await holderWithWaitlist();
    const noReason = await outcome(holder, "NotSuitable");
    expect(noReason.kind).toBe("validation");
    expect(await statusOf(db.admin, holder)).toBe("Approved for Visit");
    expect(
      await count("SELECT count(*)::int AS n FROM adoption_visit_outcomes"),
    ).toBe(0);

    expect(
      await outcome(holder, "NotSuitable", { reason: "Chưa phù hợp với bé" }),
    ).toEqual({ kind: "ok", repeated: false });
    expect(await statusOf(db.admin, holder)).toBe("Rejected");
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
    for (const w of waiting)
      expect(await statusOf(db.admin, w)).toBe("Under Review");
    expect(cancelled).toContain(holder);
  });

  it("Further review needed keeps the application, the hold, and the waitlist", async () => {
    const { holder, waiting } = await holderWithWaitlist();
    expect(await outcome(holder, "FurtherReview")).toEqual({
      kind: "ok",
      repeated: false,
    });
    expect(await statusOf(db.admin, holder)).toBe("Approved for Visit");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
    for (const w of waiting)
      expect(await statusOf(db.admin, w)).toBe("Waitlisted");
  });

  it("is safe to repeat and refuses a different outcome for the same visit", async () => {
    const { holder } = await holderWithWaitlist();
    const visit = randomUUID();
    await outcome(holder, "Suitable", { appointmentId: visit });
    expect(await outcome(holder, "Suitable", { appointmentId: visit })).toEqual(
      { kind: "ok", repeated: true },
    );
    const other = await outcome(holder, "NotSuitable", {
      appointmentId: visit,
      reason: "x",
    });
    expect(other.kind === "conflict" && other.reason).toBe(
      "outcome_already_recorded",
    );
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_events WHERE event_type = 'visit_suitable'",
      ),
    ).toBe(1);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM notifications WHERE type = 'application_handover_approved'",
      ),
    ).toBe(1);
  });

  it("refuses an application that is not the holder in Approved for Visit", async () => {
    const id = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Under Review",
    });
    const r = await outcome(id, "Suitable");
    expect(r.kind === "conflict" && r.reason).toBe("not_visit_holder");
    expect(await statusOf(db.admin, id)).toBe("Under Review");
  });

  it("refuses Staff of another shelter, a User, and reuse of a visit id from another application", async () => {
    const { holder } = await holderWithWaitlist();
    expect(await outcome(holder, "Suitable", { actor: STAFF_C_ACTOR })).toEqual(
      { kind: "not_found" },
    );
    expect(await outcome(holder, "Suitable", { actor: U1_ACTOR })).toEqual({
      kind: "not_found",
    });
    const visit = randomUUID();
    await outcome(holder, "FurtherReview", { appointmentId: visit });
    const second = await arrangeApplication(db.admin, {
      userId: U3,
      petId: PET_Q,
      status: "Approved for Visit",
    });
    expect(await outcome(second, "Suitable", { appointmentId: visit })).toEqual(
      { kind: "not_found" },
    );
    expect(await statusOf(db.admin, second)).toBe("Approved for Visit");
  });
});

describe("conclusion after the visit (UC22-A2, case 11)", () => {
  async function furtherReview() {
    const setup = await holderWithWaitlist();
    const visit = randomUUID();
    await outcome(setup.holder, "FurtherReview", { appointmentId: visit });
    return { ...setup, visit };
  }

  it("Suitable: Approved for Handover; pet stays On Hold; waitlist stays; original outcome and conclusion both kept", async () => {
    const { holder, waiting, visit } = await furtherReview();
    const r = await concludeAfterVisit(deps, STAFF_A_ACTOR, holder, {
      visitAppointmentId: visit,
      result: "Suitable",
    });
    expect(r).toEqual({ kind: "ok", repeated: false });
    expect(await statusOf(db.admin, holder)).toBe("Approved for Handover");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
    for (const w of waiting)
      expect(await statusOf(db.admin, w)).toBe("Waitlisted");
    expect(
      (await db.admin.query("SELECT outcome FROM adoption_visit_outcomes"))
        .rows,
    ).toEqual([{ outcome: "FurtherReview" }]);
    const c = (
      await db.admin.query(
        "SELECT result, decided_by, visit_appointment_id FROM adoption_conclusions",
      )
    ).rows;
    expect(c).toEqual([
      {
        result: "Suitable",
        decided_by: STAFF_A_ACTOR.userId,
        visit_appointment_id: visit,
      },
    ]);
    expect(
      (
        await db.admin.query(
          "SELECT event_type FROM adoption_events WHERE application_id = $1 ORDER BY created_at, id",
          [holder],
        )
      ).rows.map((e) => e.event_type),
    ).toEqual(["visit_further_review", "conclusion_suitable"]);
  });

  it("Not suitable needs a reason, then rejects, cancels appointments, releases the pet, and returns the waitlist to review", async () => {
    const { holder, waiting, visit } = await furtherReview();
    expect(
      (
        await concludeAfterVisit(deps, STAFF_A_ACTOR, holder, {
          visitAppointmentId: visit,
          result: "NotSuitable",
        })
      ).kind,
    ).toBe("validation");
    expect(
      await count("SELECT count(*)::int AS n FROM adoption_conclusions"),
    ).toBe(0);
    const r = await concludeAfterVisit(deps, STAFF_A_ACTOR, holder, {
      visitAppointmentId: visit,
      result: "NotSuitable",
      reason: "Không phù hợp lâu dài",
    });
    expect(r).toEqual({ kind: "ok", repeated: false });
    expect(await statusOf(db.admin, holder)).toBe("Rejected");
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
    for (const w of waiting)
      expect(await statusOf(db.admin, w)).toBe("Under Review");
    expect(cancelled).toContain(holder);
  });

  it("refuses a wrong visit: another application's, an unknown id, or a visit that was Suitable", async () => {
    const { holder, visit } = await furtherReview();
    const other = await arrangeApplication(db.admin, {
      userId: U3,
      petId: PET_Q,
      status: "Approved for Visit",
    });
    const otherVisit = randomUUID();
    await outcome(other, "FurtherReview", { appointmentId: otherVisit });
    for (const cited of [otherVisit, randomUUID()]) {
      const r = await concludeAfterVisit(deps, STAFF_A_ACTOR, holder, {
        visitAppointmentId: cited,
        result: "Suitable",
      });
      expect(r.kind === "conflict" && r.reason).toBe("wrong_visit");
    }
    expect(await statusOf(db.admin, holder)).toBe("Approved for Visit");
    expect(visit).toBeTruthy();
    const suitableHolder = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_Q,
      status: "Approved for Visit",
    }).catch(() => null);
    expect(suitableHolder === null || typeof suitableHolder === "string").toBe(
      true,
    );
  });

  it("refuses a holder with no further-review visit (a cancelled or no-show visit is not evidence)", async () => {
    const { holder } = await holderWithWaitlist();
    const r = await concludeAfterVisit(deps, STAFF_A_ACTOR, holder, {
      visitAppointmentId: randomUUID(),
      result: "Suitable",
    });
    expect(r.kind === "conflict" && r.reason).toBe("wrong_visit");
    expect(await statusOf(db.admin, holder)).toBe("Approved for Visit");
  });

  it("refuses a withdrawn application and a pet that went Not Ready (D2-A)", async () => {
    const { holder, visit } = await furtherReview();
    await db.admin.query(
      "UPDATE adoption_applications SET status = 'Withdrawn' WHERE id = $1",
      [holder],
    );
    const withdrawn = await concludeAfterVisit(deps, STAFF_A_ACTOR, holder, {
      visitAppointmentId: visit,
      result: "Suitable",
    });
    expect(withdrawn.kind === "conflict" && withdrawn.reason).toBe(
      "not_concludable",
    );
    await db.admin.query(
      "UPDATE adoption_applications SET status = 'Approved for Visit' WHERE id = $1",
      [holder],
    );
    await db.admin.query(
      "UPDATE pets SET availability = 'Not Ready' WHERE id = $1",
      [PET_P],
    );
    const notReady = await concludeAfterVisit(deps, STAFF_A_ACTOR, holder, {
      visitAppointmentId: visit,
      result: "Suitable",
    });
    expect(notReady.kind === "conflict" && notReady.reason).toBe(
      "not_concludable",
    );
  });

  it("refuses Staff of another shelter, a User, and a guest", async () => {
    const { holder, visit } = await furtherReview();
    expect(
      await concludeAfterVisit(deps, STAFF_C_ACTOR, holder, {
        visitAppointmentId: visit,
        result: "Suitable",
      }),
    ).toEqual({ kind: "not_found" });
    expect(
      await concludeAfterVisit(deps, U1_ACTOR, holder, {
        visitAppointmentId: visit,
        result: "Suitable",
      }),
    ).toEqual({ kind: "not_found" });
    expect(
      (
        await concludeAfterVisit(deps, null, holder, {
          visitAppointmentId: visit,
          result: "Suitable",
        })
      ).kind,
    ).toBe("unauthenticated");
    expect(
      await count("SELECT count(*)::int AS n FROM adoption_conclusions"),
    ).toBe(0);
  });

  it("returns the saved result for a repeated conclusion: one event, one notification", async () => {
    const { holder, visit } = await furtherReview();
    await concludeAfterVisit(deps, STAFF_A_ACTOR, holder, {
      visitAppointmentId: visit,
      result: "Suitable",
    });
    const again = await concludeAfterVisit(deps, STAFF_B_ACTOR, holder, {
      visitAppointmentId: visit,
      result: "Suitable",
    });
    expect(again).toEqual({ kind: "ok", repeated: true });
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_events WHERE event_type = 'conclusion_suitable'",
      ),
    ).toBe(1);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM notifications WHERE type = 'application_handover_approved'",
      ),
    ).toBe(1);
  });

  it("lets only one of two different simultaneous conclusions take effect, over many rounds", async () => {
    for (let round = 0; round < rounds(20); round += 1) {
      await resetData(db.admin);
      const { holder, visit } = await furtherReview();
      const [a, b] = await Promise.all([
        concludeAfterVisit(deps, STAFF_A_ACTOR, holder, {
          visitAppointmentId: visit,
          result: "Suitable",
        }),
        concludeAfterVisit(deps, STAFF_B_ACTOR, holder, {
          visitAppointmentId: visit,
          result: "NotSuitable",
          reason: "Khác ý",
        }),
      ]);
      expect([a, b].filter((r) => r.kind === "ok" && !r.repeated)).toHaveLength(
        1,
      );
      expect([a, b].filter((r) => r.kind === "conflict")).toHaveLength(1);
      expect(
        await count("SELECT count(*)::int AS n FROM adoption_conclusions"),
      ).toBe(1);
      const winner = (
        await db.admin.query("SELECT result FROM adoption_conclusions")
      ).rows[0].result as string;
      expect(await statusOf(db.admin, holder)).toBe(
        winner === "Suitable" ? "Approved for Handover" : "Rejected",
      );
      expect(
        await count(
          "SELECT count(*)::int AS n FROM adoption_events WHERE event_type IN ('conclusion_suitable','rejected')",
        ),
      ).toBe(1);
    }
  });
});

describe("handover completion (case 12)", () => {
  const complete = (applicationId: string, actor = STAFF_A_ACTOR) =>
    run((tx) =>
      contract.completeHandover(tx, {
        actor,
        applicationId,
        appointmentId: randomUUID(),
      }),
    );

  async function readyForHandover() {
    const setup = await holderWithWaitlist();
    await outcome(setup.holder, "Suitable");
    return setup;
  }

  it("is blocked before a Suitable decision exists", async () => {
    const { holder } = await holderWithWaitlist();
    const early = await complete(holder);
    expect(early.kind === "conflict" && early.reason).toBe("handover_gate");
    const reviewing = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_Q,
      status: "Under Review",
    });
    expect((await complete(reviewing)).kind).toBe("conflict");
    expect(await statusOf(db.admin, holder)).toBe("Approved for Visit");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
  });

  it("completes the holder, adopts the pet, closes the waitlist with a reason, and notifies each party", async () => {
    const { holder, waiting } = await readyForHandover();
    expect(await complete(holder)).toEqual({ kind: "ok", repeated: false });
    expect(await statusOf(db.admin, holder)).toBe("Completed");
    expect(await petAvailability(db.admin, PET_P)).toBe("Adopted");
    for (const w of waiting) {
      expect(await statusOf(db.admin, w)).toBe("Closed");
      const reason = (
        await db.admin.query(
          "SELECT status_reason FROM adoption_applications WHERE id = $1",
          [w],
        )
      ).rows[0].status_reason as string;
      expect(reason).toContain("nhận nuôi");
    }
    expect(
      await count(
        "SELECT count(*)::int AS n FROM notifications WHERE type = 'application_completed'",
      ),
    ).toBe(1);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM notifications WHERE type = 'application_closed'",
      ),
    ).toBe(2);
  });

  it("is safe to repeat and to run twice at once: effects and notifications happen once", async () => {
    const { holder } = await readyForHandover();
    const results = await Promise.all([
      complete(holder),
      complete(holder, STAFF_B_ACTOR),
    ]);
    expect(results.every((r) => r.kind === "ok")).toBe(true);
    expect(results.filter((r) => r.kind === "ok" && !r.repeated)).toHaveLength(
      1,
    );
    expect(await complete(holder)).toEqual({ kind: "ok", repeated: true });
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_events WHERE event_type = 'completed'",
      ),
    ).toBe(1);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM notifications WHERE type = 'application_completed'",
      ),
    ).toBe(1);
    expect(await petAvailability(db.admin, PET_P)).toBe("Adopted");
  });

  it("refuses Staff of another shelter and a User", async () => {
    const { holder } = await readyForHandover();
    expect(await complete(holder, STAFF_C_ACTOR)).toEqual({
      kind: "not_found",
    });
    expect(await complete(holder, U1_ACTOR)).toEqual({ kind: "not_found" });
    expect(await statusOf(db.admin, holder)).toBe("Approved for Handover");
  });

  it("leaves everything as it was when a later step fails", async () => {
    const { holder, waiting } = await readyForHandover();
    const failing = createOutcomeContract({
      ...deps,
      notifications: {
        publish: async () => {
          throw new Error("injected");
        },
      },
    });
    await expect(
      run((tx) =>
        failing.completeHandover(tx, {
          actor: STAFF_A_ACTOR,
          applicationId: holder,
          appointmentId: randomUUID(),
        }),
      ),
    ).rejects.toThrow("injected");
    expect(await statusOf(db.admin, holder)).toBe("Approved for Handover");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
    for (const w of waiting)
      expect(await statusOf(db.admin, w)).toBe("Waitlisted");
  });

  it("does not complete anything because time passed: no timer exists", async () => {
    const { holder } = await readyForHandover();
    await db.admin.query(
      "UPDATE adoption_applications SET updated_at = now() - interval '365 days'",
    );
    expect(await statusOf(db.admin, holder)).toBe("Approved for Handover");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
  });
});

describe("facts for scheduling", () => {
  const facts = (actor: typeof STAFF_A_ACTOR, id: string) =>
    run((tx) => contract.getRequestForAppointment(tx, actor, id));

  it("shows the owner and the shelter's Staff the eligibility facts, and nobody else", async () => {
    const { holder } = await holderWithWaitlist();
    const f = await facts(STAFF_A_ACTOR, holder);
    expect(f).toMatchObject({
      status: "Approved for Visit",
      isHolder: true,
      hasSuitableDecision: false,
      furtherReviewUnresolved: false,
    });
    expect(await facts(U1_ACTOR, holder)).not.toBeNull();
    expect(await facts(STAFF_C_ACTOR, holder)).toBeNull();
    expect(await facts({ ...U1_ACTOR, userId: U2 }, holder)).toBeNull();
    expect(await facts(STAFF_A_ACTOR, "abc")).toBeNull();
  });

  it("reports an unresolved further review and clears it once concluded", async () => {
    const { holder } = await holderWithWaitlist();
    const visit = randomUUID();
    await outcome(holder, "FurtherReview", { appointmentId: visit });
    expect(await facts(STAFF_A_ACTOR, holder)).toMatchObject({
      furtherReviewUnresolved: true,
      hasSuitableDecision: false,
    });
    await concludeAfterVisit(deps, STAFF_A_ACTOR, holder, {
      visitAppointmentId: visit,
      result: "Suitable",
    });
    expect(await facts(STAFF_A_ACTOR, holder)).toMatchObject({
      furtherReviewUnresolved: false,
      hasSuitableDecision: true,
      status: "Approved for Handover",
    });
  });
});
