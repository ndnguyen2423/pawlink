import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildIntakeDeps } from "../../../app/_composition/intake";
import {
  appointmentStatus,
  arrangeAppointment,
  arrangeIntake,
  resetData,
  rounds,
  S1,
  S2,
  seedAcceptanceData,
  STAFF_A_ACTOR,
  STAFF_B_ACTOR,
  STAFF_C_ACTOR,
  U1_ACTOR,
  U2_ACTOR,
} from "../../../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import type { IntakeDeps } from "../application/ports";
import {
  confirmReceived,
  decideIntake,
  submitIntake,
  supplyIntake,
  viewIntake,
  withdrawIntake,
} from "../application/use-cases";

let db: TestDatabase;
let intake: IntakeDeps;
// The found-time check uses the database clock, so fixtures use a date in the past.
const NOW = new Date("2031-01-01T00:00:00Z");

beforeAll(async () => {
  db = await createTestDatabase("pawlink_intake_lifecycle_test");
  await seedAcceptanceData(db.admin);
  intake = { ...buildIntakeDeps(db.pool), clock: { now: () => NOW } };
});
afterAll(async () => {
  await db?.close();
});
beforeEach(async () => {
  await resetData(db.admin);
  await db.admin.query("UPDATE shelters SET accepts_intake = true");
});

const q = async (sql: string, p: unknown[] = []) =>
  (await db.admin.query(sql, p)).rows;
const count = async (sql: string, p: unknown[] = []) =>
  Number((await q(sql, p))[0].n);
const statusOf = async (id: string) =>
  (await q("SELECT status FROM intake_requests WHERE id = $1", [id]))[0]
    .status as string;
const openQ = async (id: string) =>
  (
    await q(
      "SELECT id FROM intake_information_requests WHERE intake_request_id = $1 AND answered_at IS NULL",
      [id],
    )
  )[0]?.id as string;
const events = async (id: string) =>
  (
    await q(
      "SELECT event_type FROM intake_events WHERE intake_request_id = $1 ORDER BY created_at, id",
      [id],
    )
  ).map((r) => r.event_type as string);
const notices = (type: string) =>
  count("SELECT count(*) n FROM notifications WHERE type = $1", [type]);

const SURRENDER = {
  kind: "Owner Surrender",
  shelterId: S1,
  animalName: "Mướp",
  species: "Cat",
  description: "Mèo tam thể, 2 tuổi, đã tiêm phòng.",
  carerName: "Nguyễn Văn A",
  surrenderReason: "Chuyển nhà ra nước ngoài, không mang theo được.",
};
const FOUND = {
  kind: "Found Animal",
  shelterId: S1,
  animalName: "",
  species: "Dog",
  foundDate: "2026-01-01",
  foundTime: "08:30",
  foundLocation: "Công viên Tao Đàn",
  identifyingFeatures: "Lông vàng, vòng cổ đỏ.",
  observedCondition: "Gầy, chân trước hơi khập khiễng.",
};

async function submitted(
  actor = U1_ACTOR,
  form: Record<string, unknown> = SURRENDER,
) {
  const r = await submitIntake(intake, actor, form);
  if (r.kind !== "ok") throw new Error(`submit failed: ${JSON.stringify(r)}`);
  return r.intakeId;
}
async function underReview() {
  const id = await submitted();
  await decideIntake(intake, STAFF_A_ACTOR, id, "start_review", {});
  return id;
}

describe("submitting (UC12)", () => {
  it("saves an Owner Surrender as Submitted, not simulated, with history and a shelter notice, and no pet", async () => {
    const id = await submitted();
    const row = (
      await q("SELECT * FROM intake_requests WHERE id = $1", [id])
    )[0];
    expect(row).toMatchObject({
      kind: "Owner Surrender",
      status: "Submitted",
      simulated: false,
      carer_name: "Nguyễn Văn A",
      shelter_id: S1,
    });
    expect(await events(id)).toEqual(["submitted"]);
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE type = 'intake_submitted' AND recipient_shelter_id = $1",
        [S1],
      ),
    ).toBe(1);
    // Exactly one notice exists: no other shelter and no User received one.
    expect(await count("SELECT count(*) n FROM notifications")).toBe(1);
    expect(
      await count("SELECT count(*) n FROM pets WHERE intake_request_id = $1", [
        id,
      ]),
    ).toBe(0);
  });

  it("saves a Found Animal with a default name and keeps only found-animal fields", async () => {
    const id = await submitted(U1_ACTOR, {
      ...FOUND,
      carerName: "bỏ qua",
      surrenderReason: "bỏ qua",
    });
    const row = (
      await q("SELECT * FROM intake_requests WHERE id = $1", [id])
    )[0];
    expect(row).toMatchObject({
      kind: "Found Animal",
      animal_name: "Thú cưng nhặt được",
      found_location: "Công viên Tao Đàn",
      carer_name: null,
      surrender_reason: null,
    });
    expect(row.found_at).toBeInstanceOf(Date);
  });

  it("rejects bad input with field errors and saves nothing", async () => {
    const r = await submitIntake(intake, U1_ACTOR, {
      ...SURRENDER,
      animalName: "",
      surrenderReason: "",
    });
    expect(r).toMatchObject({
      kind: "validation",
      fields: {
        animalName: expect.any(String),
        surrenderReason: expect.any(String),
      },
    });
    expect(await count("SELECT count(*) n FROM intake_requests")).toBe(0);
  });

  it("rejects a found time in the future of the shelter's time zone", async () => {
    const r = await submitIntake(intake, U1_ACTOR, {
      ...FOUND,
      foundDate: "2999-01-01",
    });
    expect(r).toMatchObject({
      kind: "validation",
      fields: { foundTime: expect.any(String) },
    });
    expect(await count("SELECT count(*) n FROM intake_requests")).toBe(0);
  });

  it("rejects an unknown shelter and a shelter that does not accept intake", async () => {
    expect(
      await submitIntake(intake, U1_ACTOR, {
        ...SURRENDER,
        shelterId: "99999999-9999-4999-8999-999999999999",
      }),
    ).toMatchObject({
      kind: "validation",
      fields: { shelterId: expect.any(String) },
    });
    await db.admin.query(
      "UPDATE shelters SET accepts_intake = false WHERE id = $1",
      [S2],
    );
    expect(
      await submitIntake(intake, U1_ACTOR, { ...SURRENDER, shelterId: S2 }),
    ).toMatchObject({
      kind: "validation",
      fields: { shelterId: expect.any(String) },
    });
    expect(await count("SELECT count(*) n FROM intake_requests")).toBe(0);
  });

  it("requires a signed-in User; Staff cannot submit", async () => {
    expect(await submitIntake(intake, null, SURRENDER)).toEqual({
      kind: "unauthenticated",
    });
    expect(await submitIntake(intake, STAFF_A_ACTOR, SURRENDER)).toEqual({
      kind: "not_found",
    });
  });
});

describe("tracking (UC09)", () => {
  it("shows the owner and the shelter's Staff the history; others get not-found", async () => {
    const id = await underReview();
    for (const actor of [U1_ACTOR, STAFF_A_ACTOR, STAFF_B_ACTOR]) {
      const r = await viewIntake(intake, actor, id);
      expect(r).toMatchObject({
        kind: "ok",
        intake: { status: "Under Review", simulated: false },
      });
      if (r.kind === "ok")
        expect(r.intake.history.map((h) => h.eventType)).toEqual([
          "submitted",
          "review_started",
        ]);
    }
    expect(await viewIntake(intake, U2_ACTOR, id)).toEqual({
      kind: "not_found",
    });
    expect(await viewIntake(intake, STAFF_C_ACTOR, id)).toEqual({
      kind: "not_found",
    });
  });
});

describe("Staff decisions (UC21)", () => {
  it("walks Submitted → Under Review → Accepted with history and owner notices, still no pet", async () => {
    const id = await submitted();
    expect(
      await decideIntake(intake, STAFF_A_ACTOR, id, "start_review", {}),
    ).toMatchObject({
      kind: "ok",
      status: "Under Review",
      repeated: false,
    });
    expect(
      await decideIntake(intake, STAFF_A_ACTOR, id, "accept", {}),
    ).toMatchObject({
      kind: "ok",
      status: "Accepted for Handover",
    });
    expect(await events(id)).toEqual([
      "submitted",
      "review_started",
      "accepted",
    ]);
    expect(await notices("intake_review_started")).toBe(1);
    expect(await notices("intake_accepted")).toBe(1);
    expect(
      await count("SELECT count(*) n FROM pets WHERE intake_request_id = $1", [
        id,
      ]),
    ).toBe(0);
  });

  it("repeating a decision returns ok without a second history entry or notice", async () => {
    const id = await submitted();
    await decideIntake(intake, STAFF_A_ACTOR, id, "start_review", {});
    const again = await decideIntake(
      intake,
      STAFF_B_ACTOR,
      id,
      "start_review",
      {},
    );
    expect(again).toMatchObject({ kind: "ok", repeated: true });
    expect(await events(id)).toEqual(["submitted", "review_started"]);
    expect(await notices("intake_review_started")).toBe(1);
  });

  it("decline and close need a reason; the reason is stored", async () => {
    const id = await underReview();
    expect(
      await decideIntake(intake, STAFF_A_ACTOR, id, "decline", {}),
    ).toMatchObject({
      kind: "validation",
      fields: { reason: expect.any(String) },
    });
    expect(await statusOf(id)).toBe("Under Review");
    await decideIntake(intake, STAFF_A_ACTOR, id, "decline", {
      reason: "Trạm đã đầy chỗ.",
    });
    expect(
      (
        await q(
          "SELECT status, status_reason FROM intake_requests WHERE id = $1",
          [id],
        )
      )[0],
    ).toEqual({ status: "Declined", status_reason: "Trạm đã đầy chỗ." });
    expect(await notices("intake_declined")).toBe(1);
  });

  it("Accepted cannot be pulled back to review or declined; Declined is final", async () => {
    const id = await underReview();
    await decideIntake(intake, STAFF_A_ACTOR, id, "accept", {});
    expect(
      await decideIntake(intake, STAFF_A_ACTOR, id, "decline", { reason: "x" }),
    ).toMatchObject({ kind: "conflict", reason: "decision_unavailable" });
    const other = await underReview();
    await decideIntake(intake, STAFF_A_ACTOR, other, "decline", {
      reason: "x",
    });
    expect(
      await decideIntake(intake, STAFF_A_ACTOR, other, "accept", {}),
    ).toMatchObject({
      kind: "conflict",
    });
    expect(await statusOf(other)).toBe("Declined");
  });

  it("closing ends the open appointments of the request", async () => {
    const id = await underReview();
    await decideIntake(intake, STAFF_A_ACTOR, id, "accept", {});
    const appt = await arrangeAppointment(db.admin, {
      intakeRequestId: id,
      type: "Intake Handover",
      status: "Confirmed",
    });
    await decideIntake(intake, STAFF_A_ACTOR, id, "close", {
      reason: "Chủ nuôi không liên lạc được.",
    });
    expect(await statusOf(id)).toBe("Closed");
    expect(await appointmentStatus(db.admin, appt)).toBe("Cancelled");
  });

  it("only Staff of the request's shelter decide; others get not-found and nothing changes", async () => {
    const id = await submitted();
    expect(
      await decideIntake(intake, STAFF_C_ACTOR, id, "start_review", {}),
    ).toEqual({
      kind: "not_found",
    });
    expect(
      await decideIntake(intake, U1_ACTOR, id, "start_review", {}),
    ).toEqual({
      kind: "not_found",
    });
    expect(await decideIntake(intake, null, id, "start_review", {})).toEqual({
      kind: "unauthenticated",
    });
    expect(await statusOf(id)).toBe("Submitted");
    expect(await events(id)).toEqual(["submitted"]);
  });

  it("two Staff deciding differently at once: exactly one wins, status and history agree (repeated rounds)", async () => {
    for (let i = 0; i < rounds(15); i++) {
      await resetData(db.admin);
      const id = await underReview();
      const [a, b] = await Promise.all([
        decideIntake(intake, STAFF_A_ACTOR, id, "accept", {}),
        decideIntake(intake, STAFF_B_ACTOR, id, "decline", {
          reason: "Hết chỗ.",
        }),
      ]);
      expect([a.kind, b.kind].filter((k) => k === "ok")).toHaveLength(1);
      const status = await statusOf(id);
      expect(["Accepted for Handover", "Declined"]).toContain(status);
      expect((await events(id)).slice(-1)).toEqual([
        status === "Declined" ? "declined" : "accepted",
      ]);
      expect(
        (await notices("intake_accepted")) + (await notices("intake_declined")),
      ).toBe(1);
    }
  });
});

describe("notices and failures", () => {
  it("a decision's owner notice goes to the owner only", async () => {
    const id = await underReview();
    await decideIntake(intake, STAFF_A_ACTOR, id, "accept", {});
    const rows = await q(
      "SELECT recipient_user_id, recipient_shelter_id FROM notifications WHERE type = 'intake_accepted'",
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].recipient_user_id).toBe(U1_ACTOR.userId);
    expect(rows[0].recipient_shelter_id).toBeNull();
  });

  it("a failing notification rolls the whole decision back: status, history and question stay unchanged", async () => {
    const failing: IntakeDeps = {
      ...intake,
      notifications: {
        publish: async () => {
          throw new Error("notification store down");
        },
      },
    };
    const id = await underReview();
    await expect(
      decideIntake(failing, STAFF_A_ACTOR, id, "ask", {
        question: "Tuổi của bé?",
      }),
    ).rejects.toThrow("notification store down");
    expect(await statusOf(id)).toBe("Under Review");
    expect(await events(id)).toEqual(["submitted", "review_started"]);
    expect(
      await count(
        "SELECT count(*) n FROM intake_information_requests WHERE intake_request_id = $1",
        [id],
      ),
    ).toBe(0);
    await expect(submitIntake(failing, U1_ACTOR, SURRENDER)).rejects.toThrow();
    expect(await count("SELECT count(*) n FROM intake_requests")).toBe(1);
  });
});

describe("supplementing (UC21-A1, UC10)", () => {
  async function asked() {
    const id = await underReview();
    await decideIntake(intake, STAFF_A_ACTOR, id, "ask", {
      question: "Thú đã được tiêm phòng chưa?",
    });
    return id;
  }

  it("asking needs a question and moves to Needs Information; the owner is notified", async () => {
    const id = await underReview();
    expect(
      await decideIntake(intake, STAFF_A_ACTOR, id, "ask", {}),
    ).toMatchObject({
      kind: "validation",
      fields: { question: expect.any(String) },
    });
    await decideIntake(intake, STAFF_A_ACTOR, id, "ask", {
      question: "Tuổi của bé?",
    });
    expect(await statusOf(id)).toBe("Needs Information");
    expect(await notices("intake_information_requested")).toBe(1);
    const r = await viewIntake(intake, U1_ACTOR, id);
    if (r.kind !== "ok") throw new Error("expected ok");
    expect(r.intake.questions).toMatchObject([
      { question: "Tuổi của bé?", answer: null },
    ]);
  });

  it("the owner's answer returns it to Under Review and notifies the shelter; a repeat is refused", async () => {
    const id = await asked();
    expect(
      await supplyIntake(
        intake,
        U1_ACTOR,
        id,
        "Đã tiêm đủ mũi.",
        await openQ(id),
      ),
    ).toEqual({
      kind: "ok",
    });
    expect(await statusOf(id)).toBe("Under Review");
    expect(await notices("intake_information_provided")).toBe(1);
    expect(
      await supplyIntake(
        intake,
        U1_ACTOR,
        id,
        "Lần hai",
        "00000000-0000-4000-8000-000000000000",
      ),
    ).toMatchObject({
      kind: "conflict",
      reason: "not_awaiting_information",
    });
    const r = await viewIntake(intake, STAFF_A_ACTOR, id);
    if (r.kind !== "ok") throw new Error("expected ok");
    expect(r.intake.questions[0]).toMatchObject({ answer: "Đã tiêm đủ mũi." });
  });

  it("empty or over-long answers are rejected; another user or Staff cannot answer", async () => {
    const id = await asked();
    expect(
      await supplyIntake(intake, U1_ACTOR, id, "  ", await openQ(id)),
    ).toMatchObject({
      kind: "validation",
    });
    expect(
      await supplyIntake(
        intake,
        U1_ACTOR,
        id,
        "x".repeat(1001),
        await openQ(id),
      ),
    ).toMatchObject({
      kind: "validation",
    });
    expect(
      await supplyIntake(intake, U2_ACTOR, id, "ok", await openQ(id)),
    ).toEqual({
      kind: "not_found",
    });
    expect(
      await supplyIntake(intake, STAFF_A_ACTOR, id, "ok", await openQ(id)),
    ).toEqual({
      kind: "not_found",
    });
    expect(await statusOf(id)).toBe("Needs Information");
  });

  it("Staff cannot accept while information is outstanding", async () => {
    const id = await asked();
    expect(
      await decideIntake(intake, STAFF_A_ACTOR, id, "accept", {}),
    ).toMatchObject({
      kind: "conflict",
      reason: "decision_unavailable",
    });
  });

  it("answering and closing at once: one outcome, never an answer on a closed request (repeated rounds)", async () => {
    for (let i = 0; i < rounds(15); i++) {
      await resetData(db.admin);
      const id = await asked();
      const qid = await openQ(id);
      const [a, c] = await Promise.all([
        supplyIntake(intake, U1_ACTOR, id, "Đã tiêm.", qid),
        decideIntake(intake, STAFF_A_ACTOR, id, "close", {
          reason: "Quá hạn.",
        }),
      ]);
      const status = await statusOf(id);
      expect(["Under Review", "Closed"]).toContain(status);
      if (status === "Closed") {
        // The close either ran first, or the answer ran first and then the close.
        expect(c.kind).toBe("ok");
      } else {
        expect(a.kind).toBe("ok");
        expect(c.kind).not.toBe("ok");
      }
    }
  });
});

describe("answers bound to a question (PAW-92) and one notice per question (PAW-93)", () => {
  const openQuestion = openQ;
  const ask = (id: string, question: string) =>
    decideIntake(intake, STAFF_A_ACTOR, id, "ask", { question });
  const unchanged = async (id: string, before: string[], provided: number) => {
    expect(await events(id)).toEqual(before);
    expect(await notices("intake_information_provided")).toBe(provided);
  };

  it("an answer for the open question is saved on it", async () => {
    const id = await underReview();
    await ask(id, "Q1?");
    const q1 = await openQuestion(id);
    expect(await supplyIntake(intake, U1_ACTOR, id, "A1", q1)).toEqual({
      kind: "ok",
    });
    expect(
      await q("SELECT answer FROM intake_information_requests WHERE id = $1", [
        q1,
      ]),
    ).toMatchObject([{ answer: "A1" }]);
    expect(await statusOf(id)).toBe("Under Review");
  });

  it("a stale tab answering Q1 after Q2 was asked changes nothing and Q2 stays open", async () => {
    const id = await underReview();
    await ask(id, "Q1?");
    const q1 = await openQuestion(id);
    await supplyIntake(intake, U1_ACTOR, id, "A1", q1);
    await ask(id, "Q2?");
    const q2 = await openQuestion(id);
    const before = await events(id);
    expect(await supplyIntake(intake, U1_ACTOR, id, "A1 again", q1)).toEqual({
      kind: "conflict",
      reason: "question_changed",
    });
    expect(await openQuestion(id)).toBe(q2);
    expect(await statusOf(id)).toBe("Needs Information");
    await unchanged(id, before, 1);
    expect(
      await q("SELECT answer FROM intake_information_requests WHERE id = $1", [
        q1,
      ]),
    ).toMatchObject([{ answer: "A1" }]);
  });

  it("a missing, malformed, unknown or foreign question id is refused and nothing is stored", async () => {
    const id = await underReview();
    await ask(id, "Q1?");
    const other = await submitted(U2_ACTOR);
    await decideIntake(intake, STAFF_A_ACTOR, other, "start_review", {});
    await ask(other, "Other?");
    const foreign = await openQuestion(other);
    const before = await events(id);
    for (const bad of [
      undefined,
      "",
      "not-a-uuid",
      "00000000-0000-4000-8000-000000000000",
      foreign,
    ]) {
      expect(await supplyIntake(intake, U1_ACTOR, id, "A", bad)).toMatchObject({
        kind: "conflict",
        reason: "question_changed",
      });
    }
    expect(await statusOf(id)).toBe("Needs Information");
    expect(await openQuestion(other)).toBe(foreign);
    await unchanged(id, before, 0);
  });

  it("another account and Staff cannot answer even with the right id", async () => {
    const id = await underReview();
    await ask(id, "Q1?");
    const q1 = await openQuestion(id);
    expect(await supplyIntake(intake, U2_ACTOR, id, "A", q1)).toEqual({
      kind: "not_found",
    });
    expect(await supplyIntake(intake, STAFF_A_ACTOR, id, "A", q1)).toEqual({
      kind: "not_found",
    });
    expect(await openQuestion(id)).toBe(q1);
  });

  it("the same answer sent twice at once is saved once (repeated rounds)", async () => {
    for (let i = 0; i < rounds(15); i++) {
      await resetData(db.admin);
      const id = await underReview();
      await ask(id, "Q1?");
      const q1 = await openQuestion(id);
      const results = await Promise.all([
        supplyIntake(intake, U1_ACTOR, id, "A", q1),
        supplyIntake(intake, U1_ACTOR, id, "A", q1),
      ]);
      expect(results.filter((r) => r.kind === "ok")).toHaveLength(1);
      expect(await notices("intake_information_provided")).toBe(1);
      expect(
        await count(
          "SELECT count(*) n FROM intake_information_requests WHERE intake_request_id = $1 AND answer IS NOT NULL",
          [id],
        ),
      ).toBe(1);
    }
  });

  it("a stale answer racing a new question never lands on the new one (repeated rounds)", async () => {
    for (let i = 0; i < rounds(15); i++) {
      await resetData(db.admin);
      const id = await underReview();
      await ask(id, "Q1?");
      const q1 = await openQuestion(id);
      await supplyIntake(intake, U1_ACTOR, id, "A1", q1);
      await Promise.all([
        ask(id, "Q2?"),
        supplyIntake(intake, U1_ACTOR, id, "late A1", q1),
      ]);
      expect(
        await count(
          "SELECT count(*) n FROM intake_information_requests WHERE question = 'Q2?' AND answer IS NOT NULL",
        ),
      ).toBe(0);
    }
  });

  it("a failing notification rolls the answer back and the question stays open", async () => {
    const id = await underReview();
    await ask(id, "Q1?");
    const q1 = await openQuestion(id);
    const failing: IntakeDeps = {
      ...intake,
      notifications: {
        publish: async () => {
          throw new Error("down");
        },
      },
    };
    const before = await events(id);
    await expect(supplyIntake(failing, U1_ACTOR, id, "A", q1)).rejects.toThrow(
      "down",
    );
    expect(await openQuestion(id)).toBe(q1);
    expect(await statusOf(id)).toBe("Needs Information");
    await unchanged(id, before, 0);
  });

  it("two question rounds give the owner exactly two notices, each linking to the request", async () => {
    const id = await underReview();
    await ask(id, "Q1?");
    await supplyIntake(intake, U1_ACTOR, id, "A1", await openQuestion(id));
    await ask(id, "Q2?");
    const rows = await q(
      "SELECT recipient_user_id, recipient_shelter_id, target_type, target_id FROM notifications WHERE type = 'intake_information_requested'",
    );
    expect(rows).toHaveLength(2);
    for (const r of rows) {
      expect(r).toMatchObject({
        recipient_user_id: U1_ACTOR.userId,
        recipient_shelter_id: null,
        target_type: "intake_request",
        target_id: id,
      });
    }
    // Asking again while a question is open is refused and adds no notice.
    expect(await ask(id, "Q3?")).toMatchObject({ kind: "conflict" });
    expect(await notices("intake_information_requested")).toBe(2);
  });

  it("another User and another shelter get no question notice", async () => {
    const id = await underReview();
    await ask(id, "Q1?");
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE type = 'intake_information_requested' AND (recipient_user_id <> $1 OR recipient_shelter_id IS NOT NULL)",
        [U1_ACTOR.userId],
      ),
    ).toBe(0);
  });
});

describe("withdrawing (UC25)", () => {
  it("is allowed from Submitted, Under Review and Needs Information, with history and no pet", async () => {
    for (const prepare of [
      submitted,
      underReview,
      async () => {
        const id = await underReview();
        await decideIntake(intake, STAFF_A_ACTOR, id, "ask", { question: "?" });
        return id;
      },
    ]) {
      const id = await prepare();
      expect(await withdrawIntake(intake, U1_ACTOR, id, "Đổi ý")).toEqual({
        kind: "ok",
        repeated: false,
      });
      expect(await statusOf(id)).toBe("Withdrawn");
      expect((await events(id)).slice(-1)).toEqual(["withdrawn"]);
      expect(
        await count(
          "SELECT count(*) n FROM pets WHERE intake_request_id = $1",
          [id],
        ),
      ).toBe(0);
    }
  });

  it("is refused once Declined or Closed", async () => {
    const id = await underReview();
    await decideIntake(intake, STAFF_A_ACTOR, id, "decline", { reason: "x" });
    expect(await withdrawIntake(intake, U1_ACTOR, id)).toMatchObject({
      kind: "conflict",
      reason: "not_withdrawable",
    });
  });
});

describe("withdrawal against Staff decisions", () => {
  it("withdraw and decline at once: one outcome, one history entry for it (repeated rounds)", async () => {
    for (let i = 0; i < rounds(15); i++) {
      await resetData(db.admin);
      const id = await underReview();
      const [w, d] = await Promise.all([
        withdrawIntake(intake, U1_ACTOR, id),
        decideIntake(intake, STAFF_A_ACTOR, id, "decline", {
          reason: "Hết chỗ.",
        }),
      ]);
      expect([w.kind, d.kind].filter((k) => k === "ok")).toHaveLength(1);
      const status = await statusOf(id);
      expect(["Withdrawn", "Declined"]).toContain(status);
      expect((await events(id)).slice(2)).toEqual([
        status === "Withdrawn" ? "withdrawn" : "declined",
      ]);
    }
  });
});

describe("receipt after the lifecycle (UC23)", () => {
  it("works directly after Accepted without any appointment, creating one pet", async () => {
    const id = await underReview();
    await decideIntake(intake, STAFF_A_ACTOR, id, "accept", {});
    expect(
      await count("SELECT count(*) n FROM pets WHERE intake_request_id = $1", [
        id,
      ]),
    ).toBe(0);
    const r = await confirmReceived(intake, STAFF_A_ACTOR, id);
    expect(r).toMatchObject({ kind: "ok", repeated: false });
    expect(await statusOf(id)).toBe("Received");
    expect(
      await count("SELECT count(*) n FROM pets WHERE intake_request_id = $1", [
        id,
      ]),
    ).toBe(1);
    expect((await events(id)).slice(-1)).toEqual(["received"]);
    expect(await confirmReceived(intake, STAFF_B_ACTOR, id)).toMatchObject({
      kind: "ok",
      repeated: true,
    });
    expect(
      await count("SELECT count(*) n FROM pets WHERE intake_request_id = $1", [
        id,
      ]),
    ).toBe(1);
  });

  it("is refused before acceptance and for a request that was never accepted", async () => {
    for (const run of [
      submitted,
      underReview,
      async () => {
        const id = await underReview();
        await decideIntake(intake, STAFF_A_ACTOR, id, "close", { reason: "x" });
        return id;
      },
    ]) {
      const id = await run();
      expect(await confirmReceived(intake, STAFF_A_ACTOR, id)).toMatchObject({
        kind: "conflict",
        reason: "not_receivable",
      });
      expect(
        await count(
          "SELECT count(*) n FROM pets WHERE intake_request_id = $1",
          [id],
        ),
      ).toBe(0);
    }
  });

  it("direct receipt and a withdrawal at once leave one consistent outcome (repeated rounds)", async () => {
    for (let i = 0; i < rounds(12); i++) {
      await resetData(db.admin);
      const id = await underReview();
      await decideIntake(intake, STAFF_A_ACTOR, id, "accept", {});
      const [w, r] = await Promise.all([
        withdrawIntake(intake, U1_ACTOR, id),
        confirmReceived(intake, STAFF_A_ACTOR, id),
      ]);
      const status = await statusOf(id);
      expect(["Withdrawn", "Received"]).toContain(status);
      expect([w.kind, r.kind].filter((k) => k === "ok")).toHaveLength(1);
      expect(
        await count(
          "SELECT count(*) n FROM pets WHERE intake_request_id = $1",
          [id],
        ),
      ).toBe(status === "Received" ? 1 : 0);
    }
  });
});

describe("seeded requests", () => {
  it("stay simulated and still go through the same decisions", async () => {
    const id = await arrangeIntake(db.admin, { status: "Submitted" });
    const r = await viewIntake(intake, U1_ACTOR, id);
    expect(r).toMatchObject({ kind: "ok", intake: { simulated: true } });
    expect(
      await decideIntake(intake, STAFF_A_ACTOR, id, "start_review", {}),
    ).toMatchObject({
      kind: "ok",
    });
  });
});
