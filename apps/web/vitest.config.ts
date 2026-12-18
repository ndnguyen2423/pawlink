import { defineConfig } from "vitest/config";

// Load the repo-level .env (DATABASE_URL) when present; real env wins.
try {
  process.loadEnvFile(new URL("../../.env", import.meta.url));
} catch {
  // No .env file: rely on the environment.
}

export default defineConfig({
  // tsconfig keeps jsx as "preserve" for Next; tests need it compiled.
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    fileParallelism: false,
    // A soak run (SOAK_ROUNDS) repeats concurrency tests many times; the default
    // 5 seconds is too short for them and fails with a timeout, not an assertion.
    testTimeout: Number(process.env.SOAK_ROUNDS) > 0 ? 60_000 : 5_000,
  },
});
