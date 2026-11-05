import { defineConfig } from "eslint/config";
import { config as baseConfig } from "./packages/eslint-config/base.js";

export default defineConfig([
  {
    files: ["**/*.{js,jsx,ts,tsx,mjs,cjs}"],
    extends: [baseConfig],
  },
  {
    files: ["ecosystem.config.cjs"],
    languageOptions: {
      globals: {
        __dirname: "readonly",
      },
    },
  },
]);
