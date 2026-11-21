import pg from "pg";

export function createPool(options?: { schema?: string }): pg.Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set.");
  }
  return new pg.Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 3000,
    ...(options?.schema ? { options: `-c search_path=${options.schema}` } : {}),
  });
}

// Reuse one pool across hot reloads in development.
const globalForPool = globalThis as unknown as { pawlinkPool?: pg.Pool };

export function getPool(): pg.Pool {
  globalForPool.pawlinkPool ??= createPool();
  return globalForPool.pawlinkPool;
}
