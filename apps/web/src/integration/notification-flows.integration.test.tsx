import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAdoptionDeps } from "../app/_composition/adoption";
import { buildAppointmentDeps } from "../app/_composition/appointment";
import { buildIntakeDeps } from "../app/_composition/intake";
import { NotificationList } from "../app/_components/notification-list";
import {
  closeApplication,
  rejectApplication,
  requestInformation,
  approveForVisit,
  startReview,
} from "../modules/adoption/application/review";
import { submitApplication } from "../modules/adoption/application/submit";
import { supplyInformation } from "../modules/adoption/application/supply-information";
import { withdrawApplication } from "../modules/adoption/application/withdraw";
import type { AdoptionDeps } from "../modules/adoption/application/ports";
import type { ApplicationStatus } from "../modules/adoption/domain/status";
import { statusLabel } from "../modules/adoption/ui/labels";
import {
  confirmAdoptionHandover,
  recordNoShow,
  recordVisitOutcome,
} from "../modules/appointment/application/outcomes";
import {
  cancelAppointment,
  confirmAppointment,
  declineAppointment,
  proposeAppointment,
  proposeNewTime,
} from "../modules/appointment/application/scheduling";
import type { AppointmentDeps } from "../modules/appointment/application/ports";
import type { Actor } from "../modules/identity/application/contracts";
import {
  ACTOR_LABEL,
  DESCRIBED_TYPES,
  describeNotification,
  type RecipientKind,
} from "../modules/identity/application/notification-description";
import { createIdentityService } from "../modules/identity/infrastructure";
import type { IntakeDeps } from "../modules/intake/application/ports";
import {
  confirmReceived,
  decideIntake,
  submitIntake,
  supplyIntake,
  withdrawIntake,
} from "../modules/intake/application/use-cases";
import {
  PET_P,
  POLICY_S1_V1,
  S1,
  STAFF_A_ACTOR,
  STAFF_B_ACTOR,
  STAFF_C_ACTOR,
  U1_ACTOR,
  U2_ACTOR,
  U3_ACTOR,
  VALID_FORM,
  resetData,
  seedAcceptanceData,
} from "../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../test-support/test-database";

// PAW-94: the descriptions are proved against the events the real flows store,
// not against a text search of the source.
let db: TestDatabase;
let adoption: AdoptionDeps;
let appt: AppointmentDeps;
let intake: IntakeDeps;
const NOW = new Date("2030-01-01T00:00:00Z");
const slot = (time = "10:00") => ({
  date: "2030-02-01",
  time,
  location: "Cổng trạm",
});

beforeAll(async () => {
  db = await createTestDatabase("pawlink_pa5_notification_flows_test");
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
});

const q = async (sql: string, p: unknown[] = []) =>
  (await db.admin.query(sql, p)).rows;
const service = () => createIdentityService(db.pool);
const ok = async <T extends { kind: string }>(r: Promise<T>): Promise<T> => {
  const result = await r;
  expect(result.kind).toBe("ok");
  return result;
};

/** Every (type, recipient kind) the flows stored. */
const seen = new Set<string>();
async function collect() {
  const rows = await q(
    `SELECT DISTINCT type,
            CASE WHEN recipient_user_id IS NOT NULL THEN 'user' ELSE 'shelter' END AS kind
       FROM notifications`,
  );
  for (const r of rows) seen.add(`${r.type}/${r.kind}`);
}

/** Renders the list the actor sees and checks each entry against its description. */
async function expectRendered(actor: Actor, kind: RecipientKind) {
  const items = await service().listNotifications(actor);
  for (const item of items) {
    expect(item.recipientKind, item.type).toBe(kind);
    const desc = describeNotification(item.type, kind);
    expect(desc, `${item.type}/${kind} has no description`).not.toBeNull();
    const html = renderToStaticMarkup(<NotificationList items={[item]} />);
    expect(html).toContain(desc!.status);
    expect(html).toContain(ACTOR_LABEL[desc!.actor]);
    expect(html).toContain("Bước tiếp theo:");
    expect(html).toContain(desc!.next);
    const base =
      item.targetType === "adoption_application"
        ? kind === "user"
          ? "/me/requests/"
          : "/staff/applications/"
        : kind === "user"
          ? "/me/intake/"
          : "/staff/intake/";
    expect(html).toContain(`href="${base}${item.targetId}"`);
  }
  return items;
}

const apply = async (actor: Actor = U1_ACTOR) => {
  const r = await submitApplication(adoption, actor, {
    petId: PET_P,
    policyVersionId: POLICY_S1_V1,
    raw: { ...VALID_FORM },
  });
  if (r.kind !== "ok") throw new Error(JSON.stringify(r));
  return r.applicationId;
};
const apptId = async (type: string) =>
  (
    await q(
      "SELECT id FROM appointments WHERE type = $1 AND status NOT IN ('Cancelled','Declined','Replaced') ORDER BY created_at DESC",
      [type],
    )
  )[0].id as string;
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
const openQuestion = async (table: string, col: string, id: string) =>
  (
    await q(
      `SELECT id FROM ${table} WHERE ${col} = $1 AND answered_at IS NULL`,
      [id],
    )
  )[0].id as string;

/** adoption: question, answer and rejection (PAW-94): the applicant and the shelter see a described step, actor, link and nothing else. */
async function questionFlow() {
  const a = await apply();
  await ok(startReview(adoption, STAFF_A_ACTOR, a));
  await ok(requestInformation(adoption, STAFF_A_ACTOR, a, "Nhà có sân?"));
  const question = await openQuestion(
    "adoption_information_requests",
    "application_id",
    a,
  );
  await ok(supplyInformation(adoption, U1_ACTOR, a, "Có sân.", question));
  // The status after the answer, read from the database and named by the page's own label.
  const afterAnswer = (
    await q("SELECT status FROM adoption_applications WHERE id = $1", [a])
  )[0].status as string;
  expect(afterAnswer).toBe("Under Review");
  await ok(rejectApplication(adoption, STAFF_A_ACTOR, a, "Không phù hợp"));

  const user = await expectRendered(U1_ACTOR, "user");
  expect(user.map((n) => n.type).sort()).toEqual([
    "application_rejected",
    "application_review_started",
    "information_requested",
  ]);
  const shelter = await expectRendered(STAFF_A_ACTOR, "shelter");
  expect(shelter.map((n) => n.type).sort()).toEqual([
    "application_submitted",
    "information_provided",
  ]);
  // The shelter's answer notice names the status the application returned to,
  // checked against the page's own label and not against the description table.
  const answered = shelter.find((n) => n.type === "information_provided")!;
  expect(
    renderToStaticMarkup(<NotificationList items={[answered]} />),
  ).toContain(statusLabel[afterAnswer as ApplicationStatus]);

  // The applicant is asked to answer; the rejection needs no action and points to the reason.
  expect(describeNotification("information_requested", "user")).toMatchObject({
    actor: "you",
  });
  expect(describeNotification("information_provided", "shelter")).toMatchObject(
    { actor: "you" },
  );
  expect(describeNotification("application_rejected", "user")).toMatchObject({
    actor: "none",
  });
  expect(describeNotification("application_rejected", "user")!.next).toMatch(
    /lý do/,
  );

  // Nobody else sees them: another User, another shelter, Staff whose access ended.
  expect(await service().listNotifications(U2_ACTOR)).toEqual([]);
  expect(await service().listNotifications(U3_ACTOR)).toEqual([]);
  expect(await service().listNotifications(STAFF_C_ACTOR)).toEqual([]);
  expect(
    await service().listNotifications({ ...STAFF_B_ACTOR, shelterIds: [] }),
  ).toEqual([]);
  // One notice per event, no compensating extras.
  expect(await q("SELECT 1 FROM notifications")).toHaveLength(5);
  await collect();
}

/** adoption: selection, waitlist, release, withdrawal and closing: describes each stored notice for both roles. */
async function selectionFlow() {
  const a1 = await apply(U1_ACTOR);
  const a2 = await apply(U2_ACTOR);
  for (const id of [a1, a2]) await ok(startReview(adoption, STAFF_A_ACTOR, id));
  await ok(approveForVisit(adoption, STAFF_A_ACTOR, a1));
  await ok(withdrawApplication(adoption, U1_ACTOR, a1));
  await expectRendered(U1_ACTOR, "user");
  await expectRendered(U2_ACTOR, "user");
  await expectRendered(STAFF_A_ACTOR, "shelter");
  await collect();

  await resetData(db.admin);
  const c = await apply();
  await ok(startReview(adoption, STAFF_A_ACTOR, c));
  await ok(closeApplication(adoption, STAFF_A_ACTOR, c, "Đã có người nhận"));
  await expectRendered(U1_ACTOR, "user");
  await collect();
}

/** appointments and the adoption chain: proposal, decline, new time, confirmation, cancellation, no-show, handover approval and completion. */
async function appointmentFlow() {
  const a = await apply();
  await ok(startReview(adoption, STAFF_A_ACTOR, a));
  await ok(approveForVisit(adoption, STAFF_A_ACTOR, a));
  const propose = (type: string, time = "10:00") =>
    ok(
      proposeAppointment(appt, STAFF_A_ACTOR, {
        kind: "adoption",
        requestId: a,
        type,
        ...slot(time),
      }),
    );

  await propose("Adoption Visit");
  await ok(declineAppointment(appt, U1_ACTOR, await apptId("Adoption Visit")));
  await propose("Adoption Visit", "11:00");
  // The applicant answers with a new time; Staff decline it (to the applicant).
  await ok(
    proposeNewTime(
      appt,
      U1_ACTOR,
      await apptId("Adoption Visit"),
      slot("12:00"),
      "counter",
      "Pending Confirmation",
    ),
  );
  await ok(
    declineAppointment(appt, STAFF_A_ACTOR, await apptId("Adoption Visit")),
  );
  // The applicant confirms a proposal, then cancels it (to the shelter).
  await propose("Adoption Visit", "12:30");
  await ok(confirmAppointment(appt, U1_ACTOR, await apptId("Adoption Visit")));
  await ok(cancelAppointment(appt, U1_ACTOR, await apptId("Adoption Visit")));
  // Staff change a confirmed time (to the applicant), then cancel.
  await propose("Adoption Visit", "13:00");
  await ok(confirmAppointment(appt, U1_ACTOR, await apptId("Adoption Visit")));
  await ok(
    proposeNewTime(
      appt,
      STAFF_A_ACTOR,
      await apptId("Adoption Visit"),
      slot("13:30"),
      "reschedule",
      "Confirmed",
    ),
  );
  await ok(
    cancelAppointment(appt, STAFF_A_ACTOR, await apptId("Adoption Visit")),
  );
  await propose("Adoption Visit", "13:45");
  await ok(confirmAppointment(appt, U1_ACTOR, await apptId("Adoption Visit")));
  await ok(recordNoShow(appt, STAFF_A_ACTOR, await apptId("Adoption Visit")));
  await propose("Adoption Visit", "14:00");
  await ok(confirmAppointment(appt, U1_ACTOR, await apptId("Adoption Visit")));
  await ok(
    recordVisitOutcome(appt, STAFF_A_ACTOR, await apptId("Adoption Visit"), {
      outcome: "Suitable",
    }),
  );
  await propose("Adoption Handover", "15:00");
  await ok(
    confirmAppointment(appt, U1_ACTOR, await apptId("Adoption Handover")),
  );
  await ok(
    confirmAdoptionHandover(
      appt,
      STAFF_A_ACTOR,
      await apptId("Adoption Handover"),
    ),
  );

  await expectRendered(U1_ACTOR, "user");
  await expectRendered(STAFF_A_ACTOR, "shelter");
  expect(
    (await q("SELECT DISTINCT type FROM notifications")).map((r) => r.type),
  ).toEqual(
    expect.arrayContaining([
      "appointment_proposed",
      "appointment_declined",
      "appointment_replaced",
      "appointment_confirmed",
      "appointment_cancelled",
      "appointment_no_show",
      "application_handover_approved",
      "application_completed",
    ]),
  );
  await collect();
}

/** intake requests: submission through receipt, decline, close and withdrawal. */
async function intakeFlow() {
  const a = await newIntake();
  await ok(decideIntake(intake, STAFF_A_ACTOR, a, "start_review", {}));
  await ok(
    decideIntake(intake, STAFF_A_ACTOR, a, "ask", { question: "Tuổi?" }),
  );
  await ok(
    supplyIntake(
      intake,
      U1_ACTOR,
      a,
      "2 tuổi",
      await openQuestion("intake_information_requests", "intake_request_id", a),
    ),
  );
  await ok(decideIntake(intake, STAFF_A_ACTOR, a, "accept", {}));
  await ok(confirmReceived(intake, STAFF_A_ACTOR, a));
  await expectRendered(U1_ACTOR, "user");
  await expectRendered(STAFF_A_ACTOR, "shelter");
  await collect();

  for (const decision of ["decline", "close"] as const) {
    await resetData(db.admin);
    const b = await newIntake();
    await ok(decideIntake(intake, STAFF_A_ACTOR, b, "start_review", {}));
    await ok(
      decideIntake(intake, STAFF_A_ACTOR, b, decision, { reason: "Lý do" }),
    );
    await expectRendered(U1_ACTOR, "user");
    await collect();
  }

  await resetData(db.admin);
  const w = await newIntake();
  await ok(withdrawIntake(intake, U1_ACTOR, w, "Đổi ý"));
  await expectRendered(STAFF_A_ACTOR, "shelter");
  await collect();
}

/** Every flow, in the order the coverage check runs them. */
const FLOWS = [questionFlow, selectionFlow, appointmentFlow, intakeFlow];

describe("adoption: question, answer and rejection (PAW-94)", () => {
  it("the applicant and the shelter see a described step, actor, link and nothing else", async () => {
    await questionFlow();
  });
});

describe("adoption: selection, waitlist, release, withdrawal and closing", () => {
  it("describes each stored notice for both roles", async () => {
    await selectionFlow();
  });
});

describe("appointments and the adoption chain", () => {
  it("proposal, decline, new time, confirmation, cancellation, no-show, handover approval and completion", async () => {
    await appointmentFlow();
  });
});

describe("intake requests", () => {
  it("submission through receipt, decline, close and withdrawal", async () => {
    await intakeFlow();
  });
});

describe("coverage of the descriptions", () => {
  it("every stored type and recipient kind is described, and no description is unused", async () => {
    // Runs every flow itself, so this test gives the same result alone or with the file.
    seen.clear();
    for (const flow of FLOWS) {
      await resetData(db.admin);
      await flow();
    }
    const undescribed = [...seen].filter((pair) => {
      const [type, kind] = pair.split("/") as [string, RecipientKind];
      return describeNotification(type, kind) === null;
    });
    expect(undescribed).toEqual([]);

    // A described type that no flow stored is an entry for an event that no longer exists.
    const storedTypes = new Set([...seen].map((pair) => pair.split("/")[0]));
    expect(DESCRIBED_TYPES.filter((t) => !storedTypes.has(t)).sort()).toEqual(
      [],
    );
  });
});
