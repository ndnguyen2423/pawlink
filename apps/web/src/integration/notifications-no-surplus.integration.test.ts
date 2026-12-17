import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAdoptionDeps } from "../app/_composition/adoption";
import { buildAppointmentDeps } from "../app/_composition/appointment";
import { buildIntakeDeps } from "../app/_composition/intake";
import { startReview } from "../modules/adoption/application/review";
import { submitApplication } from "../modules/adoption/application/submit";
import {
  confirmAppointment,
  proposeAppointment,
  proposeNewTime,
} from "../modules/appointment/application/scheduling";
import {
  decideIntake,
  submitIntake,
  supplyIntake,
} from "../modules/intake/application/use-cases";
import { createIdentityService } from "../modules/identity/infrastructure";
import type { Actor } from "../modules/identity/application/contracts";
import {
  PET_P,
  POLICY_S1_V1,
  S1,
  STAFF_A,
  STAFF_A_ACTOR,
  STAFF_B_ACTOR,
  STAFF_C_ACTOR,
  U1,
  U2,
  U1_ACTOR,
  U2_ACTOR,
  VALID_FORM,
  appointmentStatus,
  arrangeAppointment,
  arrangeApplication,
  resetData,
  rounds,
  seedAcceptanceData,
  statusOf,
  currentIntent,
} from "../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../test-support/test-database";
import type { AdoptionDeps } from "../modules/adoption/application/ports";
import type { AppointmentDeps } from "../modules/appointment/application/ports";
import type { IntakeDeps } from "../modules/intake/application/ports";

// PAW-63: no surplus and no leaked notifications, through the real producers.
let db: TestDatabase;
let adoption: AdoptionDeps;
let appt: AppointmentDeps;
let intake: IntakeDeps;
const NOW = new Date("2030-01-01T00:00:00Z");
const slot = (time: string) => ({
  date: "2030-02-01",
  time,
  location: "Cổng trạm",
});
const failing = {
  publish: async () => {
    throw new Error("notification store down");
  },
};

beforeAll(async () => {
  db = await createTestDatabase("pawlink_pa5_notifications_test");
  await seedAcceptanceData(db.admin);
  adoption = buildAdoptionDeps(db.pool);
  appt = { ...buildAppointmentDeps(db.pool), clock: { now: () => NOW } };
  intake = { ...buildIntakeDeps(db.pool), clock: { now: () => NOW } };
});
afterAll(async () => {
  await db?.close();
});
beforeEach(async () => {
  await resetData(db.admin);
  await db.admin.query(
    "UPDATE staff_memberships SET revoked_at = NULL WHERE revoked_at IS NOT NULL",
  );
});

const q = async (sql: string, p: unknown[] = []) =>
  (await db.admin.query(sql, p)).rows;
const count = async (sql: string, p: unknown[] = []) =>
  Number((await q(sql, p))[0].n);
const notices = (type: string) =>
  count("SELECT count(*) n FROM notifications WHERE type = $1", [type]);
const total = () => count("SELECT count(*) n FROM notifications");
const service = () => createIdentityService(db.pool);

const apply = async (actor: Actor = U1_ACTOR) => {
  const r = await submitApplication(adoption, actor, {
    petId: PET_P,
    policyVersionId: POLICY_S1_V1,
    raw: { ...VALID_FORM },
  });
  if (r.kind !== "ok") throw new Error(JSON.stringify(r));
  return r.applicationId;
};
const SURRENDER = {
  kind: "Owner Surrender",
  shelterId: S1,
  animalName: "Mướp",
  species: "Cat",
  description: "Mèo tam thể.",
  carerName: "Nguyễn Văn A",
  surrenderReason: "Chuyển nhà.",
};
const newIntake = async () => {
  const r = await submitIntake(intake, U1_ACTOR, SURRENDER);
  if (r.kind !== "ok") throw new Error(JSON.stringify(r));
  return r.intakeId;
};

describe("repeated actions leave one notice per recipient (3.1)", () => {
  it("adoption: the same decision twice, and twice at once", async () => {
    const a = await apply();
    await startReview(adoption, STAFF_A_ACTOR, a);
    await startReview(adoption, STAFF_B_ACTOR, a);
    expect(await notices("application_review_started")).toBe(1);

    for (let i = 0; i < rounds(10); i++) {
      await resetData(db.admin);
      const b = await apply();
      await Promise.all([
        startReview(adoption, STAFF_A_ACTOR, b),
        startReview(adoption, STAFF_B_ACTOR, b),
      ]);
      expect(await notices("application_review_started")).toBe(1);
    }
  });

  it("appointment: confirming twice, and twice at once", async () => {
    const app = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Approved for Visit",
    });
    const t = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
      proposedByRole: "Staff",
    });
    await confirmAppointment(appt, U1_ACTOR, t);
    const once = await total();
    await confirmAppointment(appt, U1_ACTOR, t);
    expect(await total()).toBe(once);

    for (let i = 0; i < rounds(10); i++) {
      await resetData(db.admin);
      const a2 = await arrangeApplication(db.admin, {
        userId: U1,
        petId: PET_P,
        status: "Approved for Visit",
      });
      const t2 = await arrangeAppointment(db.admin, {
        adoptionApplicationId: a2,
        type: "Adoption Visit",
        status: "Pending Confirmation",
        proposedByRole: "Staff",
      });
      await Promise.all([
        confirmAppointment(appt, U1_ACTOR, t2),
        confirmAppointment(appt, U1_ACTOR, t2),
      ]);
      expect(await notices("appointment_confirmed")).toBe(1);
    }
  });

  it("intake: a repeated decision and a repeated answer", async () => {
    const id = await newIntake();
    await decideIntake(intake, STAFF_A_ACTOR, id, "start_review", {});
    await decideIntake(intake, STAFF_B_ACTOR, id, "start_review", {});
    await decideIntake(intake, STAFF_A_ACTOR, id, "ask", { question: "Tuổi?" });
    const question = (
      await db.admin.query(
        "SELECT id FROM intake_information_requests WHERE intake_request_id = $1 AND answered_at IS NULL",
        [id],
      )
    ).rows[0].id as string;
    await supplyIntake(intake, U1_ACTOR, id, "2 tuổi", question);
    await supplyIntake(intake, U1_ACTOR, id, "2 tuổi", question);
    expect(await notices("intake_submitted")).toBe(1);
    expect(await notices("intake_review_started")).toBe(1);
    expect(await notices("intake_information_requested")).toBe(1);
    expect(await notices("intake_information_provided")).toBe(1);
  });
});

describe("failures and stale actions leave nothing behind (3.2)", () => {
  it("a failing notification rolls back the adoption decision, the confirmation and the intake submission", async () => {
    const a = await apply();
    const before = await total();
    await expect(
      startReview({ ...adoption, notifications: failing }, STAFF_A_ACTOR, a),
    ).rejects.toThrow("notification store down");
    expect(await statusOf(db.admin, a)).toBe("Submitted");

    const app = await arrangeApplication(db.admin, {
      userId: U2,
      petId: PET_P,
      status: "Approved for Visit",
    });
    const t = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      ownerUserId: U2,
      type: "Adoption Visit",
      status: "Pending Confirmation",
      proposedByRole: "Staff",
    });
    await expect(
      confirmAppointment({ ...appt, notifications: failing }, U2_ACTOR, t),
    ).rejects.toThrow();
    expect(await appointmentStatus(db.admin, t)).toBe("Pending Confirmation");

    await expect(
      submitIntake({ ...intake, notifications: failing }, U1_ACTOR, SURRENDER),
    ).rejects.toThrow();
    expect(await count("SELECT count(*) n FROM intake_requests")).toBe(0);
    expect(await total()).toBe(before);
  });

  it("a stale pending visit after approval for handover is refused without a notice", async () => {
    const app = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Approved for Handover",
    });
    await db.admin.query(
      "INSERT INTO adoption_visit_outcomes (application_id, appointment_id, outcome, decided_by) VALUES ($1, gen_random_uuid(), 'Suitable', $2)",
      [app, STAFF_A],
    );
    const stale = await arrangeAppointment(db.admin, {
      adoptionApplicationId: app,
      type: "Adoption Visit",
      status: "Pending Confirmation",
      proposedByRole: "Staff",
    });
    const before = await total();
    expect(await confirmAppointment(appt, U1_ACTOR, stale)).toMatchObject({
      kind: "conflict",
    });
    expect(
      await proposeNewTime(
        appt,
        U1_ACTOR,
        stale,
        slot("15:00"),
        ...(await currentIntent(db.admin, stale)),
      ),
    ).toMatchObject({ kind: "conflict" });
    expect(await total()).toBe(before);
    expect(await appointmentStatus(db.admin, stale)).toBe(
      "Pending Confirmation",
    );
  });
});

describe("one of several times chosen (3.3)", () => {
  it("sends the owner and the shelter one combined notice each and no per-time alert", async () => {
    const app = await arrangeApplication(db.admin, {
      userId: U1,
      petId: PET_P,
      status: "Approved for Visit",
    });
    for (const t of ["10:00", "11:00", "14:00"])
      expect(
        (
          await proposeAppointment(appt, STAFF_A_ACTOR, {
            kind: "adoption",
            requestId: app,
            type: "Adoption Visit",
            ...slot(t),
          })
        ).kind,
      ).toBe("ok");
    const chosen = (
      await q(
        "SELECT id FROM appointments WHERE adoption_application_id = $1 AND status = 'Pending Confirmation' ORDER BY starts_at OFFSET 1 LIMIT 1",
        [app],
      )
    )[0].id as string;
    const before = await total();
    await confirmAppointment(appt, U1_ACTOR, chosen);

    expect((await total()) - before).toBe(2);
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE type = 'appointment_confirmed' AND recipient_user_id = $1",
        [U1],
      ),
    ).toBe(1);
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE type = 'appointment_confirmed' AND recipient_shelter_id = $1",
        [S1],
      ),
    ).toBe(1);
    expect(await notices("appointment_cancelled")).toBe(0);
  });
});

describe("notifications never cross a boundary (3.4)", () => {
  it("shows an entry only to its recipient, and nothing to Staff whose access ended", async () => {
    const id = await newIntake(); // notice for S1
    await decideIntake(intake, STAFF_A_ACTOR, id, "start_review", {}); // notice for U1
    await decideIntake(intake, STAFF_A_ACTOR, id, "ask", { question: "Tuổi?" });

    const mine = await service().listNotifications(U1_ACTOR);
    expect(mine.map((n) => n.type).sort()).toEqual([
      "intake_information_requested",
      "intake_review_started",
    ]);
    expect(mine.every((n) => n.recipientKind === "user")).toBe(true);

    expect(await service().listNotifications(U2_ACTOR)).toEqual([]);
    expect(await service().listNotifications(STAFF_C_ACTOR)).toEqual([]);

    const shelter = await service().listNotifications(STAFF_A_ACTOR);
    expect(shelter.map((n) => n.type)).toEqual(["intake_submitted"]);

    // The membership is revoked: the actor is rebuilt from the database.
    await db.admin.query(
      "UPDATE staff_memberships SET revoked_at = now() WHERE user_id = $1",
      [STAFF_A],
    );
    const active = (
      await q(
        "SELECT shelter_id FROM staff_memberships WHERE user_id = $1 AND revoked_at IS NULL",
        [STAFF_A],
      )
    ).map((r) => r.shelter_id as string);
    expect(active).toEqual([]);
    expect(
      await service().listNotifications({
        ...STAFF_A_ACTOR,
        shelterIds: active,
      }),
    ).toEqual([]);
  });

  it("a notification carries no other applicant's or owner's details", async () => {
    const a1 = await apply(U1_ACTOR);
    const a2 = await apply(U2_ACTOR);
    await startReview(adoption, STAFF_A_ACTOR, a1);
    await startReview(adoption, STAFF_A_ACTOR, a2);
    const u1 = await service().listNotifications(U1_ACTOR);
    const u2 = await service().listNotifications(U2_ACTOR);
    expect(u1.every((n) => n.targetId === a1)).toBe(true);
    expect(u2.every((n) => n.targetId === a2)).toBe(true);
  });
});
