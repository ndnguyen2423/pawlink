import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPool } from "../../../shared/db/pool";
import { searchPublicPets, getPublicPet } from "../application/use-cases";
import { PgPublicPetReader, escapeLike } from "./pg-public-pet-reader";

// Integration tests run against a throwaway schema in the local PostgreSQL
// (pnpm db:up). They never touch the development tables.
const SCHEMA = "pawlink_test";
const SHELTER = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

let admin: pg.Client;
let pool: pg.Pool;
let reader: PgPublicPetReader;

function id(n: number): string {
  return `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
}

interface Fixture {
  n: number;
  name: string;
  species?: string;
  breed?: string | null;
  age?: string | null;
  size?: string | null;
  desc?: string | null;
  listing?: string;
  avail?: string;
  day?: number;
}

const FIXTURES: Fixture[] = [
  {
    n: 1,
    name: "Mochi",
    species: "Dog",
    age: "Young",
    size: "Small",
    breed: "Shiba",
    day: 10,
  },
  {
    n: 2,
    name: "Biscuit",
    species: "Dog",
    age: "Adult",
    size: "Large",
    day: 9,
  },
  { n: 3, name: "Luna", species: "Cat", age: "Adult", size: "Small", day: 8 },
  { n: 4, name: "NoSize", species: "Dog", age: null, size: null, day: 7 },
  {
    n: 5,
    name: "Percent 100%",
    species: "Cat",
    desc: "literal % sign",
    day: 6,
  },
  // Ineligible states that also match common filters/keywords:
  {
    n: 20,
    name: "Mochi Hold",
    species: "Dog",
    age: "Young",
    size: "Small",
    avail: "On Hold",
    day: 5,
  },
  {
    n: 21,
    name: "Mochi NotReady",
    species: "Dog",
    age: "Young",
    size: "Small",
    avail: "Not Ready",
    day: 4,
  },
  {
    n: 22,
    name: "Mochi Adopted",
    species: "Dog",
    age: "Young",
    size: "Small",
    avail: "Adopted",
    day: 3,
  },
  {
    n: 23,
    name: "Mochi Draft",
    species: "Dog",
    age: "Young",
    size: "Small",
    listing: "Draft",
    day: 2,
  },
  {
    n: 24,
    name: "Mochi Hidden",
    species: "Dog",
    age: "Young",
    size: "Small",
    listing: "Hidden",
    day: 1,
  },
];

const INELIGIBLE = [20, 21, 22, 23, 24];

beforeAll(async () => {
  const url = process.env.DATABASE_URL;
  if (!url)
    throw new Error("DATABASE_URL is not set; run pnpm db:up and create .env");
  admin = new pg.Client({ connectionString: url });
  await admin.connect();
  await admin.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
  await admin.query(`CREATE SCHEMA ${SCHEMA}`);
  await admin.query(`SET search_path TO ${SCHEMA}`);
  const migration = await readFile(
    fileURLToPath(
      new URL(
        "../../../../db/migrations/0001_pet_discovery.sql",
        import.meta.url,
      ),
    ),
    "utf8",
  );
  await admin.query(migration);
  await admin.query(
    "INSERT INTO shelters (id, name, policy_url) VALUES ($1, 'Test Shelter', 'https://example.org/p')",
    [SHELTER],
  );
  for (const f of FIXTURES) {
    const listing = f.listing ?? "Published";
    await admin.query(
      `INSERT INTO pets (id, shelter_id, name, species, breed, age_group, size, description,
                         listing_status, availability, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        id(f.n),
        SHELTER,
        f.name,
        f.species ?? "Dog",
        f.breed ?? null,
        f.age === undefined ? "Adult" : f.age,
        f.size === undefined ? "Medium" : f.size,
        f.desc ?? null,
        listing,
        f.avail ?? "Available",
        listing === "Draft"
          ? null
          : `2026-10-${String(f.day).padStart(2, "0")}T09:00:00Z`,
      ],
    );
  }
  await admin.query(
    "INSERT INTO pet_photos (id, pet_id, url, alt_text, position) VALUES ($1, $2, '/pets/dog.svg', 'A dog', 0)",
    ["10000000-0000-4000-8000-000000000001", id(1)],
  );
  pool = createPool({ schema: SCHEMA });
  reader = new PgPublicPetReader(pool);
});

afterAll(async () => {
  await pool?.end();
  await admin?.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
  await admin?.end();
});

const names = (r: Awaited<ReturnType<typeof searchPublicPets>>) =>
  r.kind === "ok" ? r.items.map((i) => i.name) : [];

describe("visibility gate", () => {
  it("lists only Published + Available pets", async () => {
    const r = await searchPublicPets(reader, {});
    expect(r.kind === "ok" && r.total).toBe(5);
    expect(names(r)).toEqual([
      "Mochi",
      "Biscuit",
      "Luna",
      "NoSize",
      "Percent 100%",
    ]);
  });

  it("does not let keyword and filters surface ineligible pets", async () => {
    const r = await searchPublicPets(reader, {
      q: "mochi",
      species: "Dog",
      age: "Young",
      size: "Small",
    });
    expect(names(r)).toEqual(["Mochi"]);
  });

  it("ignores status-like parameters", async () => {
    const r = await searchPublicPets(reader, {
      availability: "On Hold",
      listing: "Draft",
      status: "all",
    });
    expect(r.kind === "ok" && r.total).toBe(5);
  });

  it("detail returns a pet only when eligible", async () => {
    expect((await getPublicPet(reader, id(1))).kind).toBe("found");
    for (const n of INELIGIBLE) {
      expect(await getPublicPet(reader, id(n))).toEqual({ kind: "not_found" });
    }
  });

  it("returns the same not_found for missing, malformed and ineligible ids", async () => {
    const results = await Promise.all([
      getPublicPet(reader, id(999)),
      getPublicPet(reader, "not-a-uuid"),
      getPublicPet(reader, id(20)),
      getPublicPet(reader, id(23)),
    ]);
    for (const r of results) expect(r).toEqual({ kind: "not_found" });
  });

  it("drops a pet from results as soon as it goes On Hold", async () => {
    expect(names(await searchPublicPets(reader, { q: "Luna" }))).toEqual([
      "Luna",
    ]);
    await admin.query(
      "UPDATE pets SET availability = 'On Hold' WHERE id = $1",
      [id(3)],
    );
    expect(names(await searchPublicPets(reader, { q: "Luna" }))).toEqual([]);
    expect(await getPublicPet(reader, id(3))).toEqual({ kind: "not_found" });
    await admin.query(
      "UPDATE pets SET availability = 'Available' WHERE id = $1",
      [id(3)],
    );
  });
});

describe("filters", () => {
  it("filters by species", async () => {
    expect(names(await searchPublicPets(reader, { species: "Cat" }))).toEqual([
      "Luna",
      "Percent 100%",
    ]);
  });

  it("combines different filters with AND", async () => {
    expect(
      names(await searchPublicPets(reader, { species: "Dog", size: "Small" })),
    ).toEqual(["Mochi"]);
  });

  it("combines values of one filter with OR", async () => {
    expect(
      names(await searchPublicPets(reader, { size: ["Small", "Large"] })),
    ).toEqual(["Mochi", "Biscuit", "Luna"]);
  });

  it("does not match unknown attributes, and lists them when the filter is cleared", async () => {
    expect(
      names(await searchPublicPets(reader, { size: "Small" })),
    ).not.toContain("NoSize");
    expect(
      names(await searchPublicPets(reader, { age: "Adult" })),
    ).not.toContain("NoSize");
    expect(names(await searchPublicPets(reader, {}))).toContain("NoSize");
  });

  it("matches the keyword against name, breed and description, ignoring case", async () => {
    expect(names(await searchPublicPets(reader, { q: "  MOCH " }))).toEqual([
      "Mochi",
    ]);
    expect(names(await searchPublicPets(reader, { q: "shiba" }))).toEqual([
      "Mochi",
    ]);
    expect(names(await searchPublicPets(reader, { q: "literal" }))).toEqual([
      "Percent 100%",
    ]);
  });
});

describe("keyword safety", () => {
  it("treats LIKE wildcards as literal text", () => {
    expect(escapeLike("50%_\\")).toBe("50\\%\\_\\\\");
  });

  it("does not let % or _ act as wildcards", async () => {
    expect(names(await searchPublicPets(reader, { q: "%" }))).toEqual([
      "Percent 100%",
    ]);
    expect(names(await searchPublicPets(reader, { q: "_" }))).toEqual([]);
  });

  it("is not affected by SQL-looking input and leaves data unchanged", async () => {
    const r = await searchPublicPets(reader, { q: "'; DROP TABLE pets; --" });
    expect(names(r)).toEqual([]);
    const count = await admin.query("SELECT count(*)::int AS n FROM pets");
    expect(count.rows[0].n).toBe(FIXTURES.length);
  });
});

describe("paging and ordering", () => {
  it("orders by published date descending, deterministically", async () => {
    const a = names(await searchPublicPets(reader, {}));
    const b = names(await searchPublicPets(reader, {}));
    expect(a).toEqual(b);
    expect(a[0]).toBe("Mochi");
  });

  it("returns an empty page, not an error, past the last page", async () => {
    const r = await searchPublicPets(reader, { page: "99" });
    expect(r.kind).toBe("ok");
    expect(r.kind === "ok" && r.items).toEqual([]);
    expect(r.kind === "ok" && r.total).toBe(5);
  });

  it("never returns more than 24 pets per page", async () => {
    const extra = Array.from({ length: 30 }, (_, i) => i + 100);
    for (const n of extra) {
      await admin.query(
        `INSERT INTO pets (id, shelter_id, name, species, listing_status, availability, published_at)
         VALUES ($1, $2, $3, 'Dog', 'Published', 'Available', now())`,
        [id(n), SHELTER, `Bulk ${n}`],
      );
    }
    const r = await searchPublicPets(reader, {});
    expect(r.kind === "ok" && r.items.length).toBe(24);
    expect(r.kind === "ok" && r.total).toBe(35);
    const p2 = await searchPublicPets(reader, { page: "2" });
    expect(p2.kind === "ok" && p2.items.length).toBe(11);
    await admin.query("DELETE FROM pets WHERE name LIKE 'Bulk %'");
  });
});

describe("public fields only", () => {
  it("summaries expose only public listing fields", async () => {
    const r = await searchPublicPets(reader, { q: "Mochi" });
    expect(r.kind === "ok" && Object.keys(r.items[0]!).sort()).toEqual([
      "ageGroup",
      "id",
      "name",
      "photo",
      "shelterName",
      "size",
      "species",
    ]);
  });

  it("detail includes photos and the shelter summary", async () => {
    const r = await getPublicPet(reader, id(1));
    expect(r.kind === "found" && r.pet.photos).toEqual([
      { url: "/pets/dog.svg", altText: "A dog" },
    ]);
    expect(r.kind === "found" && r.pet.shelter.name).toBe("Test Shelter");
    expect(r.kind === "found" && "listingStatus" in r.pet).toBe(false);
  });
});
