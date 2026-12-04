import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import type { Clock } from "../../../shared/clock";
import { createIdentityService, type IdentityService } from "./index";
import { hashPassword } from "./password-hash.mjs";

const S1 = "11111111-1111-4111-8111-111111111111";
const PASSWORD = "correct-horse-battery";

let db: TestDatabase;
let service: IdentityService;
let now = new Date("2026-12-05T10:00:00Z");
const clock: Clock = { now: () => now };

beforeAll(async () => {
  db = await createTestDatabase("pawlink_identity_test");
  await db.admin.query("INSERT INTO shelters (id, name) VALUES ($1, 'S1')", [
    S1,
  ]);
  service = createIdentityService(db.pool, {
    clock,
    failureDelay: async () => undefined,
  });
});

afterAll(async () => {
  await db?.close();
});

afterEach(() => {
  vi.restoreAllMocks();
});

async function provisionStaff(email: string, withMembership: boolean) {
  const hash = await hashPassword(PASSWORD);
  const r = await db.admin.query(
    "INSERT INTO users (email, display_name, password_hash, role) VALUES ($1, 'Staff', $2, 'Staff') RETURNING id",
    [email, hash],
  );
  const id = r.rows[0].id as string;
  if (withMembership) {
    await db.admin.query(
      "INSERT INTO staff_memberships (user_id, shelter_id) VALUES ($1, $2)",
      [id, S1],
    );
  }
  return id;
}

describe("registration (UC01)", () => {
  it("creates exactly one User account", async () => {
    const r = await service.register({
      email: "lan@example.test",
      password: PASSWORD,
      displayName: "Lan",
    });
    expect(r.kind).toBe("ok");
    const rows = (
      await db.admin.query(
        "SELECT role, status FROM users WHERE email = 'lan@example.test'",
      )
    ).rows;
    expect(rows).toEqual([{ role: "User", status: "Active" }]);
  });

  it("stores a hash, not the password, and different hashes for the same password", async () => {
    await service.register({
      email: "h1@example.test",
      password: PASSWORD,
      displayName: "H1",
    });
    await service.register({
      email: "h2@example.test",
      password: PASSWORD,
      displayName: "H2",
    });
    const rows = (
      await db.admin.query(
        "SELECT password_hash FROM users WHERE email IN ('h1@example.test','h2@example.test')",
      )
    ).rows;
    expect(rows).toHaveLength(2);
    for (const row of rows) expect(row.password_hash).not.toContain(PASSWORD);
    expect(rows[0].password_hash).not.toBe(rows[1].password_hash);
  });

  it("marks invalid fields and creates no account", async () => {
    const before = (
      await db.admin.query("SELECT count(*)::int AS n FROM users")
    ).rows[0].n;
    const r = await service.register({
      email: "bad",
      password: "short",
      displayName: "",
    });
    expect(r.kind).toBe("validation");
    expect(r.kind === "validation" && Object.keys(r.fields).sort()).toEqual([
      "displayName",
      "email",
      "password",
    ]);
    expect(
      (await db.admin.query("SELECT count(*)::int AS n FROM users")).rows[0].n,
    ).toBe(before);
  });

  it("refuses a duplicate email in any letter case", async () => {
    const r = await service.register({
      email: "LAN@Example.test",
      password: PASSWORD,
      displayName: "Other",
    });
    expect(r).toEqual({ kind: "conflict", reason: "email_taken" });
    expect(
      (
        await db.admin.query(
          "SELECT count(*)::int AS n FROM users WHERE lower(email) = 'lan@example.test'",
        )
      ).rows[0].n,
    ).toBe(1);
  });

  it("allows only one of two concurrent registrations with the same email", async () => {
    const attempt = () =>
      service.register({
        email: "race@example.test",
        password: PASSWORD,
        displayName: "Race",
      });
    const results = await Promise.all([attempt(), attempt(), attempt()]);
    expect(results.filter((r) => r.kind === "ok")).toHaveLength(1);
    expect(results.filter((r) => r.kind === "conflict")).toHaveLength(2);
  });

  it.each(["role", "shelterId", "isStaff"])(
    "rejects a request that supplies %s",
    async (key) => {
      const r = await service.register({
        email: `x-${key}@example.test`,
        password: PASSWORD,
        displayName: "X",
        [key]: "Staff",
      });
      expect(r.kind).toBe("validation");
      expect(
        (
          await db.admin.query(
            "SELECT count(*)::int AS n FROM users WHERE email = $1",
            [`x-${key}@example.test`],
          )
        ).rows[0].n,
      ).toBe(0);
    },
  );
});

describe("sign-in (UC02)", () => {
  it("creates a session and stores only the token hash", async () => {
    const r = await service.signIn("Lan@example.test", PASSWORD);
    expect(r.kind).toBe("ok");
    if (r.kind !== "ok") return;
    expect(r.home).toBe("dashboard");
    expect(r.actor.role).toBe("User");
    const stored = (
      await db.admin.query("SELECT token_hash FROM sessions")
    ).rows.map((x) => x.token_hash);
    expect(stored).not.toContain(r.token);
    expect(stored.every((h: string) => /^[0-9a-f]{64}$/.test(h))).toBe(true);
  });

  it("gives the same failure for an unknown email and a wrong password, and no session", async () => {
    const before = (
      await db.admin.query("SELECT count(*)::int AS n FROM sessions")
    ).rows[0].n;
    const wrongPassword = await service.signIn(
      "lan@example.test",
      "wrong-password",
    );
    const unknownEmail = await service.signIn("nobody@example.test", PASSWORD);
    expect(wrongPassword).toEqual({ kind: "invalid_credentials" });
    expect(unknownEmail).toEqual({ kind: "invalid_credentials" });
    expect(
      (await db.admin.query("SELECT count(*)::int AS n FROM sessions")).rows[0]
        .n,
    ).toBe(before);
  });

  it("refuses a disabled account like any other failure", async () => {
    await service.register({
      email: "off@example.test",
      password: PASSWORD,
      displayName: "Off",
    });
    await db.admin.query(
      "UPDATE users SET status = 'Disabled' WHERE email = 'off@example.test'",
    );
    expect(await service.signIn("off@example.test", PASSWORD)).toEqual({
      kind: "invalid_credentials",
    });
  });

  it("routes Staff with a membership to the workspace with their scope", async () => {
    await provisionStaff("staff-ok@example.test", true);
    const r = await service.signIn("staff-ok@example.test", PASSWORD);
    expect(r.kind === "ok" && r.home).toBe("workspace");
    expect(r.kind === "ok" && r.actor.shelterIds).toEqual([S1]);
  });

  it("withholds the workspace from Staff without an active membership", async () => {
    await provisionStaff("staff-none@example.test", false);
    const r = await service.signIn("staff-none@example.test", PASSWORD);
    expect(r.kind === "ok" && r.home).toBe("no_workspace");
    expect(r.kind === "ok" && r.actor.shelterIds).toEqual([]);
  });
});

describe("sessions and authorization scope", () => {
  it("resolves the actor from the token and rejects unknown or missing tokens", async () => {
    const r = await service.signIn("lan@example.test", PASSWORD);
    if (r.kind !== "ok") throw new Error("sign-in failed");
    expect((await service.resolveActor(r.token))?.userId).toBe(r.actor.userId);
    expect(await service.resolveActor("not-a-token")).toBeNull();
    expect(await service.resolveActor(undefined)).toBeNull();
  });

  it("treats an expired session as signed out", async () => {
    const r = await service.signIn("lan@example.test", PASSWORD);
    if (r.kind !== "ok") throw new Error("sign-in failed");
    const original = now;
    now = new Date(r.expiresAt.getTime() + 1000);
    expect(await service.resolveActor(r.token)).toBeNull();
    now = original;
    expect(await service.resolveActor(r.token)).not.toBeNull();
  });

  it("closes access immediately on sign-out, and an expired token still signs out cleanly", async () => {
    const r = await service.signIn("lan@example.test", PASSWORD);
    if (r.kind !== "ok") throw new Error("sign-in failed");
    await service.signOut(r.token);
    expect(await service.resolveActor(r.token)).toBeNull();
    await expect(service.signOut(r.token)).resolves.toBeUndefined();
    await expect(service.signOut(undefined)).resolves.toBeUndefined();
  });

  it("takes effect at once when a staff membership is revoked mid-session", async () => {
    const id = await provisionStaff("staff-revoke@example.test", true);
    const r = await service.signIn("staff-revoke@example.test", PASSWORD);
    if (r.kind !== "ok") throw new Error("sign-in failed");
    expect((await service.resolveActor(r.token))?.shelterIds).toEqual([S1]);
    await db.admin.query(
      "UPDATE staff_memberships SET revoked_at = now() WHERE user_id = $1",
      [id],
    );
    expect((await service.resolveActor(r.token))?.shelterIds).toEqual([]);
  });

  it("stops a disabled user's existing session", async () => {
    await service.register({
      email: "later-off@example.test",
      password: PASSWORD,
      displayName: "L",
    });
    const r = await service.signIn("later-off@example.test", PASSWORD);
    if (r.kind !== "ok") throw new Error("sign-in failed");
    await db.admin.query(
      "UPDATE users SET status = 'Disabled' WHERE email = 'later-off@example.test'",
    );
    expect(await service.resolveActor(r.token)).toBeNull();
  });
});

describe("secrets in logs", () => {
  it("writes no password, token, or hash to the console during register and sign-in", async () => {
    const spies = (["log", "info", "warn", "error", "debug"] as const).map(
      (m) => vi.spyOn(console, m).mockImplementation(() => {}),
    );
    await service.register({
      email: "quiet@example.test",
      password: "quiet-password-1",
      displayName: "Quiet",
    });
    await service.signIn("quiet@example.test", "wrong-password-xx");
    const ok = await service.signIn("quiet@example.test", "quiet-password-1");
    const hash = (
      await db.admin.query(
        "SELECT password_hash FROM users WHERE email = 'quiet@example.test'",
      )
    ).rows[0].password_hash as string;
    const output = spies
      .flatMap((s) => s.mock.calls.flat())
      .map(String)
      .join("\n");
    expect(output).not.toContain("quiet-password-1");
    expect(output).not.toContain("wrong-password-xx");
    expect(output).not.toContain(hash);
    if (ok.kind === "ok") expect(output).not.toContain(ok.token);
  });
});
