import { existsSync } from "node:fs";
import { join } from "node:path";

// The repo-level .env (shared with docker compose) holds DATABASE_URL; Next only
// reads .env files inside apps/web, so load it here. Real environment wins.
try {
  process.loadEnvFile(new URL("../../.env", import.meta.url));
} catch {
  // No .env file: rely on the environment.
}

// Only expose optional journeys whose pages are part of this build.
const hasPage = (route) =>
  existsSync(join(import.meta.dirname, "src/app", route, "page.tsx"));
/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_HAS_SHELTER_EDITOR: String(hasPage("staff/shelters")),
    NEXT_PUBLIC_HAS_MATCHING_PAGE: String(hasPage("matching")),
    NEXT_PUBLIC_HAS_PROFILE_PAGE: String(hasPage("me/profile")),
  },
  transpilePackages: ["@repo/ui"],
};

export default nextConfig;
