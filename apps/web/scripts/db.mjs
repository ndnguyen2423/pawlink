// Minimal SQL migration and seed runner (no ORM). Usage: node scripts/db.mjs <migrate|seed>
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";
import { hashPassword } from "../src/modules/identity/infrastructure/password-hash.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const command = process.argv[2];

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env first.");
  process.exit(1);
}

const client = new pg.Client({ connectionString });

async function migrate() {
  await client.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       name text PRIMARY KEY,
       applied_at timestamptz NOT NULL DEFAULT now()
     )`,
  );
  const dir = path.join(root, "db", "migrations");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  const done = new Set(
    (await client.query("SELECT name FROM schema_migrations")).rows.map(
      (r) => r.name,
    ),
  );
  for (const file of files) {
    if (done.has(file)) {
      console.log(`skip   ${file}`);
      continue;
    }
    const sql = await readFile(path.join(dir, file), "utf8");
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [
        file,
      ]);
      await client.query("COMMIT");
      console.log(`apply  ${file}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }
}

// Local development accounts for the acceptance data set. The password comes
// from SEED_PASSWORD; no credential is stored in the repository.
const SEED_USERS = [
  [
    "a0000000-0000-4000-8000-000000000001",
    "u1@example.test",
    "Người dùng U1",
    "User",
    null,
  ],
  [
    "a0000000-0000-4000-8000-000000000002",
    "u2@example.test",
    "Người dùng U2",
    "User",
    null,
  ],
  [
    "c0000000-0000-4000-8000-000000000001",
    "admin@example.test",
    "Quản trị viên",
    "Admin",
    null,
  ],
  [
    "b0000000-0000-4000-8000-000000000001",
    "staff-a@example.test",
    "Nhân viên A (Nắng Mai)",
    "Staff",
    "11111111-1111-4111-8111-111111111111",
  ],
  [
    "b0000000-0000-4000-8000-000000000002",
    "staff-b@example.test",
    "Nhân viên B (Nắng Mai)",
    "Staff",
    "11111111-1111-4111-8111-111111111111",
  ],
  [
    "b0000000-0000-4000-8000-000000000003",
    "staff-c@example.test",
    "Nhân viên C (Hẻm Liễu)",
    "Staff",
    "22222222-2222-4222-8222-222222222222",
  ],
];

async function seedAccounts() {
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 8) {
    throw new Error(
      "SEED_PASSWORD must be set (8+ characters) to seed local accounts.",
    );
  }
  for (const [id, email, name, role, shelterId] of SEED_USERS) {
    const hash = await hashPassword(password);
    await client.query(
      "INSERT INTO users (id, email, display_name, password_hash, role) VALUES ($1, $2, $3, $4, $5)",
      [id, email, name, hash, role],
    );
    if (shelterId) {
      await client.query(
        "INSERT INTO staff_memberships (user_id, shelter_id) VALUES ($1, $2)",
        [id, shelterId],
      );
    }
  }
  await seedIntakeRequests();
}

// Demo requests: marked simulated and started in Accepted for Handover so the
// handover and the receipt (UC23) can be shown without submitting a request
// first. Requests sent through the form are not simulated. They belong to U1 and S1.
const SEED_INTAKE = [
  [
    "e1000000-0000-4000-8000-000000000001",
    "Owner Surrender",
    "Bông",
    "Cat",
    "Mèo ta 2 tuổi, chủ không thể tiếp tục chăm sóc (dữ liệu giả lập).",
  ],
  [
    "e1000000-0000-4000-8000-000000000002",
    "Found Animal",
    "Vàng",
    "Dog",
    "Chó con nhặt được gần chợ (dữ liệu giả lập).",
  ],
];

async function seedIntakeRequests() {
  for (const [id, kind, name, species, description] of SEED_INTAKE) {
    await client.query(
      `INSERT INTO intake_requests (id, user_id, shelter_id, kind, status, animal_name, species, description, simulated)
       VALUES ($1, $2, $3, $4, 'Accepted for Handover', $5, $6, $7, true)`,
      [
        id,
        SEED_USERS[0][0],
        "11111111-1111-4111-8111-111111111111",
        kind,
        name,
        species,
        description,
      ],
    );
  }
}

async function seed() {
  const sql = await readFile(path.join(root, "db", "seed", "seed.sql"), "utf8");
  await client.query("BEGIN");
  try {
    await client.query(sql);
    await seedAccounts();
    await client.query("COMMIT");
    const { rows } = await client.query(
      "SELECT count(*)::int AS pets FROM pets",
    );
    console.log(
      `seeded ${rows[0].pets} pets and ${SEED_USERS.length} accounts`,
    );
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

try {
  await client.connect();
  if (command === "migrate") await migrate();
  else if (command === "seed") await seed();
  else throw new Error(`Unknown command "${command}". Use migrate or seed.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
