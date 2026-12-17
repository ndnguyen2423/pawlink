import { it, expect } from "vitest";
import { readFile } from "node:fs/promises";
import { createTestDatabase } from "../../../test-support/test-database";
import { PgPublicPetReader } from "../../pet/infrastructure/pg-public-pet-reader";
import { match } from "../application/match";
it("filters PA4 visibility states, unknown age and stale results", async () => {
  const db = await createTestDatabase("pa5_matching_candidates");
  try {
    await db.admin.query(
      await readFile(
        new URL("../../../../db/seed/seed.sql", import.meta.url),
        "utf8",
      ),
    );
    const reader = new PgPublicPetReader(db.pool);
    const read = () => reader.eligibleCandidates();
    const all = await read();
    expect(all).toHaveLength(14);
    const actor = {
      userId: "test",
      role: "User" as const,
      displayName: "Fixture",
      shelterIds: [],
    };
    const find = (text: string) =>
      match(actor, text, read, {
        extract: async () => ({
          c0: "required",
          c1: "required",
          c2: "preferred",
        }),
        explain: async (groups) =>
          Object.fromEntries(groups.map((_, i) => ["c" + i, "f0"])),
      });
    const ids = async (text: string) => {
      const result = await find(text);
      if (result.kind !== "ok") throw Error(result.kind);
      return result.items.map((p) => p.id.slice(-3));
    };
    expect(await ids("Cần mèo trẻ cỡ nhỏ")).toEqual(["005"]);
    expect(await ids("Cần mèo nhỏ ưu tiên tinh nghịch")).toEqual([
      "008",
      "005",
      "009",
    ]);
    const query = "Cần mèo nhỏ thích màu vàng";
    expect(await ids(query)).toEqual(["005", "008", "009"]);
    await db.admin.query(
      "UPDATE pets SET listing_status='Hidden' WHERE name='Patches'",
    );
    await db.admin.query(
      "UPDATE pets SET availability='On Hold' WHERE name='Maple'",
    );
    expect(await ids(query)).toEqual(["009"]);
    expect(
      await reader.findById("00000000-0000-4000-8000-000000000005"),
    ).toBeNull();
    expect(
      await reader.findById("00000000-0000-4000-8000-000000000008"),
    ).toBeNull();
  } finally {
    await db.close();
  }
}, 20000);
