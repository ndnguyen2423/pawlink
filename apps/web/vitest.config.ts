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
  },
});
