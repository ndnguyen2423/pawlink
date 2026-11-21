// The repo-level .env (shared with docker compose) holds DATABASE_URL; Next only
// reads .env files inside apps/web, so load it here. Real environment wins.
try {
  process.loadEnvFile(new URL("../../.env", import.meta.url));
} catch {
  // No .env file: rely on the environment.
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@repo/ui"],
};

export default nextConfig;
