import type pg from "pg";

/**
 * An opaque handle to a running database transaction. Application code passes
 * it between ports so several contexts can take part in one transaction
 * without importing a database library. Only infrastructure adapters unwrap
 * it with {@link clientOf}.
 */
export interface Tx {
  readonly __brand: "Tx";
}

class PgTx implements Tx {
  readonly __brand = "Tx" as const;
  constructor(readonly client: pg.PoolClient) {}
}

/** For infrastructure adapters only: the client that runs inside this transaction. */
export function clientOf(tx: Tx): pg.PoolClient {
  if (!(tx instanceof PgTx)) {
    throw new Error("Unknown transaction handle.");
  }
  return tx.client;
}

/** Runs `work` in one transaction: commit on success, roll back on any error. */
export type TransactionRunner = <T>(work: (tx: Tx) => Promise<T>) => Promise<T>;

export function createTransactionRunner(pool: pg.Pool): TransactionRunner {
  return async <T>(work: (tx: Tx) => Promise<T>): Promise<T> => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await work(new PgTx(client));
      await client.query("COMMIT");
      return result;
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // The original error is more useful than a failed rollback.
      }
      throw error;
    } finally {
      client.release();
    }
  };
}

interface PgErrorLike {
  code?: string;
  constraint?: string;
}

/**
 * True when `error` is a PostgreSQL unique violation, optionally on a named
 * index or constraint (used to map a duplicate or a second holder to Conflict).
 */
export function isUniqueViolation(
  error: unknown,
  constraint?: string,
): boolean {
  if (typeof error !== "object" || error === null) return false;
  const { code, constraint: name } = error as PgErrorLike;
  if (code !== "23505") return false;
  return constraint === undefined || name === constraint;
}
