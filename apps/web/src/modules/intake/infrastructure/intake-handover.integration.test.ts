import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildAppointmentDeps } from "../../../app/_composition/appointment";
import { buildIntakeDeps } from "../../../app/_composition/intake";
import {
  appointmentStatus,
  arrangeAppointment,
  arrangeIntake,
  resetData,
  seedAcceptanceData,
  STAFF_A_ACTOR,
  STAFF_B_ACTOR,
  STAFF_C_ACTOR,
  U1_ACTOR,
  U2_ACTOR,
  rounds,
  S2,
} from "../../../test-support/fixtures";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import { PgPublicPetReader } from "../../pet/infrastructure/pg-public-pet-reader";
import {
  getPublicPet,
  searchPublicPets,
} from "../../pet/application/use-cases";
import { createLifecycle } from "../../appointment/application/lifecycle";
import type { AppointmentDeps } from "../../appointment/application/ports";
import {
  confirmAppointment,
  proposeAppointment,
} from "../../appointment/application/scheduling";
import type { IntakeDeps } from "../application/ports";
import {
  confirmReceived,
  listIntake,
  viewIntake,
  withdrawIntake,
} from "../application/use-cases";

let db: TestDatabase;
let intake: IntakeDeps;
let appts: AppointmentDeps;
const NOW = new Date("2030-01-01T00:00:00Z");

beforeAll(async () => {
  db = await createTestDatabase("pawlink_intake_handover_test");
  await seedAcceptanceData(db.admin);
  intake = { ...buildIntakeDeps(db.pool), clock: { now: () => NOW } };
  appts = { ...buildAppointmentDeps(db.pool), clock: { now: () => NOW } };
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
const petsOf = (id: string) =>
  count("SELECT count(*) n FROM pets WHERE intake_request_id = $1", [id]);

describe("viewing (probes)", () => {
  it("owner and shelter Staff see it, simulated flag included; others get not-found", async () => {
    const id = await arrangeIntake(db.admin);
    for (const actor of [U1_ACTOR, STAFF_A_ACTOR]) {
      const r = await viewIntake(intake, actor, id);
      expect(r).toMatchObject({
        kind: "ok",
        intake: { status: "Accepted for Handover", simulated: true },
      });
    }
    expect(await viewIntake(intake, U2_ACTOR, id)).toEqual({
      kind: "not_found",
    });
    expect(await viewIntake(intake, STAFF_C_ACTOR, id)).toEqual({
      kind: "not_found",
    });
    expect(await viewIntake(intake, U1_ACTOR, "bad")).toEqual({
      kind: "not_found",
    });
    expect(await viewIntake(intake, null, id)).toEqual({
      kind: "unauthenticated",
    });
  });

  it("lists only the actor's own or the shelter's requests", async () => {
    const mine = await arrangeIntake(db.admin);
    await arrangeIntake(db.admin, {
      shelterId: "22222222-2222-4222-8222-222222222222",
    });
    expect((await listIntake(intake, U1_ACTOR)).map((i) => i.id)).toContain(
      mine,
    );
    expect(await listIntake(intake, U2_ACTOR)).toEqual([]);
    expect((await listIntake(intake, STAFF_A_ACTOR)).map((i) => i.id)).toEqual([
      mine,
    ]);
  });
});

describe("receipt (UC23, case 13)", () => {
  it("a Confirmed appointment alone is not receipt: Accepted stays and no pet exists", async () => {
    const id = await arrangeIntake(db.admin);
    await arrangeAppointment(db.admin, {
      intakeRequestId: id,
      type: "Intake Handover",
      status: "Confirmed",
    });
    expect(await petsOf(id)).toBe(0);
    expect(
      (await q("SELECT status FROM intake_requests WHERE id = $1", [id]))[0]
        .status,
    ).toBe("Accepted for Handover");
  });

  it("Staff confirms: Received with actor and time, appointment Completed, one Not Ready Draft pet, user notified, not public", async () => {
    const id = await arrangeIntake(db.admin, { name: "Bông" });
    const appt = await arrangeAppointment(db.admin, {
      intakeRequestId: id,
      type: "Intake Handover",
      status: "Confirmed",
    });
    const open = await arrangeAppointment(db.admin, {
      intakeRequestId: id,
      type: "Intake Handover",
      status: "Pending Confirmation",
    });
    const r = await confirmReceived(intake, STAFF_A_ACTOR, id);
    expect(r).toMatchObject({ kind: "ok", repeated: false });
    const [row] = await q(
      "SELECT status, received_by, received_at FROM intake_requests WHERE id = $1",
      [id],
    );
    expect(row.status).toBe("Received");
    expect(row.received_by).toBe(STAFF_A_ACTOR.userId);
    expect(row.received_at).toBeInstanceOf(Date);
    expect(await appointmentStatus(db.admin, appt)).toBe("Completed");
    expect(await appointmentStatus(db.admin, open)).toBe("Cancelled");
    const [pet] = await q(
      "SELECT name, description, availability, listing_status, shelter_id FROM pets WHERE intake_request_id = $1",
      [id],
    );
    expect(pet).toMatchObject({
      name: "",
      description: null,
      availability: "Not Ready",
      listing_status: "Draft",
    });
    expect(
      await count(
        "SELECT count(*) n FROM pet_photos p JOIN pets x ON x.id = p.pet_id WHERE x.intake_request_id = $1",
        [id],
      ),
    ).toBe(0);
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE type = 'intake_received' AND recipient_user_id = $1",
        [U1_ACTOR.userId],
      ),
    ).toBe(1);
    // Never reachable through the public gate (Published and Available).
    expect(
      await count(
        "SELECT count(*) n FROM pets WHERE intake_request_id = $1 AND listing_status = 'Published' AND availability = 'Available'",
        [id],
      ),
    ).toBe(0);
  });

  it("the new pet is not in Discover or at its public URL", async () => {
    const id = await arrangeIntake(db.admin, { name: "Bông" });
    const r = await confirmReceived(intake, STAFF_A_ACTOR, id);
    if (r.kind !== "ok") throw new Error("receipt failed");
    const reader = new PgPublicPetReader(db.pool);
    const search = await searchPublicPets(reader, {});
    expect(
      search.kind === "ok" && search.items.map((i) => i.name),
    ).not.toContain("Bông");
    expect(await getPublicPet(reader, r.petId)).toEqual({ kind: "not_found" });
  });

  it("repeated and concurrent confirmations return the saved receipt and one pet (repeated rounds)", async () => {
    for (let i = 0; i < rounds(12); i++) {
      await resetData(db.admin);
      const id = await arrangeIntake(db.admin);
      const results = await Promise.all([
        confirmReceived(intake, STAFF_A_ACTOR, id),
        confirmReceived(intake, STAFF_B_ACTOR, id),
      ]);
      expect(results.every((r) => r.kind === "ok")).toBe(true);
      expect(
        results.filter((r) => r.kind === "ok" && !r.repeated),
      ).toHaveLength(1);
      expect(await petsOf(id)).toBe(1);
      const ids = results.map((r) => (r.kind === "ok" ? r.petId : ""));
      expect(ids[0]).toBe(ids[1]);
      expect(
        await count(
          "SELECT count(*) n FROM notifications WHERE type = 'intake_received'",
        ),
      ).toBe(1);
    }
  });

  it("is refused for Withdrawn, Declined, Closed, Submitted; for another shelter; for a User", async () => {
    for (const status of ["Withdrawn", "Declined", "Closed", "Submitted"]) {
      const id = await arrangeIntake(db.admin, { status });
      expect(await confirmReceived(intake, STAFF_A_ACTOR, id)).toMatchObject({
        kind: "conflict",
        reason: "not_receivable",
      });
      expect(await petsOf(id)).toBe(0);
    }
    const id = await arrangeIntake(db.admin);
    expect(await confirmReceived(intake, STAFF_C_ACTOR, id)).toEqual({
      kind: "not_found",
    });
    expect(await confirmReceived(intake, U1_ACTOR, id)).toEqual({
      kind: "not_found",
    });
    expect(await confirmReceived(intake, null, id)).toEqual({
      kind: "unauthenticated",
    });
    expect(await petsOf(id)).toBe(0);
  });

  it("case 14: a failure creating the pet rolls back the receipt and the appointment", async () => {
    const id = await arrangeIntake(db.admin);
    const appt = await arrangeAppointment(db.admin, {
      intakeRequestId: id,
      type: "Intake Handover",
      status: "Confirmed",
    });
    const failing: IntakeDeps = {
      ...intake,
      pets: {
        createFromIntake: async () => {
          throw new Error("injected");
        },
      },
    };
    await expect(confirmReceived(failing, STAFF_A_ACTOR, id)).rejects.toThrow(
      "injected",
    );
    expect(
      (await q("SELECT status FROM intake_requests WHERE id = $1", [id]))[0]
        .status,
    ).toBe("Accepted for Handover");
    expect(await appointmentStatus(db.admin, appt)).toBe("Confirmed");
    expect(await count("SELECT count(*) n FROM notifications")).toBe(0);
  });

  describe("all-or-nothing receipt (PAW-103)", () => {
    const untouched = async (id: string, appt: string, status: string) => {
      const [row] = await q(
        "SELECT status, received_by, received_at FROM intake_requests WHERE id = $1",
        [id],
      );
      expect(row).toMatchObject({
        status: "Accepted for Handover",
        received_by: null,
        received_at: null,
      });
      expect(await appointmentStatus(db.admin, appt)).toBe(status);
      expect(
        await count(
          "SELECT count(*) n FROM intake_events WHERE intake_request_id = $1 AND event_type = 'received'",
          [id],
        ),
      ).toBe(0);
      expect(await petsOf(id)).toBe(0);
      expect(await count("SELECT count(*) n FROM notifications")).toBe(0);
      expect(
        await count(
          "SELECT count(*) n FROM appointment_events WHERE appointment_id = $1",
          [appt],
        ),
      ).toBe(0);
    };

    it("a Confirmed Intake Handover of another shelter refuses the receipt and leaves everything unchanged", async () => {
      const id = await arrangeIntake(db.admin);
      const appt = await arrangeAppointment(db.admin, {
        intakeRequestId: id,
        type: "Intake Handover",
        status: "Confirmed",
        shelterId: S2,
      });
      expect(await confirmReceived(intake, STAFF_A_ACTOR, id)).toEqual({
        kind: "not_found",
      });
      await untouched(id, appt, "Confirmed");
    });

    it("a failed update of a linked appointment ends the receipt instead of being skipped", async () => {
      const id = await arrangeIntake(db.admin);
      const appt = await arrangeAppointment(db.admin, {
        intakeRequestId: id,
        type: "Intake Handover",
        status: "Confirmed",
      });
      const failing: AppointmentDeps = {
        ...appts,
        repo: Object.create(appts.repo, {
          updateStatus: { value: async () => false },
        }),
      };
      const stale: IntakeDeps = {
        ...intake,
        appointments: createLifecycle(failing),
      };
      expect(await confirmReceived(stale, STAFF_A_ACTOR, id)).toMatchObject({
        kind: "conflict",
      });
      await untouched(id, appt, "Confirmed");
    });

    it("a failing notification rolls back the receipt, the appointment and the pet", async () => {
      const id = await arrangeIntake(db.admin);
      const appt = await arrangeAppointment(db.admin, {
        intakeRequestId: id,
        type: "Intake Handover",
        status: "Confirmed",
      });
      const failing: IntakeDeps = {
        ...intake,
        notifications: {
          publish: async () => {
            throw new Error("injected");
          },
        },
      };
      await expect(confirmReceived(failing, STAFF_A_ACTOR, id)).rejects.toThrow(
        "injected",
      );
      await untouched(id, appt, "Confirmed");
    });

    describe("canonical id (UUID letters in either case)", () => {
      const ID = "abcdef01-2345-4678-89ab-cdefabcdef01";

      it.each([
        ["lowercase", ID],
        ["uppercase", ID.toUpperCase()],
      ])(
        "receipt with a linked Confirmed appointment works with a %s id",
        async (_name, given) => {
          const id = await arrangeIntake(db.admin, { id: ID });
          const appt = await arrangeAppointment(db.admin, {
            intakeRequestId: id,
            type: "Intake Handover",
            status: "Confirmed",
          });
          const r = await confirmReceived(intake, STAFF_A_ACTOR, given);
          expect(r).toMatchObject({ kind: "ok", repeated: false });
          expect(await appointmentStatus(db.admin, appt)).toBe("Completed");
          expect(await petsOf(id)).toBe(1);
          const [n] = await q(
            "SELECT target_id, dedupe_key FROM notifications WHERE type = 'intake_received'",
          );
          expect(n).toEqual({
            target_id: id,
            dedupe_key: `intake:${id}:received`,
          });
          // The other spelling finds the same receipt, with no second pet.
          const again = await confirmReceived(
            intake,
            STAFF_A_ACTOR,
            given === ID ? ID.toUpperCase() : ID,
          );
          expect(again).toMatchObject({ kind: "ok", repeated: true });
          expect(await petsOf(id)).toBe(1);
        },
      );

      it("an uppercase id still refuses a Confirmed Intake Handover of another shelter and changes nothing", async () => {
        const id = await arrangeIntake(db.admin, { id: ID });
        const appt = await arrangeAppointment(db.admin, {
          intakeRequestId: id,
          type: "Intake Handover",
          status: "Confirmed",
          shelterId: S2,
        });
        expect(
          await confirmReceived(intake, STAFF_A_ACTOR, ID.toUpperCase()),
        ).toEqual({ kind: "not_found" });
        await untouched(id, appt, "Confirmed");
      });

      it("withdrawing with an uppercase id cancels the linked appointment and keys the notice by the stored id", async () => {
        const id = await arrangeIntake(db.admin, { id: ID });
        const appt = await arrangeAppointment(db.admin, {
          intakeRequestId: id,
          type: "Intake Handover",
          status: "Confirmed",
        });
        expect(
          await withdrawIntake(intake, U1_ACTOR, ID.toUpperCase(), "Đổi ý"),
        ).toEqual({ kind: "ok", repeated: false });
        expect(await appointmentStatus(db.admin, appt)).toBe("Cancelled");
        expect(
          await count(
            "SELECT count(*) n FROM notifications WHERE dedupe_key = $1",
            [`intake:${id}:withdrawn`],
          ),
        ).toBe(1);
      });
    });

    it("receipt without any appointment stays valid", async () => {
      const id = await arrangeIntake(db.admin);
      expect(await confirmReceived(intake, STAFF_A_ACTOR, id)).toMatchObject({
        kind: "ok",
        repeated: false,
      });
      expect(await petsOf(id)).toBe(1);
    });

    it("a refused receipt can be retried once the data is corrected, with one pet", async () => {
      const id = await arrangeIntake(db.admin);
      const appt = await arrangeAppointment(db.admin, {
        intakeRequestId: id,
        type: "Intake Handover",
        status: "Confirmed",
        shelterId: S2,
      });
      expect(await confirmReceived(intake, STAFF_A_ACTOR, id)).toEqual({
        kind: "not_found",
      });
      await db.admin.query(
        "UPDATE appointments SET shelter_id = $2 WHERE id = $1",
        [appt, "11111111-1111-4111-8111-111111111111"],
      );
      expect(await confirmReceived(intake, STAFF_A_ACTOR, id)).toMatchObject({
        kind: "ok",
        repeated: false,
      });
      expect(await petsOf(id)).toBe(1);
      expect(await appointmentStatus(db.admin, appt)).toBe("Completed");
    });

    it("repeated and concurrent confirmation over a refusing appointment never leaves a half receipt (repeated rounds)", async () => {
      for (let i = 0; i < rounds(10); i++) {
        await resetData(db.admin);
        const id = await arrangeIntake(db.admin);
        const appt = await arrangeAppointment(db.admin, {
          intakeRequestId: id,
          type: "Intake Handover",
          status: "Confirmed",
          shelterId: S2,
        });
        const results = await Promise.all([
          confirmReceived(intake, STAFF_A_ACTOR, id),
          confirmReceived(intake, STAFF_B_ACTOR, id),
        ]);
        expect(results.every((r) => r.kind === "not_found")).toBe(true);
        await untouched(id, appt, "Confirmed");
      }
    });
  });

  it("the database refuses a second pet for the same intake", async () => {
    const id = await arrangeIntake(db.admin);
    await confirmReceived(intake, STAFF_A_ACTOR, id);
    await expect(
      db.admin.query(
        "INSERT INTO pets (id, shelter_id, name, species, listing_status, availability, intake_request_id) VALUES (gen_random_uuid(), $1, 'x', 'Cat', 'Draft', 'Not Ready', $2)",
        ["11111111-1111-4111-8111-111111111111", id],
      ),
    ).rejects.toMatchObject({ code: "23505" });
  });
});

describe("withdrawal (UC25, case 13)", () => {
  it("before receipt: Withdrawn, appointments Cancelled, no pet, shelter notified", async () => {
    const id = await arrangeIntake(db.admin);
    const c = await arrangeAppointment(db.admin, {
      intakeRequestId: id,
      type: "Intake Handover",
      status: "Confirmed",
    });
    const r = await withdrawIntake(intake, U1_ACTOR, id, "Đổi ý");
    expect(r).toEqual({ kind: "ok", repeated: false });
    expect(
      (
        await q(
          "SELECT status, status_reason FROM intake_requests WHERE id = $1",
          [id],
        )
      )[0],
    ).toEqual({ status: "Withdrawn", status_reason: "Đổi ý" });
    expect(await appointmentStatus(db.admin, c)).toBe("Cancelled");
    expect(await petsOf(id)).toBe(0);
    expect(
      await count(
        "SELECT count(*) n FROM notifications WHERE type = 'intake_withdrawn' AND recipient_shelter_id IS NOT NULL",
      ),
    ).toBe(1);
    expect(await withdrawIntake(intake, U1_ACTOR, id)).toEqual({
      kind: "ok",
      repeated: true,
    });
  });

  it("after receipt it is refused; only the owner can withdraw", async () => {
    const id = await arrangeIntake(db.admin);
    await confirmReceived(intake, STAFF_A_ACTOR, id);
    expect(await withdrawIntake(intake, U1_ACTOR, id)).toMatchObject({
      kind: "conflict",
      reason: "not_withdrawable",
    });
    const other = await arrangeIntake(db.admin);
    expect(await withdrawIntake(intake, U2_ACTOR, other)).toEqual({
      kind: "not_found",
    });
    expect(await withdrawIntake(intake, STAFF_A_ACTOR, other)).toEqual({
      kind: "not_found",
    });
  });

  it("withdraw and receive racing: one wins, never both, never a pet after withdrawal (repeated rounds)", async () => {
    for (let i = 0; i < rounds(15); i++) {
      await resetData(db.admin);
      const id = await arrangeIntake(db.admin);
      const [w, r] = await Promise.all([
        withdrawIntake(intake, U1_ACTOR, id),
        confirmReceived(intake, STAFF_A_ACTOR, id),
      ]);
      const status = (
        await q("SELECT status FROM intake_requests WHERE id = $1", [id])
      )[0].status;
      expect(["Withdrawn", "Received"]).toContain(status);
      expect(await petsOf(id)).toBe(status === "Received" ? 1 : 0);
      expect([w.kind, r.kind].filter((k) => k === "ok")).toHaveLength(1);
    }
  });
});

describe("intake appointments and notifications", () => {
  it("propose by Staff, confirm by the owner; the shelter workspace is notified, no other shelter", async () => {
    const id = await arrangeIntake(db.admin);
    const slot = {
      kind: "intake",
      requestId: id,
      type: "Intake Handover",
      date: "2030-02-01",
      time: "10:00",
      location: "bỏ qua",
    };
    const p = await proposeAppointment(appts, STAFF_A_ACTOR, slot);
    if (p.kind !== "ok") throw new Error("propose failed");
    expect(
      await confirmAppointment(appts, STAFF_C_ACTOR, p.appointmentId),
    ).toEqual({ kind: "not_found" });
    expect(
      (await confirmAppointment(appts, U1_ACTOR, p.appointmentId)).kind,
    ).toBe("ok");
    const n = await q(
      "SELECT recipient_user_id, recipient_shelter_id, type, target_type, target_id FROM notifications ORDER BY created_at",
    );
    expect(n).toHaveLength(2);
    expect(n[1]).toMatchObject({
      type: "appointment_confirmed",
      recipient_shelter_id: "11111111-1111-4111-8111-111111111111",
      target_type: "intake_request",
      target_id: id,
    });
    expect(
      n.every(
        (x) =>
          x.recipient_shelter_id !== "22222222-2222-4222-8222-222222222222",
      ),
    ).toBe(true);
  });

  it("a stranger cannot propose for someone else's intake", async () => {
    const id = await arrangeIntake(db.admin);
    const slot = {
      kind: "intake",
      requestId: id,
      type: "Intake Handover",
      date: "2030-02-01",
      time: "10:00",
      location: "",
    };
    expect(await proposeAppointment(appts, U2_ACTOR, slot)).toEqual({
      kind: "not_found",
    });
    expect(await proposeAppointment(appts, STAFF_C_ACTOR, slot)).toEqual({
      kind: "not_found",
    });
  });
});
