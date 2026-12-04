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
const created = { sessions: [], applications: [] };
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
    "Revoked Staff pool redirects to no-access",
    (await get("/staff/applications", staffA)).location ?? "",
    "/staff/no-access",
  );
  await db.query(
    "UPDATE staff_memberships SET revoked_at = NULL WHERE user_id = $1",
    [staffA.id],
  );
} finally {
  for (const id of created.applications) {
    await db.query("DELETE FROM adoption_applications WHERE id = $1", [id]);
  }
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
