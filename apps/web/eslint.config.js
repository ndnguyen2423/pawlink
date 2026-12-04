import { defineConfig, globalIgnores } from "eslint/config";
import { nextJsConfig } from "@repo/eslint-config/next-js";

export default defineConfig([
  globalIgnores(["playwright-report/**", "test-results/**"]),
  {
    files: ["**/*.{js,jsx,ts,tsx,mjs,cjs}"],
    extends: [nextJsConfig],
    rules: {
      // This app uses the App Router and has no Pages Router directory.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
  {
    // Node-only maintenance scripts (migrations, seed) and config.
    files: ["scripts/**/*.mjs", "src/**/*.mjs", "next.config.js"],
    languageOptions: {
      globals: { process: "readonly", console: "readonly", Buffer: "readonly" },
    },
  },
]);
