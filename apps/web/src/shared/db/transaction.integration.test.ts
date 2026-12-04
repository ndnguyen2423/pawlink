import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../test-support/test-database";
import {
  clientOf,
  createTransactionRunner,
  isUniqueViolation,
} from "./transaction";

let db: TestDatabase;

beforeAll(async () => {
  db = await createTestDatabase("pawlink_tx_test");
  await db.admin.query(
    "CREATE TABLE tx_probe (id int PRIMARY KEY, label text)",
  );
});

afterAll(async () => {
  await db?.close();
});

const count = async () =>
  (await db.admin.query("SELECT count(*)::int AS n FROM tx_probe")).rows[0]
    .n as number;

describe("createTransactionRunner", () => {
  it("commits on success and returns the result", async () => {
    const run = createTransactionRunner(db.pool);
    const result = await run(async (tx) => {
      await clientOf(tx).query("INSERT INTO tx_probe VALUES (1, 'a')");
      return "ok";
    });
    expect(result).toBe("ok");
    expect(await count()).toBe(1);
  });

  it("rolls back every step when a later step fails", async () => {
    const run = createTransactionRunner(db.pool);
    await expect(
      run(async (tx) => {
        await clientOf(tx).query("INSERT INTO tx_probe VALUES (2, 'b')");
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
    expect(await count()).toBe(1);
  });

  it("releases the connection after a failure so the pool keeps working", async () => {
    const run = createTransactionRunner(db.pool);
    for (let i = 0; i < 15; i += 1) {
      await run(async () => {
        throw new Error("fail");
      }).catch(() => undefined);
    }
    expect(await run(async () => "still works")).toBe("still works");
  });
});

describe("isUniqueViolation", () => {
  it("recognizes a unique violation and its constraint", async () => {
    const run = createTransactionRunner(db.pool);
    const error = await run((tx) =>
      clientOf(tx).query("INSERT INTO tx_probe VALUES (1, 'dup')"),
    ).catch((e: unknown) => e);
    expect(isUniqueViolation(error)).toBe(true);
    expect(isUniqueViolation(error, "tx_probe_pkey")).toBe(true);
    expect(isUniqueViolation(error, "another_index")).toBe(false);
  });

  it("is false for other errors", () => {
    expect(isUniqueViolation(new Error("x"))).toBe(false);
    expect(isUniqueViolation(null)).toBe(false);
  });
});
