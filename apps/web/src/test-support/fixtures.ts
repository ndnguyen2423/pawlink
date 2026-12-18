import type pg from "pg";
import type { Actor } from "../modules/identity/application/contracts";

// Acceptance data set from the specification: shelters S1 and S2, two Staff in
// S1, one Staff in S2, users U1 and U2, pet P in S1 (Published and Available).
export const S1 = "11111111-1111-4111-8111-111111111111";
export const S2 = "22222222-2222-4222-8222-222222222222";
export const U1 = "a0000000-0000-4000-8000-000000000001";
export const U2 = "a0000000-0000-4000-8000-000000000002";
export const U3 = "a0000000-0000-4000-8000-000000000003";
export const STAFF_A = "b0000000-0000-4000-8000-000000000001";
export const STAFF_B = "b0000000-0000-4000-8000-000000000002";
export const STAFF_C = "b0000000-0000-4000-8000-000000000003";
export const POLICY_S1_V1 = "31111111-1111-4111-8111-111111111111";
export const POLICY_S2_V1 = "32222222-2222-4222-8222-222222222222";
export const PET_P = "c1000000-0000-4000-8000-000000000001";
export const PET_Q = "c1000000-0000-4000-8000-000000000002";
export const PET_S2 = "c1000000-0000-4000-8000-000000000003";

export const userActor = (userId: string): Actor => ({
  userId,
  role: "User",
  displayName: userId,
  shelterIds: [],
});

export const staffActor = (userId: string, shelterIds: string[]): Actor => ({
  userId,
  role: "Staff",
  displayName: userId,
  shelterIds,
});

export const U1_ACTOR = userActor(U1);
export const U2_ACTOR = userActor(U2);
export const U3_ACTOR = userActor(U3);
export const STAFF_A_ACTOR = staffActor(STAFF_A, [S1]);
export const STAFF_B_ACTOR = staffActor(STAFF_B, [S1]);
export const STAFF_C_ACTOR = staffActor(STAFF_C, [S2]);

/** Inserts the acceptance data set into a fresh test schema. */
export async function seedAcceptanceData(admin: pg.Client): Promise<void> {
  await admin.query(
    "INSERT INTO shelters (id, name) VALUES ($1,'Trạm S1'),($2,'Trạm S2')",
    [S1, S2],
  );
  const users: [string, string, "User" | "Staff"][] = [
    [U1, "u1@example.test", "User"],
    [U2, "u2@example.test", "User"],
    [U3, "u3@example.test", "User"],
    [STAFF_A, "staff-a@example.test", "Staff"],
    [STAFF_B, "staff-b@example.test", "Staff"],
    [STAFF_C, "staff-c@example.test", "Staff"],
  ];
  for (const [id, email, role] of users) {
    await admin.query(
      "INSERT INTO users (id, email, display_name, password_hash, role) VALUES ($1,$2,$2,'hash',$3)",
      [id, email, role],
    );
  }
  await admin.query(
    "INSERT INTO staff_memberships (user_id, shelter_id) VALUES ($1,$2),($3,$2),($4,$5)",
    [STAFF_A, S1, STAFF_B, STAFF_C, S2],
  );
  await admin.query(
    `INSERT INTO shelter_policy_versions (id, shelter_id, version, content) VALUES
       ($1,$2,1,'Chính sách S1 phiên bản 1'), ($3,$4,1,'Chính sách S2 phiên bản 1')`,
    [POLICY_S1_V1, S1, POLICY_S2_V1, S2],
  );
  const pets: [string, string, string][] = [
    [PET_P, S1, "Mochi"],
    [PET_Q, S1, "Mango"],
    [PET_S2, S2, "Luna"],
  ];
  for (const [id, shelter, name] of pets) {
    await admin.query(
      `INSERT INTO pets (id, shelter_id, name, species, listing_status, availability, published_at)
       VALUES ($1,$2,$3,'Dog','Published','Available', now())`,
      [id, shelter, name],
    );
  }
}

export const VALID_FORM = {
  contactName: "Lan Nguyễn",
  contactPhone: "0912345678",
  contactAddress: "12 Đường Hoa, Quận 7",
  housingType: "Apartment",
  housingNotes: "",
  experience: "Đã nuôi một chú chó 5 năm.",
  carePlan: "Ở nhà cả ngày, có sân chơi.",
  acknowledged: "yes",
} as const;

/** Inserts an application directly in a given status, for arranging scenarios. */
export async function arrangeApplication(
  admin: pg.Client,
  input: {
    userId: string;
    petId: string;
    shelterId?: string;
    status: string;
    policyVersionId?: string;
  },
): Promise<string> {
  const r = await admin.query(
    `INSERT INTO adoption_applications
       (user_id, pet_id, shelter_id, status, contact_name, contact_phone, contact_address,
        housing_type, experience, care_plan, policy_version_id, policy_snapshot, acknowledged_at)
     VALUES ($1,$2,$3,$4,'Tên','0912345678','Địa chỉ 123','House','kn','cs',$5,'snapshot', now())
     RETURNING id`,
    [
      input.userId,
      input.petId,
      input.shelterId ?? S1,
      input.status,
      input.policyVersionId ?? POLICY_S1_V1,
    ],
  );
  return r.rows[0].id as string;
}

export async function statusOf(
  admin: pg.Client,
  applicationId: string,
): Promise<string> {
  const r = await admin.query(
    "SELECT status FROM adoption_applications WHERE id = $1",
    [applicationId],
  );
  return r.rows[0].status as string;
}

export async function petAvailability(
  admin: pg.Client,
  petId: string,
): Promise<string> {
  const r = await admin.query("SELECT availability FROM pets WHERE id = $1", [
    petId,
  ]);
  return r.rows[0].availability as string;
}

export async function resetData(admin: pg.Client): Promise<void> {
  await admin.query(
    `TRUNCATE appointment_events, appointments, notifications, adoption_conclusions,
              adoption_visit_outcomes, adoption_information_requests, adoption_events,
              adoption_applications RESTART IDENTITY`,
  );
  // Pets created from an intake receipt belong to the intake; remove them first (FK).
  await admin.query("DELETE FROM pets WHERE intake_request_id IS NOT NULL");
  await admin.query("DELETE FROM intake_events");
  await admin.query("DELETE FROM intake_information_requests");
  await admin.query("DELETE FROM intake_requests");
  await admin.query("DELETE FROM shelter_policy_versions WHERE version > 1");
  await admin.query(
    "UPDATE pets SET availability = 'Available', listing_status = 'Published'",
  );
}

export const INTAKE_1 = "e1000000-0000-4000-8000-000000000001";
export const INTAKE_2 = "e1000000-0000-4000-8000-000000000002";

/** Inserts an intake request (simulated data) for arranging scenarios. */
export async function arrangeIntake(
  admin: pg.Client,
  input: {
    id?: string;
    userId?: string;
    shelterId?: string;
    status?: string;
    name?: string;
  } = {},
): Promise<string> {
  const r = await admin.query(
    `INSERT INTO intake_requests (id, user_id, shelter_id, kind, status, animal_name, species, description, simulated)
     VALUES (COALESCE($1::uuid, gen_random_uuid()), $2, $3, 'Owner Surrender', $4, $5, 'Cat', 'Mô tả giả lập', true)
     RETURNING id`,
    [
      input.id ?? null,
      input.userId ?? U1,
      input.shelterId ?? S1,
      input.status ?? "Accepted for Handover",
      input.name ?? "Bông",
    ],
  );
  return r.rows[0].id as string;
}

/** Inserts an appointment directly in a given status, for arranging scenarios. */
export async function arrangeAppointment(
  admin: pg.Client,
  input: {
    adoptionApplicationId?: string;
    intakeRequestId?: string;
    ownerUserId?: string;
    shelterId?: string;
    type: "Adoption Visit" | "Adoption Handover" | "Intake Handover";
    status: string;
    proposedByRole?: "User" | "Staff";
    startsAt?: Date;
  },
): Promise<string> {
  const role = input.proposedByRole ?? "Staff";
  const r = await admin.query(
    `INSERT INTO appointments
       (adoption_application_id, intake_request_id, owner_user_id, shelter_id, type, status,
        proposed_by_user_id, proposed_by_role, starts_at, location)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'Trạm S1')
     RETURNING id`,
    [
      input.adoptionApplicationId ?? null,
      input.intakeRequestId ?? null,
      input.ownerUserId ?? U1,
      input.shelterId ?? S1,
      input.type,
      input.status,
      role === "Staff" ? STAFF_A : U1,
      role,
      input.startsAt ?? new Date("2030-02-01T03:00:00Z"),
    ],
  );
  return r.rows[0].id as string;
}

export async function appointmentStatus(
  admin: pg.Client,
  id: string,
): Promise<string> {
  const r = await admin.query("SELECT status FROM appointments WHERE id = $1", [
    id,
  ]);
  return r.rows[0].status as string;
}

/** Rounds for a repeated concurrency test; SOAK_ROUNDS raises it for the PA4 soak run. */
export const rounds = (normal: number): number =>
  Math.max(normal, Number(process.env.SOAK_ROUNDS) || 0);

/**
 * The intent and expected status a form would send for an appointment as it is
 * stored now: Confirmed means reschedule, anything else counter. For tests that
 * exercise the rest of the flow rather than a stale screen.
 */
export async function currentIntent(
  admin: pg.Client,
  appointmentId: string,
): Promise<["counter" | "reschedule", string]> {
  const r = await admin.query("SELECT status FROM appointments WHERE id = $1", [
    appointmentId,
  ]);
  const status = r.rows[0].status as string;
  return [status === "Confirmed" ? "reschedule" : "counter", status];
}
