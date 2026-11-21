import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createPool } from "../../../shared/db/pool";
import { GET as listPets } from "./route";
import { GET as getPet } from "./[id]/route";

// Exercises the real route handlers against a throwaway schema.
const SCHEMA = "pawlink_api_test";
const SHELTER = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

type PoolGlobal = { pawlinkPool?: pg.Pool };
const holder = globalThis as unknown as PoolGlobal;

let admin: pg.Client;

beforeAll(async () => {
  admin = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await admin.connect();
  await admin.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
  await admin.query(`CREATE SCHEMA ${SCHEMA}`);
  await admin.query(`SET search_path TO ${SCHEMA}`);
  await admin.query(
    await readFile(
      fileURLToPath(
        new URL(
          "../../../../db/migrations/0001_pet_discovery.sql",
          import.meta.url,
        ),
      ),
      "utf8",
    ),
  );
  await admin.query(
    "INSERT INTO shelters (id, name) VALUES ($1, 'Test Shelter')",
    [SHELTER],
  );
  const rows: [number, string, string, string][] = [
    [1, "Mochi", "Published", "Available"],
    [2, "OnHold", "Published", "On Hold"],
    [3, "Draft", "Draft", "Available"],
    [4, "Hidden", "Hidden", "Available"],
    [5, "Adopted", "Published", "Adopted"],
    [6, "NotReady", "Published", "Not Ready"],
  ];
  for (const [n, name, listing, avail] of rows) {
    await admin.query(
      `INSERT INTO pets (id, shelter_id, name, species, listing_status, availability, published_at)
       VALUES ($1, $2, $3, 'Dog', $4, $5, now())`,
      [id(n), SHELTER, name, listing, avail],
    );
  }
  holder.pawlinkPool = createPool({ schema: SCHEMA });
});

afterAll(async () => {
  await holder.pawlinkPool?.end();
  holder.pawlinkPool = undefined;
  await admin.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
  await admin.end();
});

const call = (path: string) => listPets(new Request(`http://localhost${path}`));
const detail = (value: string) =>
  getPet(new Request(`http://localhost/api/pets/${value}`), {
    params: Promise.resolve({ id: value }),
  });

describe("GET /api/pets", () => {
  it("returns only the eligible pet with public fields", async () => {
    const res = await call("/api/pets");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.total).toBe(1);
    expect(body.pageSize).toBe(24);
    expect(body.items.map((i: { name: string }) => i.name)).toEqual(["Mochi"]);
  });

  it("ignores availability and listing parameters", async () => {
    const res = await call(
      "/api/pets?availability=On%20Hold&listing=Draft&status=all",
    );
    expect((await res.json()).total).toBe(1);
  });

  it("answers 400 with field errors for invalid input", async () => {
    const res = await call("/api/pets?species=Dragon&page=0");
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("invalid_request");
    expect(body.errors.map((e: { field: string }) => e.field).sort()).toEqual([
      "page",
      "species",
    ]);
  });

  it("rejects an overlong keyword", async () => {
    const res = await call(`/api/pets?q=${"a".repeat(101)}`);
    expect(res.status).toBe(400);
  });
});

describe("GET /api/pets/[id]", () => {
  it("returns the eligible pet", async () => {
    const res = await detail(id(1));
    expect(res.status).toBe(200);
    expect((await res.json()).name).toBe("Mochi");
  });

  it("returns an identical 404 for missing, malformed and every ineligible pet", async () => {
    const inputs = [id(999), "not-a-uuid", id(2), id(3), id(4), id(5), id(6)];
    const responses = await Promise.all(inputs.map(detail));
    const bodies = await Promise.all(responses.map((r) => r.text()));
    for (const r of responses) expect(r.status).toBe(404);
    expect(new Set(bodies).size).toBe(1);
    expect(bodies[0]).toBe('{"error":"not_found"}');
  });
});

describe("failure handling", () => {
  it("answers a generic 503 when the database is unavailable", async () => {
    const original = holder.pawlinkPool;
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    holder.pawlinkPool = new pg.Pool({
      connectionString: "postgresql://nobody:none@127.0.0.1:1/none",
      connectionTimeoutMillis: 500,
    });
    try {
      const list = await call("/api/pets");
      const one = await detail(id(1));
      expect(list.status).toBe(503);
      expect(one.status).toBe(503);
      expect(await list.json()).toEqual({ error: "server_error" });
      expect(await one.json()).toEqual({ error: "server_error" });
    } finally {
      await holder.pawlinkPool.end();
      holder.pawlinkPool = original;
      spy.mockRestore();
    }
  });
});
