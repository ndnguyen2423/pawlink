import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";
import { createPool } from "../shared/db/pool";

const MIGRATIONS = fileURLToPath(
  new URL("../../db/migrations", import.meta.url),
);

export interface TestDatabase {
  /** A pool whose search_path is the throwaway schema. */
  pool: pg.Pool;
  /** Direct client for arranging and inspecting data. */
  admin: pg.Client;
  close(): Promise<void>;
}

/**
 * Creates a throwaway schema in the local PostgreSQL, applies every migration
 * in order, and returns pools bound to it. Development tables are never used.
 */
export async function createTestDatabase(
  schema: string,
): Promise<TestDatabase> {
  const url = process.env.DATABASE_URL;
  if (!url)
    throw new Error("DATABASE_URL is not set; run pnpm db:up and create .env");
  const admin = new pg.Client({ connectionString: url });
  await admin.connect();
  await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
  await admin.query(`CREATE SCHEMA ${schema}`);
  await admin.query(`SET search_path TO ${schema}`);
  const files = (await readdir(MIGRATIONS))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    await admin.query(await readFile(path.join(MIGRATIONS, file), "utf8"));
  }
  const pool = createPool({ schema });
  return {
    pool,
    admin,
    async close() {
      await pool.end();
      await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      await admin.end();
    },
  };
}
