import { defineConfig, globalIgnores } from "eslint/config";
import { nextJsConfig } from "@repo/eslint-config/next-js";

export default defineConfig([
  globalIgnores(["playwright-report/**", "test-results/**"]),
  {
    files: ["**/*.{js,jsx,ts,tsx,mjs,cjs}"],
    extends: [nextJsConfig],
  },
]);
