import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAdoptionDeps } from "../../../app/_composition/adoption";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import {
  PET_P,
  POLICY_S1_V1,
  S1,
  STAFF_A_ACTOR,
  U1,
  U1_ACTOR,
  U2,
  U2_ACTOR,
  U3,
  U3_ACTOR,
  VALID_FORM,
  arrangeApplication,
  petAvailability,
  resetData,
  rounds,
  seedAcceptanceData,
  statusOf,
} from "../../../test-support/fixtures";
import type { AdoptionDeps, AppointmentCanceller } from "../application/ports";
import { getMyApplication, listMyApplications } from "../application/queries";
import { getApplicationForStaff } from "../application/staff-queries";
import { currentQuestion, isSuperseded } from "../domain/information-request";
import { approveForVisit, requestInformation } from "../application/review";
import { submitApplication } from "../application/submit";
import { supplyInformation } from "../application/supply-information";
import { withdrawApplication } from "../application/withdraw";

let db: TestDatabase;
let deps: AdoptionDeps;
const cancelled: string[] = [];
const canceller: AppointmentCanceller = {
  async cancelActive(_tx, request) {
    cancelled.push(request.id);
  },
};

beforeAll(async () => {
  db = await createTestDatabase("pawlink_adoption_submission_test");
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

const submit = (
  actor = U1_ACTOR,
  over: Record<string, unknown> = {},
  policy = POLICY_S1_V1,
) =>
  submitApplication(deps, actor, {
    petId: PET_P,
    policyVersionId: policy,
    raw: { ...VALID_FORM, ...over },
  });

const count = async (
  sql = "SELECT count(*)::int AS n FROM adoption_applications",
) => (await db.admin.query(sql)).rows[0].n as number;

describe("submitting (UC08)", () => {
  it("saves one Submitted application and leaves the pet Available", async () => {
    const r = await submit();
    expect(r.kind).toBe("ok");
    expect(await count()).toBe(1);
    const row = (
      await db.admin.query(
        "SELECT user_id, pet_id, shelter_id, status FROM adoption_applications",
      )
    ).rows[0];
    expect(row).toEqual({
      user_id: U1,
      pet_id: PET_P,
      shelter_id: S1,
      status: "Submitted",
    });
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
  });

  it("records the event and notifies the shelter once", async () => {
    await submit();
    expect(
      (
        await db.admin.query(
          "SELECT event_type, to_status FROM adoption_events",
        )
      ).rows,
    ).toEqual([{ event_type: "submitted", to_status: "Submitted" }]);
    const n = (
      await db.admin.query(
        "SELECT recipient_shelter_id, type FROM notifications",
      )
    ).rows;
    expect(n).toEqual([
      { recipient_shelter_id: S1, type: "application_submitted" },
    ]);
  });

  it("refuses a guest and creates nothing", async () => {
    const r = await submitApplication(deps, null, {
      petId: PET_P,
      policyVersionId: POLICY_S1_V1,
      raw: VALID_FORM,
    });
    expect(r.kind).toBe("unauthenticated");
    expect(await count()).toBe(0);
  });

  it("refuses Staff", async () => {
    const r = await submit(STAFF_A_ACTOR);
    expect(r).toEqual({ kind: "conflict", reason: "not_a_user" });
    expect(await count()).toBe(0);
  });

  it("lets two users apply for the same pet; the pet keeps no holder (case 02)", async () => {
    expect((await submit(U1_ACTOR)).kind).toBe("ok");
    expect((await submit(U2_ACTOR)).kind).toBe("ok");
    expect(await count()).toBe(2);
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_applications WHERE status <> 'Submitted'",
      ),
    ).toBe(0);
  });

  it("blocks a duplicate active application and points to the existing one (case 02)", async () => {
    const first = await submit();
    const second = await submit();
    expect(second.kind).toBe("conflict");
    expect(second.kind === "conflict" && second.reason).toBe("duplicate");
    expect(second.kind === "conflict" && second.data?.existingId).toBe(
      first.kind === "ok" ? first.applicationId : "",
    );
    expect(await count()).toBe(1);
  });

  it("creates only one application when the same submission arrives concurrently", async () => {
    const results = await Promise.all(
      Array.from({ length: 6 }, () => submit()),
    );
    expect(results.filter((r) => r.kind === "ok")).toHaveLength(1);
    expect(
      results.filter((r) => r.kind === "conflict" && r.reason === "duplicate"),
    ).toHaveLength(5);
    expect(await count()).toBe(1);
  });

  it("allows a new application after the previous one ended", async () => {
    await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Withdrawn",
    });
    expect((await submit()).kind).toBe("ok");
  });

  it.each([
    ["On Hold", "Published", "Available"],
    ["Not Ready", "Published", "Available"],
    ["Adopted", "Published", "Available"],
  ])(
    "refuses when the pet is %s at write time and creates nothing (case 01)",
    async (availability) => {
      await db.admin.query("UPDATE pets SET availability = $2 WHERE id = $1", [
        PET_P,
        availability,
      ]);
      const r = await submit();
      expect(r).toEqual({ kind: "conflict", reason: "pet_unavailable" });
      expect(await count()).toBe(0);
    },
  );

  it.each(["Draft", "Hidden"])(
    "refuses when the listing is %s",
    async (listing) => {
      await db.admin.query(
        "UPDATE pets SET listing_status = $2 WHERE id = $1",
        [PET_P, listing],
      );
      expect(await submit()).toEqual({
        kind: "conflict",
        reason: "pet_unavailable",
      });
    },
  );

  it("refuses an unknown pet", async () => {
    const r = await submitApplication(deps, U1_ACTOR, {
      petId: "c1000000-0000-4000-8000-0000000000ff",
      policyVersionId: POLICY_S1_V1,
      raw: VALID_FORM,
    });
    expect(r).toEqual({ kind: "conflict", reason: "pet_unavailable" });
  });

  it("names each missing group and the missing acknowledgement, creating nothing (case 04)", async () => {
    const r = await submit(U1_ACTOR, {
      contactPhone: "",
      experience: "",
      acknowledged: undefined,
    });
    expect(r.kind).toBe("validation");
    expect(r.kind === "validation" && Object.keys(r.fields).sort()).toEqual([
      "acknowledged",
      "contactPhone",
      "experience",
    ]);
    expect(await count()).toBe(0);
  });

  it("ignores a user id or shelter id supplied in the form", async () => {
    await submit(U1_ACTOR, {
      userId: U2,
      shelterId: "x",
      status: "Approved for Visit",
    });
    const row = (
      await db.admin.query("SELECT user_id, status FROM adoption_applications")
    ).rows[0];
    expect(row).toEqual({ user_id: U1, status: "Submitted" });
  });
});

describe("policy snapshot (OP04)", () => {
  it("keeps the policy each applicant acknowledged when the policy changes", async () => {
    const a1 = await submit(U1_ACTOR);
    await db.admin.query(
      "INSERT INTO shelter_policy_versions (shelter_id, version, content) VALUES ($1, 2, 'Chính sách S1 phiên bản 2')",
      [S1],
    );
    const v2 = (
      await db.admin.query(
        "SELECT id FROM shelter_policy_versions WHERE shelter_id = $1 AND version = 2",
        [S1],
      )
    ).rows[0].id as string;
    const a2 = await submit(U2_ACTOR, {}, v2);
    expect(a1.kind === "ok" && a2.kind === "ok").toBe(true);
    const rows = (
      await db.admin.query(
        "SELECT user_id, policy_snapshot FROM adoption_applications ORDER BY created_at",
      )
    ).rows;
    expect(rows).toEqual([
      { user_id: U1, policy_snapshot: "Chính sách S1 phiên bản 1" },
      { user_id: U2, policy_snapshot: "Chính sách S1 phiên bản 2" },
    ]);
  });

  it("refuses an acknowledgement of a policy that is no longer current", async () => {
    await db.admin.query(
      "INSERT INTO shelter_policy_versions (shelter_id, version, content) VALUES ($1, 3, 'v3')",
      [S1],
    );
    const r = await submit(U1_ACTOR, {}, POLICY_S1_V1);
    expect(r).toEqual({ kind: "conflict", reason: "policy_changed" });
    expect(await count()).toBe(0);
  });
});

describe("tracking personal requests (UC09)", () => {
  it("lists only the user's own requests", async () => {
    await submit(U1_ACTOR);
    await submit(U2_ACTOR);
    const mine = await listMyApplications(deps, U1_ACTOR);
    expect(mine.kind === "ok" && mine.items).toHaveLength(1);
    const none = await listMyApplications(deps, U3_ACTOR);
    expect(none).toEqual({ kind: "ok", items: [] });
  });

  it("shows status, history, and policy to the owner", async () => {
    const created = await submit(U1_ACTOR);
    if (created.kind !== "ok") throw new Error("setup");
    const r = await getMyApplication(deps, U1_ACTOR, created.applicationId);
    expect(r.kind).toBe("ok");
    if (r.kind !== "ok") return;
    expect(r.application.status).toBe("Submitted");
    expect(r.application.history.map((h) => h.eventType)).toEqual([
      "submitted",
    ]);
    expect(r.application.policySnapshot).toBe("Chính sách S1 phiên bản 1");
    expect(r.application.petName).toBe("Mochi");
    expect(r.application.petPublic).toBe(true);
  });

  it("keeps the private request but drops the public link once the pet is On Hold", async () => {
    const created = await submit(U1_ACTOR);
    if (created.kind !== "ok") throw new Error("setup");
    await db.admin.query(
      "UPDATE pets SET availability = 'On Hold' WHERE id = $1",
      [PET_P],
    );
    const r = await getMyApplication(deps, U1_ACTOR, created.applicationId);
    expect(r.kind === "ok" && r.application.petPublic).toBe(false);
  });

  it("answers another user's request, a missing id and a malformed id identically (case 03)", async () => {
    const created = await submit(U1_ACTOR);
    if (created.kind !== "ok") throw new Error("setup");
    const other = await getMyApplication(deps, U2_ACTOR, created.applicationId);
    const missing = await getMyApplication(
      deps,
      U1_ACTOR,
      "d0000000-0000-4000-8000-0000000000ff",
    );
    const malformed = await getMyApplication(deps, U1_ACTOR, "abc");
    expect(other).toEqual({ kind: "not_found" });
    expect(missing).toEqual(other);
    expect(malformed).toEqual(other);
  });

  it("refuses a guest and shows Staff no personal requests", async () => {
    expect((await listMyApplications(deps, null)).kind).toBe("unauthenticated");
    expect(await listMyApplications(deps, STAFF_A_ACTOR)).toEqual({
      kind: "ok",
      items: [],
    });
    expect(
      (
        await getMyApplication(
          deps,
          STAFF_A_ACTOR,
          "d0000000-0000-4000-8000-0000000000ff",
        )
      ).kind,
    ).toBe("not_found");
  });
});

describe("supplying requested information (UC10)", () => {
  async function needsInformation() {
    const id = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Needs Information",
    });
    await db.admin.query(
      "INSERT INTO adoption_information_requests (application_id, question, asked_by) VALUES ($1,'Bạn có sân không?', $2)",
      [id, "b0000000-0000-4000-8000-000000000001"],
    );
    return id;
  }
  const openQ = async (id: string) =>
    (
      await db.admin.query(
        "SELECT id FROM adoption_information_requests WHERE application_id = $1 AND answered_at IS NULL ORDER BY asked_at DESC LIMIT 1",
        [id],
      )
    ).rows[0].id as string;

  it("stores the answer on the same application and returns it to Under Review (case 04)", async () => {
    const id = await needsInformation();
    const r = await supplyInformation(
      deps,
      U1_ACTOR,
      id,
      "Có sân rộng.",
      await openQ(id),
    );
    expect(r).toEqual({ kind: "ok" });
    expect(await statusOf(db.admin, id)).toBe("Under Review");
    const info = (
      await db.admin.query(
        "SELECT answer, answered_at IS NOT NULL AS answered FROM adoption_information_requests",
      )
    ).rows[0];
    expect(info).toEqual({ answer: "Có sân rộng.", answered: true });
    expect(
      await count("SELECT count(*)::int AS n FROM adoption_applications"),
    ).toBe(1);
    const n = (
      await db.admin.query(
        "SELECT type, recipient_shelter_id FROM notifications",
      )
    ).rows;
    expect(n).toEqual([
      { type: "information_provided", recipient_shelter_id: S1 },
    ]);
  });

  it("keeps the status when the answer is incomplete", async () => {
    const id = await needsInformation();
    const r = await supplyInformation(
      deps,
      U1_ACTOR,
      id,
      "   ",
      await openQ(id),
    );
    expect(r.kind).toBe("validation");
    expect(await statusOf(db.admin, id)).toBe("Needs Information");
  });

  it("refuses an answer once the application is waitlisted, terminal, or repeated", async () => {
    const id = await needsInformation();
    const qid = await openQ(id);
    await supplyInformation(deps, U1_ACTOR, id, "Lần một.", qid);
    const repeated = await supplyInformation(
      deps,
      U1_ACTOR,
      id,
      "Lần hai.",
      qid,
    );
    expect(repeated.kind === "conflict" && repeated.reason).toBe(
      "not_awaiting_information",
    );
    await db.admin.query(
      "UPDATE adoption_applications SET status = 'Waitlisted' WHERE id = $1",
      [id],
    );
    expect((await supplyInformation(deps, U1_ACTOR, id, "x", qid)).kind).toBe(
      "conflict",
    );
    await db.admin.query(
      "UPDATE adoption_applications SET status = 'Rejected' WHERE id = $1",
      [id],
    );
    expect((await supplyInformation(deps, U1_ACTOR, id, "x", qid)).kind).toBe(
      "conflict",
    );
  });

  it("refuses someone else's application as not found", async () => {
    const id = await needsInformation();
    expect(
      await supplyInformation(deps, U2_ACTOR, id, "x", await openQ(id)),
    ).toEqual({
      kind: "not_found",
    });
    expect(await statusOf(db.admin, id)).toBe("Needs Information");
  });
});

describe("answers bound to the current question (PAW-101)", () => {
  const STAFF = "b0000000-0000-4000-8000-000000000001";
  const unanswered = async (id: string) =>
    (
      await db.admin.query(
        "SELECT id, question FROM adoption_information_requests WHERE application_id = $1 AND answered_at IS NULL ORDER BY asked_at, id",
        [id],
      )
    ).rows as { id: string; question: string }[];
  const answerOf = async (qid: string) =>
    (
      await db.admin.query(
        "SELECT answer FROM adoption_information_requests WHERE id = $1",
        [qid],
      )
    ).rows[0].answer as string | null;
  const eventCount = (id: string) =>
    count(
      `SELECT count(*)::int AS n FROM adoption_events WHERE application_id = '${id}'`,
    );
  const noticeCount = (type: string) =>
    count(
      `SELECT count(*)::int AS n FROM notifications WHERE type = '${type}'`,
    );
  const ask = (id: string, question: string) =>
    requestInformation(deps, STAFF_A_ACTOR, id, question);

  /** A asked Q1, B selected, A waitlisted, B withdrew, A back to Under Review. */
  async function afterWaitlistRound() {
    const a = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Needs Information",
    });
    await db.admin.query(
      "INSERT INTO adoption_information_requests (application_id, question, asked_by) VALUES ($1,'Q1?', $2)",
      [a, STAFF],
    );
    const b = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_P,
      status: "Under Review",
    });
    expect((await approveForVisit(deps, STAFF_A_ACTOR, b)).kind).toBe("ok");
    expect(await statusOf(db.admin, a)).toBe("Waitlisted");
    expect((await withdrawApplication(deps, U2_ACTOR, b)).kind).toBe("ok");
    expect(await statusOf(db.admin, a)).toBe("Under Review");
    expect((await ask(a, "Q2?")).kind).toBe("ok");
    expect(await statusOf(db.admin, a)).toBe("Needs Information");
    return a;
  }

  it("after a waitlist round two questions are open and the answer goes to the newest, never the older one", async () => {
    const a = await afterWaitlistRound();
    const [q1, q2] = await unanswered(a);
    expect([q1!.question, q2!.question]).toEqual(["Q1?", "Q2?"]);
    expect(
      await supplyInformation(deps, U1_ACTOR, a, "Trả lời Q2", q2!.id),
    ).toEqual({ kind: "ok" });
    expect(await answerOf(q2!.id)).toBe("Trả lời Q2");
    expect(await answerOf(q1!.id)).toBeNull();
    expect(await statusOf(db.admin, a)).toBe("Under Review");
  });

  it("an answer naming the older open question is refused and neither question changes", async () => {
    const a = await afterWaitlistRound();
    const [q1, q2] = await unanswered(a);
    const events = await eventCount(a);
    const notices = await noticeCount("information_provided");
    expect(
      await supplyInformation(deps, U1_ACTOR, a, "Trả lời Q1", q1!.id),
    ).toEqual({ kind: "conflict", reason: "question_changed" });
    expect(await answerOf(q1!.id)).toBeNull();
    expect(await answerOf(q2!.id)).toBeNull();
    expect(await statusOf(db.admin, a)).toBe("Needs Information");
    expect(await eventCount(a)).toBe(events);
    expect(await noticeCount("information_provided")).toBe(notices);
  });

  it("a stale tab answering Q1 after Q2 was asked leaves Q2 open with no history or notice", async () => {
    const a = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Under Review",
    });
    await ask(a, "Q1?");
    const [q1] = await unanswered(a);
    await supplyInformation(deps, U1_ACTOR, a, "A1", q1!.id);
    await ask(a, "Q2?");
    const [q2] = await unanswered(a);
    const events = await eventCount(a);
    expect(
      await supplyInformation(deps, U1_ACTOR, a, "A1 lần nữa", q1!.id),
    ).toEqual({ kind: "conflict", reason: "question_changed" });
    expect((await unanswered(a)).map((q) => q.id)).toEqual([q2!.id]);
    expect(await answerOf(q1!.id)).toBe("A1");
    expect(await statusOf(db.admin, a)).toBe("Needs Information");
    expect(await eventCount(a)).toBe(events);
    expect(await noticeCount("information_provided")).toBe(1);
  });

  it("a missing, malformed, unknown or foreign question id is refused", async () => {
    const a = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Under Review",
    });
    await ask(a, "Q1?");
    const other = await arrangeApplication(db.admin, {
      userId: U3,
      petId: PET_P,
      status: "Under Review",
    });
    await ask(other, "Other?");
    const [foreign] = await unanswered(other);
    for (const bad of [
      undefined,
      "",
      "not-a-uuid",
      "00000000-0000-4000-8000-000000000000",
      foreign!.id,
    ]) {
      expect(await supplyInformation(deps, U1_ACTOR, a, "x", bad)).toEqual({
        kind: "conflict",
        reason: "question_changed",
      });
    }
    expect(await unanswered(a)).toHaveLength(1);
    expect(await unanswered(other)).toHaveLength(1);
    expect(await statusOf(db.admin, a)).toBe("Needs Information");
  });

  it("another account cannot answer even with the right id, and a waitlisted application refuses", async () => {
    const a = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Under Review",
    });
    await ask(a, "Q1?");
    const [q1] = await unanswered(a);
    expect(await supplyInformation(deps, U2_ACTOR, a, "x", q1!.id)).toEqual({
      kind: "not_found",
    });
    await db.admin.query(
      "UPDATE adoption_applications SET status = 'Waitlisted' WHERE id = $1",
      [a],
    );
    expect(
      await supplyInformation(deps, U1_ACTOR, a, "x", q1!.id),
    ).toMatchObject({ kind: "conflict", reason: "not_awaiting_information" });
    expect(await answerOf(q1!.id)).toBeNull();
  });

  it("the same answer sent twice at once is saved once (repeated rounds)", async () => {
    for (let i = 0; i < rounds(15); i++) {
      await resetData(db.admin);
      const a = await arrangeApplication(db.admin, {
        userId: U1,
        petId: PET_P,
        status: "Under Review",
      });
      await ask(a, "Q1?");
      const [q1] = await unanswered(a);
      const results = await Promise.all([
        supplyInformation(deps, U1_ACTOR, a, "A", q1!.id),
        supplyInformation(deps, U1_ACTOR, a, "A", q1!.id),
      ]);
      expect(results.filter((r) => r.kind === "ok")).toHaveLength(1);
      expect(await noticeCount("information_provided")).toBe(1);
      expect(await unanswered(a)).toHaveLength(0);
    }
  });

  it("answering while another application is selected: one outcome, no answer on a waitlisted application (repeated rounds)", async () => {
    for (let i = 0; i < rounds(15); i++) {
      await resetData(db.admin);
      const a = await arrangeApplication(db.admin, {
        userId: U1,
        petId: PET_P,
        status: "Under Review",
      });
      await ask(a, "Q1?");
      const [q1] = await unanswered(a);
      const b = await arrangeApplication(db.admin, {
        userId: U2,
        petId: PET_P,
        status: "Under Review",
      });
      const [answer] = await Promise.all([
        supplyInformation(deps, U1_ACTOR, a, "A", q1!.id),
        approveForVisit(deps, STAFF_A_ACTOR, b),
      ]);
      const saved = await answerOf(q1!.id);
      if (answer.kind === "ok") expect(saved).toBe("A");
      else expect(saved).toBeNull();
      expect(["Under Review", "Waitlisted"]).toContain(
        await statusOf(db.admin, a),
      );
    }
  });

  it("keeps Q1 in both histories with the superseded label after Q2 is answered", async () => {
    const a = await afterWaitlistRound();
    const [q1, q2] = await unanswered(a);
    expect(
      await supplyInformation(deps, U1_ACTOR, a, "Trả lời Q2", q2!.id),
    ).toEqual({ kind: "ok" });
    // Q1 is still unanswered in the database and stays out of the answer path.
    expect(await answerOf(q1!.id)).toBeNull();

    const owner = await getMyApplication(deps, U1_ACTOR, a);
    expect(owner.kind).toBe("ok");
    if (owner.kind !== "ok") return;
    const ownerList = owner.application.informationRequests;
    const ownerQ1 = ownerList.find((q) => q.id === q1!.id)!;
    expect(isSuperseded(ownerList, ownerQ1)).toBe(true);
    expect(currentQuestion(ownerList)).toBeNull();
    expect(
      isSuperseded(
        ownerList,
        ownerList.find((q) => q.id === q2!.id)!,
      ),
    ).toBe(false);

    const staff = await getApplicationForStaff(deps, STAFF_A_ACTOR, a);
    expect(staff.kind).toBe("ok");
    if (staff.kind !== "ok") return;
    const staffList = staff.application.informationRequests;
    expect(
      isSuperseded(
        staffList,
        staffList.find((q) => q.id === q1!.id)!,
      ),
    ).toBe(true);
  });

  it("refuses an answer to the old Q1 once Q2 has been answered", async () => {
    const a = await afterWaitlistRound();
    const [q1, q2] = await unanswered(a);
    await supplyInformation(deps, U1_ACTOR, a, "Trả lời Q2", q2!.id);
    const events = await eventCount(a);
    const result = await supplyInformation(
      deps,
      U1_ACTOR,
      a,
      "Q1 muộn",
      q1!.id,
    );
    expect(result.kind).toBe("conflict");
    expect(await answerOf(q1!.id)).toBeNull();
    expect(await eventCount(a)).toBe(events);
  });

  describe("one ordering for the page and the server", () => {
    /** Two questions with exact timestamps; the smaller id is inserted last. */
    async function twoQuestions(
      a: string,
      first: { id: string; at: string },
      second: { id: string; at: string },
    ) {
      for (const [q, text] of [
        [first, "Q1?"],
        [second, "Q2?"],
      ] as const)
        await db.admin.query(
          "INSERT INTO adoption_information_requests (id, application_id, question, asked_by, asked_at) VALUES ($1,$2,$3,$4,$5::timestamptz)",
          [q.id, a, text, STAFF, q.at],
        );
    }
    const prepare = () =>
      arrangeApplication(db.admin, {
        userId: U1,
        petId: PET_P,
        status: "Needs Information",
      });

    it.each([
      [
        "within the same millisecond, the larger id asked first",
        "2030-01-01T00:00:00.123100Z",
        "2030-01-01T00:00:00.123900Z",
      ],
      [
        "at exactly the same instant",
        "2030-01-01T00:00:00.123456Z",
        "2030-01-01T00:00:00.123456Z",
      ],
    ])("%s", async (_name, t1, t2) => {
      const a = await prepare();
      const big = "ffffffff-0000-4000-8000-000000000001";
      const small = "00000000-0000-4000-8000-000000000002";
      await twoQuestions(a, { id: big, at: t1 }, { id: small, at: t2 });

      const owner = await getMyApplication(deps, U1_ACTOR, a);
      if (owner.kind !== "ok") throw new Error("expected ok");
      const list = owner.application.informationRequests;
      const pageCurrent = currentQuestion(list);

      // The server accepts exactly the id the page offers.
      const sameInstant = t1 === t2;
      const serverFirst = await supplyInformation(
        deps,
        U1_ACTOR,
        a,
        "Trả lời",
        pageCurrent!.id,
      );
      expect(serverFirst).toEqual({ kind: "ok" });
      expect(pageCurrent!.id).toBe(sameInstant ? big : small);
      expect(await answerOf(pageCurrent!.id)).toBe("Trả lời");
    });
  });

  it("a failing notification rolls the answer back and the question stays open", async () => {
    const a = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Under Review",
    });
    await ask(a, "Q1?");
    const [q1] = await unanswered(a);
    const failing: AdoptionDeps = {
      ...deps,
      notifications: {
        publish: async () => {
          throw new Error("down");
        },
      },
    };
    await expect(
      supplyInformation(failing, U1_ACTOR, a, "A", q1!.id),
    ).rejects.toThrow("down");
    expect(await answerOf(q1!.id)).toBeNull();
    expect(await statusOf(db.admin, a)).toBe("Needs Information");
  });
});

describe("withdrawing (UC11)", () => {
  async function holderWithWaitlist() {
    const holder = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Approved for Visit",
    });
    const waiting = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_P,
      status: "Waitlisted",
    });
    await db.admin.query(
      "UPDATE pets SET availability = 'On Hold' WHERE id = $1",
      [PET_P],
    );
    return { holder, waiting };
  }

  it("withdraws a waitlisted application without touching the holder or the pet (case 06)", async () => {
    const { holder, waiting } = await holderWithWaitlist();
    const r = await withdrawApplication(deps, U2_ACTOR, waiting, "Đổi ý");
    expect(r).toEqual({ kind: "ok", repeated: false });
    expect(await statusOf(db.admin, waiting)).toBe("Withdrawn");
    expect(await statusOf(db.admin, holder)).toBe("Approved for Visit");
    expect(await petAvailability(db.admin, PET_P)).toBe("On Hold");
    expect(cancelled).toEqual([waiting]);
  });

  it("releases the pet when the holder withdraws and returns the waitlist to review without choosing anyone (case 06)", async () => {
    const { holder, waiting } = await holderWithWaitlist();
    const r = await withdrawApplication(deps, U1_ACTOR, holder);
    expect(r).toEqual({ kind: "ok", repeated: false });
    expect(await statusOf(db.admin, holder)).toBe("Withdrawn");
    expect(await statusOf(db.admin, waiting)).toBe("Under Review");
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_applications WHERE status IN ('Approved for Visit','Approved for Handover')",
      ),
    ).toBe(0);
    expect(cancelled).toContain(holder);
  });

  it("lets the holder withdraw from Approved for Handover", async () => {
    const holder = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Approved for Handover",
    });
    await db.admin.query(
      "UPDATE pets SET availability = 'On Hold' WHERE id = $1",
      [PET_P],
    );
    expect((await withdrawApplication(deps, U1_ACTOR, holder)).kind).toBe("ok");
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
  });

  it.each(["Submitted", "Under Review", "Needs Information", "Waitlisted"])(
    "withdraws from %s",
    async (status) => {
      const id = await arrangeApplication(db.admin, {
        userId: U1,
        petId: PET_P,
        status,
      });
      expect((await withdrawApplication(deps, U1_ACTOR, id)).kind).toBe("ok");
      expect(await statusOf(db.admin, id)).toBe("Withdrawn");
    },
  );

  it("closes the waitlist with a reason instead of reopening a pet that is no longer eligible", async () => {
    const { holder, waiting } = await holderWithWaitlist();
    await db.admin.query(
      "UPDATE pets SET availability = 'Adopted' WHERE id = $1",
      [PET_P],
    );
    await withdrawApplication(deps, U1_ACTOR, holder);
    expect(await statusOf(db.admin, waiting)).toBe("Closed");
    expect(await petAvailability(db.admin, PET_P)).toBe("Adopted");
    const reason = (
      await db.admin.query(
        "SELECT status_reason FROM adoption_applications WHERE id = $1",
        [waiting],
      )
    ).rows[0].status_reason;
    expect(reason).toContain("nhận nuôi");
  });

  it("is safe to repeat: one withdrawal, one notification", async () => {
    const { waiting } = await holderWithWaitlist();
    await withdrawApplication(deps, U2_ACTOR, waiting);
    const again = await withdrawApplication(deps, U2_ACTOR, waiting);
    expect(again).toEqual({ kind: "ok", repeated: true });
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_events WHERE event_type = 'withdrawn'",
      ),
    ).toBe(1);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM notifications WHERE type = 'application_withdrawn'",
      ),
    ).toBe(1);
  });

  it("refuses a terminal application, someone else's, and a guest", async () => {
    const rejected = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Rejected",
    });
    const refused = await withdrawApplication(deps, U1_ACTOR, rejected);
    expect(refused.kind === "conflict" && refused.reason).toBe(
      "already_terminal",
    );
    const mine = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Submitted",
    });
    expect(await withdrawApplication(deps, U2_ACTOR, mine)).toEqual({
      kind: "not_found",
    });
    expect((await withdrawApplication(deps, null, mine)).kind).toBe(
      "unauthenticated",
    );
    expect(await statusOf(db.admin, mine)).toBe("Submitted");
  });

  it("allows only one of two concurrent withdrawals to take effect", async () => {
    const { holder } = await holderWithWaitlist();
    const results = await Promise.all([
      withdrawApplication(deps, U1_ACTOR, holder),
      withdrawApplication(deps, U1_ACTOR, holder),
    ]);
    expect(results.every((r) => r.kind === "ok")).toBe(true);
    expect(
      await count(
        "SELECT count(*)::int AS n FROM adoption_events WHERE event_type = 'withdrawn'",
      ),
    ).toBe(1);
    expect(await petAvailability(db.admin, PET_P)).toBe("Available");
  });
});
