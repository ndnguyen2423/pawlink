import { defineConfig } from "vitest/config";
import base from "../vitest.config";

// PA5 acceptance runs are reported separately from the regression suite.
export default defineConfig({
  ...base,
  test: { ...base.test, include: ["acceptance/**/*.test.ts"] },
});
