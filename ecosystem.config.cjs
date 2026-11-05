// pm2 process file for the production server.
//
// Deploy:
//   pnpm install --frozen-lockfile
//   pnpm build                       # builds apps/web into apps/web/.next
//   pm2 startOrReload ecosystem.config.cjs --only pawlink --update-env
//   pm2 save
//
// This runs the production server (`next start`) from the build output. It must
// not run `next dev`: the dev server blocks the browser's requests to its dev
// resources from any host except localhost, so the page's JavaScript does not
// run on the public domain (no animations, dialogs do not open).
const path = require("node:path");

const appDir = path.join(__dirname, "apps", "web");

module.exports = {
  apps: [
    {
      name: "pawlink",
      cwd: appDir,
      script: path.join(appDir, "node_modules", "next", "dist", "bin", "next"),
      args: "start --port 3000",
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
