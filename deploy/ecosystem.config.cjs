/* eslint-disable no-undef, turbo/no-undeclared-env-vars -- CommonJS file read by pm2, not by the app or by turbo */
// pm2 process for the PawLink web app. `current` is a symlink to the active
// release (see activate.sh), so a switch is one atomic symlink change and a
// restart. cloudflared forwards https://pawlink.opuslace.dev to this port.
const base = process.env.PAWLINK_BASE || "/srv/host/pawlink";

module.exports = {
  apps: [
    {
      name: "pawlink",
      cwd: `${base}/current/apps/web`,
      script: "node_modules/next/dist/bin/next",
      args: "start --port 3000",
      max_memory_restart: "512M",
      env: { NODE_ENV: "production" },
    },
  ],
};
