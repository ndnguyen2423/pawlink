// Repeatable access probe against a RUNNING server (NFR-01, cases 03 and 15).
// It plants sessions for the seeded local accounts directly in the database,
// so it needs no password and no Server Action, then checks what each actor
// gets over HTTP. Usage: pnpm --filter web probe:access (server on PROBE_BASE_URL,
// default http://localhost:3100; run `pnpm db:seed` first).
import { createHash, randomBytes } from "node:crypto";
import pg from "pg";

const BASE = process.env.PROBE_BASE_URL ?? "http://localhost:3100";
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const db = new pg.Client({ connectionString: url });
await db.connect();

const MOCHI = "00000000-0000-4000-8000-000000000007";
const S1 = "11111111-1111-4111-8111-111111111111";
const POLICY = "31111111-1111-4111-8111-111111111111";
const MISSING = "d0000000-0000-4000-8000-0000000000ff";
const INTAKE = "e1000000-0000-4000-8000-000000000001";
const created = { sessions: [], applications: [], appointments: [] };
const failures = [];
const rows = [];

async function sessionFor(email) {
  const user = (
    await db.query("SELECT id FROM users WHERE email = $1", [email])
  ).rows[0];
  if (!user)
    throw new Error(`Seeded account ${email} not found. Run pnpm db:seed.`);
  const token = randomBytes(32).toString("base64url");
  const hash = createHash("sha256").update(token).digest("hex");
  await db.query(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '1 hour')",
    [hash, user.id],
  );
  created.sessions.push(hash);
  return { id: user.id, cookie: `pl_session=${token}` };
}

async function get(path, who) {
  const res = await fetch(`${BASE}${path}`, {
    redirect: "manual",
    headers: who ? { cookie: who.cookie } : {},
  });
  return {
    status: res.status,
    location: res.headers.get("location"),
    body: await res.text(),
  };
}

function check(label, actual, expected) {
  const ok = actual === expected;
  rows.push({ check: label, expected, actual, result: ok ? "pass" : "FAIL" });
  if (!ok) failures.push(label);
}

try {
  const u1 = await sessionFor("u1@example.test");
  const u2 = await sessionFor("u2@example.test");
  const staffA = await sessionFor("staff-a@example.test");
  const staffC = await sessionFor("staff-c@example.test");

  const app = (
    await db.query(
      `INSERT INTO adoption_applications
         (user_id, pet_id, shelter_id, status, contact_name, contact_phone, contact_address,
          housing_type, experience, care_plan, policy_version_id, policy_snapshot, acknowledged_at)
       VALUES ($1, $2, $3, 'Under Review', 'TênBímậtProbe', '0900000099', 'Địa chỉ probe', 'House',
               'kn', 'cs', $4, 'snapshot', now()) RETURNING id`,
      [u1.id, MOCHI, S1, POLICY],
    )
  ).rows[0].id;
  created.applications.push(app);

  const mine = `/me/requests/${app}`;
  const staffPage = `/staff/applications/${app}`;

  check("U1 opens own request", (await get(mine, u1)).status, 200);
  check(
    "U1 own request shows their data",
    (await get(mine, u1)).body.includes("TênBímậtProbe") ? "shown" : "missing",
    "shown",
  );
  check("U2 opens U1's request", (await get(mine, u2)).status, 404);
  check(
    "Staff of S1 opens a user's private page",
    (await get(mine, staffA)).status,
    404,
  );
  check(
    "Guest opens a private request (redirect)",
    (await get(mine)).status,
    307,
  );
  check(
    "Guest redirect goes to sign-in",
    ((await get(mine)).location ?? "").startsWith("/sign-in")
      ? "sign-in"
      : "other",
    "sign-in",
  );

  check(
    "Staff of S1 opens the staff page",
    (await get(staffPage, staffA)).status,
    200,
  );
  check(
    "Staff of S2 opens an S1 application",
    (await get(staffPage, staffC)).status,
    404,
  );
  check(
    "User opens a staff page (redirect)",
    (await get(staffPage, u1)).status,
    307,
  );
  check(
    "Guest opens a staff page (redirect)",
    (await get(staffPage)).status,
    307,
  );

  // Two open questions after a waitlist round: the page and the form use the newest (PAW-101).
  await db.query(
    "UPDATE adoption_applications SET status = 'Needs Information' WHERE id = $1",
    [app],
  );
  const staffUser = (
    await db.query("SELECT id FROM users WHERE email = 'staff-a@example.test'")
  ).rows[0].id;
  const oldQuestion = (
    await db.query(
      `INSERT INTO adoption_information_requests (application_id, question, asked_by, asked_at)
       VALUES ($1, 'ProbeCâuCũ', $2, now() - interval '2 hours') RETURNING id`,
      [app, staffUser],
    )
  ).rows[0].id;
  const newQuestion = (
    await db.query(
      `INSERT INTO adoption_information_requests (application_id, question, asked_by, asked_at)
       VALUES ($1, 'ProbeCâuMới', $2, now() - interval '1 hour') RETURNING id`,
      [app, staffUser],
    )
  ).rows[0].id;
  const replyPage = (await get(mine, u1)).body;
  const hiddenQuestionIds = [
    ...replyPage.matchAll(/<input[^>]*name="questionId"[^>]*value="([^"]+)"/g),
  ].map((m) => m[1]);
  check(
    "Answer form names the newest open question",
    hiddenQuestionIds.length === 1 &&
      hiddenQuestionIds[0] === newQuestion &&
      !hiddenQuestionIds.includes(oldQuestion)
      ? "newest"
      : "other",
    "newest",
  );
  check(
    "The older open question is marked no longer current",
    replyPage.includes("ProbeCâuCũ") &&
      replyPage.includes("không còn là câu hỏi hiện tại")
      ? "marked"
      : "unmarked",
    "marked",
  );
  check(
    "Staff page marks the older open question",
    (await get(staffPage, staffA)).body.includes(
      "không còn là câu hỏi hiện tại",
    )
      ? "marked"
      : "unmarked",
    "marked",
  );
  // The newer question is answered: the older one stays in both histories, marked (PAW-101).
  await db.query(
    "UPDATE adoption_information_requests SET answer = 'ProbeTrảLời', answered_at = now() WHERE id = $1",
    [newQuestion],
  );
  await db.query(
    "UPDATE adoption_applications SET status = 'Under Review' WHERE id = $1",
    [app],
  );
  check(
    "Owner history keeps the older question marked after the newer one is answered",
    (await get(mine, u1)).body.includes("ProbeCâuCũ") &&
      (await get(mine, u1)).body.includes("không còn là câu hỏi hiện tại")
      ? "kept"
      : "lost",
    "kept",
  );
  check(
    "Staff page keeps the label after the newer question is answered",
    (await get(staffPage, staffA)).body.includes(
      "không còn là câu hỏi hiện tại",
    )
      ? "marked"
      : "unmarked",
    "marked",
  );
  await db.query(
    "DELETE FROM adoption_information_requests WHERE application_id = $1",
    [app],
  );

  const strip = (html, id) =>
    html.replaceAll(id, "<ID>").replace(/<script[\s\S]*?<\/script>/g, "");
  const foreign = strip((await get(mine, u2)).body, app);
  const missing = strip(
    (await get(`/me/requests/${MISSING}`, u2)).body,
    MISSING,
  );
  check(
    "Foreign and missing request look identical to U2",
    foreign === missing ? "identical" : "different",
    "identical",
  );
  const staffForeign = strip((await get(staffPage, staffC)).body, app);
  const staffMissing = strip(
    (await get(`/staff/applications/${MISSING}`, staffC)).body,
    MISSING,
  );
  check(
    "Foreign and missing application look identical to S2 Staff",
    staffForeign === staffMissing ? "identical" : "different",
    "identical",
  );

  const poolC = await get("/staff/applications", staffC);
  check("S2 Staff pool is reachable", poolC.status, 200);
  check(
    "S2 Staff pool does not contain S1 data",
    poolC.body.includes("TênBímậtProbe") ? "leaked" : "clean",
    "clean",
  );
  const poolA = await get("/staff/applications", staffA);
  check(
    "S1 Staff pool lists the application",
    poolA.body.includes("TênBímậtProbe") ? "listed" : "missing",
    "listed",
  );

  const ON_HOLD = "00000000-0000-4000-8000-000000000015";
  check(
    "Apply form for an eligible pet opens for a User",
    (await get(`/applications/new?petId=${MOCHI}`, u2)).status,
    200,
  );
  check(
    "Apply form for an On Hold pet is the neutral 404",
    (await get(`/applications/new?petId=${ON_HOLD}`, u2)).status,
    404,
  );
  check(
    "Guest opening the Apply form is sent to sign-in",
    (await get(`/applications/new?petId=${MOCHI}`)).status,
    307,
  );
  check(
    "Notifications need a session (redirect)",
    (await get("/notifications")).status,
    307,
  );
  check(
    "U2 notification page has no U1 data",
    (await get("/notifications", u2)).body.includes("TênBímậtProbe")
      ? "leaked"
      : "clean",
    "clean",
  );

  // Appointments (PAW-52): visible to the owner and the shelter only.
  await db.query(
    "UPDATE adoption_applications SET status = 'Approved for Visit' WHERE id = $1",
    [app],
  );
  const appt = (
    await db.query(
      `INSERT INTO appointments
         (adoption_application_id, owner_user_id, shelter_id, type, status,
          proposed_by_user_id, proposed_by_role, starts_at, location)
       VALUES ($1, $2, $3, 'Adoption Visit', 'Pending Confirmation', $2, 'User',
               now() + interval '30 days', 'ĐịaĐiểmProbe') RETURNING id`,
      [app, u1.id, S1],
    )
  ).rows[0].id;
  created.appointments.push(appt);
  check(
    "U1 sees the appointment on their request",
    (await get(mine, u1)).body.includes("ĐịaĐiểmProbe") ? "shown" : "missing",
    "shown",
  );
  check(
    "Staff of S1 sees the appointment on the application",
    (await get(staffPage, staffA)).body.includes("ĐịaĐiểmProbe")
      ? "shown"
      : "missing",
    "shown",
  );
  check(
    "U2 and S2 Staff get no appointment data",
    (await get(mine, u2)).body.includes("ĐịaĐiểmProbe") ||
      (await get(staffPage, staffC)).body.includes("ĐịaĐiểmProbe")
      ? "leaked"
      : "clean",
    "clean",
  );

  // The different-time form names the intent and the status it showed (PAW-102).
  const formFields = (html) => ({
    intent: [...html.matchAll(/name="intent"[^>]*value="([^"]+)"/g)].map(
      (m) => m[1],
    ),
    status: [
      ...html.matchAll(/name="expectedStatus"[^>]*value="([^"]+)"/g),
    ].map((m) => m[1]),
  });
  const pendingForm = formFields((await get(staffPage, staffA)).body);
  check(
    "Counter form names its intent and the status it showed",
    `${pendingForm.intent}|${pendingForm.status}`,
    "counter|Pending Confirmation",
  );
  await db.query("UPDATE appointments SET status = 'Confirmed' WHERE id = $1", [
    appt,
  ]);
  const confirmedPage = (await get(staffPage, staffA)).body;
  const confirmedForm = formFields(confirmedPage);
  check(
    "Reschedule form names its intent and the status it showed",
    `${confirmedForm.intent}|${confirmedForm.status}`,
    "reschedule|Confirmed",
  );
  check(
    "Reschedule form warns that the confirmed time is cancelled at once",
    confirmedPage.includes("sẽ bị hủy ngay") ? "warned" : "silent",
    "warned",
  );
  await db.query(
    "UPDATE appointments SET status = 'Pending Confirmation' WHERE id = $1",
    [appt],
  );

  // Intake requests (seeded, simulated): owner and shelter only.
  const myIntake = `/me/intake/${INTAKE}`;
  const staffIntake = `/staff/intake/${INTAKE}`;
  check("U1 opens own intake request", (await get(myIntake, u1)).status, 200);
  check(
    "Intake request is labelled simulated",
    (await get(myIntake, u1)).body.includes("Dữ liệu mô phỏng")
      ? "labelled"
      : "missing",
    "labelled",
  );
  check("U2 opens U1's intake request", (await get(myIntake, u2)).status, 404);
  check(
    "Staff of S1 opens the staff intake page",
    (await get(staffIntake, staffA)).status,
    200,
  );
  check(
    "Staff of S2 opens an S1 intake request",
    (await get(staffIntake, staffC)).status,
    404,
  );
  check(
    "Staff of S1 opens the User intake page",
    (await get(myIntake, staffA)).status,
    404,
  );
  check(
    "Guest opens an intake request (redirect)",
    (await get(myIntake)).status,
    307,
  );
  const intakeForeign = strip((await get(myIntake, u2)).body, INTAKE);
  const intakeMissing = strip(
    (await get(`/me/intake/${MISSING}`, u2)).body,
    MISSING,
  );
  check(
    "Foreign and missing intake request look identical to U2",
    intakeForeign === intakeMissing ? "identical" : "different",
    "identical",
  );
  check(
    "S2 Staff intake list has no S1 request",
    (await get("/staff/intake", staffC)).body.includes("Bông")
      ? "leaked"
      : "clean",
    "clean",
  );

  // Submission and review pages (PAW-59): the form is for Users; a submitted
  // (non-simulated) request is visible to its owner and its shelter only.
  check(
    "U1 opens the intake form",
    (await get("/me/intake/new", u1)).status,
    200,
  );
  check(
    "Guest opens the intake form (redirect)",
    (await get("/me/intake/new")).status,
    307,
  );
  check(
    "Staff opens the intake form (redirect)",
    (await get("/me/intake/new", staffA)).status,
    307,
  );
  const SUBMITTED = "e1000000-0000-4000-8000-0000000000a1";
  await db.query(
    `INSERT INTO intake_requests (id, user_id, shelter_id, kind, status, animal_name, species, description, carer_name, surrender_reason, simulated)
     VALUES ($1, $2, $3, 'Owner Surrender', 'Submitted', 'ProbeMướp', 'Cat', 'Mô tả probe', 'Người chăm', 'Lý do probe', false)
     ON CONFLICT (id) DO NOTHING`,
    [SUBMITTED, u1.id, S1],
  );
  const submittedPath = `/me/intake/${SUBMITTED}`;
  const submittedStaff = `/staff/intake/${SUBMITTED}`;
  check(
    "U1 opens own submitted request",
    (await get(submittedPath, u1)).status,
    200,
  );
  check(
    "A submitted request is not labelled simulated",
    (await get(submittedPath, u1)).body.includes("Dữ liệu mô phỏng")
      ? "labelled"
      : "plain",
    "plain",
  );
  check(
    "U2 opens U1's submitted request",
    (await get(submittedPath, u2)).status,
    404,
  );
  check(
    "S2 Staff opens an S1 submitted request",
    (await get(submittedStaff, staffC)).status,
    404,
  );
  check(
    "S1 Staff opens the submitted request",
    (await get(submittedStaff, staffA)).status,
    200,
  );
  check(
    "S2 Staff intake list has no submitted S1 request",
    (await get("/staff/intake", staffC)).body.includes("ProbeMướp")
      ? "leaked"
      : "clean",
    "clean",
  );
  check(
    "U2 intake list has no submitted request of U1",
    (await get("/me/intake", u2)).body.includes("ProbeMướp")
      ? "leaked"
      : "clean",
    "clean",
  );
  // Notification center (PAW-63): status, actor and next step, shown to the recipient only.
  await db.query(
    `INSERT INTO notifications (recipient_user_id, type, summary, target_type, target_id, dedupe_key)
     VALUES ($1, 'intake_information_requested', 'ProbeTinNhắnNgười', 'intake_request', $2, 'probe:user')`,
    [u1.id, SUBMITTED],
  );
  await db.query(
    `INSERT INTO notifications (recipient_shelter_id, type, summary, target_type, target_id, dedupe_key)
     VALUES ($1, 'intake_information_provided', 'ProbeTinNhắnTrạm', 'intake_request', $2, 'probe:shelter')`,
    [S1, SUBMITTED],
  );
  const centerU1 = (await get("/notifications", u1)).body;
  check(
    "U1 center shows status, actor and next step",
    centerU1.includes("Yêu cầu cần bổ sung thông tin") &&
      centerU1.includes("Bạn cần thực hiện") &&
      centerU1.includes("trả lời câu hỏi của trạm")
      ? "described"
      : "missing",
    "described",
  );
  check(
    "U1 center links to their own intake page",
    centerU1.includes(`href="/me/intake/${SUBMITTED}"`) ? "own page" : "other",
    "own page",
  );
  check(
    "U1 center has no shelter entry",
    centerU1.includes("ProbeTinNhắnTrạm") ? "leaked" : "clean",
    "clean",
  );
  const centerA = (await get("/notifications", staffA)).body;
  check(
    "S1 Staff center shows the shelter entry with its next step",
    centerA.includes("ProbeTinNhắnTrạm") &&
      centerA.includes("Xem câu trả lời rồi chấp nhận")
      ? "described"
      : "missing",
    "described",
  );
  check(
    "S1 Staff center links to the staff intake page",
    centerA.includes(`href="/staff/intake/${SUBMITTED}"`)
      ? "staff page"
      : "other",
    "staff page",
  );
  check(
    "S1 Staff center has no User entry",
    centerA.includes("ProbeTinNhắnNgười") ? "leaked" : "clean",
    "clean",
  );
  for (const [label, who] of [
    ["U2", u2],
    ["S2 Staff", staffC],
  ]) {
    const body = (await get("/notifications", who)).body;
    check(
      `${label} center shows neither entry`,
      body.includes("ProbeTinNhắn") ? "leaked" : "clean",
      "clean",
    );
  }
  check(
    "Guest opens the center (redirect)",
    (await get("/notifications")).status,
    307,
  );

  // The owner's answer form names the open question (PAW-92).
  await db.query(
    "UPDATE intake_requests SET status = 'Needs Information' WHERE id = $1",
    [SUBMITTED],
  );
  const openQuestion = (
    await db.query(
      `INSERT INTO intake_information_requests (intake_request_id, question, asked_by)
       VALUES ($1, 'ProbeCâuHỏi', (SELECT id FROM users WHERE email = 'staff-a@example.test'))
       RETURNING id`,
      [SUBMITTED],
    )
  ).rows[0].id;
  const supplyPage = (await get(submittedPath, u1)).body;
  check(
    "Owner's answer form carries the open question id",
    supplyPage.includes(`name="questionId"`) &&
      supplyPage.includes(openQuestion)
      ? "named"
      : "missing",
    "named",
  );
  check(
    "Staff page for the same request has no answer form",
    (await get(submittedStaff, staffA)).body.includes(`name="questionId"`)
      ? "shown"
      : "none",
    "none",
  );

  await db.query("DELETE FROM intake_events WHERE intake_request_id = $1", [
    SUBMITTED,
  ]);
  await db.query(
    "DELETE FROM intake_information_requests WHERE intake_request_id = $1",
    [SUBMITTED],
  );
  await db.query("DELETE FROM intake_requests WHERE id = $1", [SUBMITTED]);

  // Access ends at once when a staff membership is revoked, with the same cookie.
  await db.query(
    "UPDATE staff_memberships SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL",
    [staffA.id],
  );
  // The session is still valid but the scope is gone: the record is hidden as if it did not exist.
  check(
    "Revoked Staff opens the application (neutral 404)",
    (await get(staffPage, staffA)).status,
    404,
  );
  check(
    "Revoked Staff center lists no shelter entry",
    (await get("/notifications", staffA)).body.includes("ProbeTinNhắnTrạm")
      ? "leaked"
      : "clean",
    "clean",
  );
  check(
    "Revoked Staff pool redirects to no-access",
    (await get("/staff/applications", staffA)).location ?? "",
    "/staff/no-access",
  );
  await db.query(
    "UPDATE staff_memberships SET revoked_at = NULL WHERE user_id = $1",
    [staffA.id],
  );
} finally {
  for (const id of created.appointments) {
    await db.query("DELETE FROM appointment_events WHERE appointment_id = $1", [
      id,
    ]);
    await db.query("DELETE FROM appointments WHERE id = $1", [id]);
  }
  for (const id of created.applications) {
    await db.query("DELETE FROM adoption_applications WHERE id = $1", [id]);
  }
  await db.query("DELETE FROM notifications WHERE dedupe_key LIKE 'probe:%'");
  for (const hash of created.sessions) {
    await db.query("DELETE FROM sessions WHERE token_hash = $1", [hash]);
  }
  await db.end();
}

console.table(rows);
if (failures.length > 0) {
  console.error(`${failures.length} check(s) failed: ${failures.join("; ")}`);
  process.exit(1);
}
console.log(`All ${rows.length} checks passed against ${BASE}.`);
