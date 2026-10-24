import { defineConfig } from "eslint/config";
import { config } from "@repo/eslint-config/react-internal";

export default defineConfig([
  {
    files: ["**/*.{js,jsx,ts,tsx,mjs,cjs}"],
    extends: [config],
  },
]);
