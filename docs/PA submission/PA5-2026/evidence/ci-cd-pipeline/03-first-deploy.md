# First deploy to EC2 (2026-12-18, GMT+7 early morning)

Run by the PawLink author from a laptop with `gh` and `ssh aws`. Observed, not summarized from memory.

1. `deploy` branch created from `dev` (`f0c3bc6`, then `8bdcdea`). CD run builds the artifact: success.
2. First attempt (`f0c3bc6`): migrations 0001–0011 applied to the empty `pawlink` database, then the smoke test on port 3001 answered 500 (`Cannot find package 'pg-<hash>'`). The script stopped before the switch and the live site (old prototype) still answered 200. Cause: the packaging script excluded `apps/web/.next/node_modules`. Fixed in PR #63 (also repoints links that do not resolve after a production-only install).
3. Second attempt (`8bdcdea`): checksum OK, install OK, migrations skipped (already applied), smoke test OK, `current` switched from the legacy checkout, pm2 `pawlink` restarted, port 3000 served `8bdcdea…`.
4. Seed: `seeded 24 pets and 5 accounts` (password only in the host's `shared/pawlink.env`).
5. Over HTTPS: `/` 200, `/discover` 200 (pet cards present), `/sign-in` 200, `/register` 200, `/faq` 200, `/release.txt` = `8bdcdeaf7d742d91c3a07c3fba2c0b3c9abe1525`.

Not observed: a failed restart followed by the rollback; a browser click-through; matching (no model on the host: local Qwen is absent and Bedrock access for the instance role was not granted when this was written).

## Follow-up after review of #64 (2026-12-18)

`bash deploy/test-activate.sh` on the EC2 host shell (stub pm2/pnpm/curl, throwaway directory): 21 PASS, exit 0, after two script fixes. Before the fixes the same run showed: an empty `.next/node_modules` aborting the script, and a failed attempt overwriting `previous` so rerunning the older release was accepted. Nothing in this evidence contains a credential.

## Second review round on #64 (2026-12-18)

Three more failure paths were reproduced by the reviewer and added to `deploy/test-activate.sh` (37 was the figure written at the time; the reviewer counted 38 on that version): rollback restarting with the failed release's config; a release whose `release.txt` is right but whose home page answers 500 being reported as success; the saved pm2 list differing from the restored process. Run against the previous `activate.sh`, 12 of the checks fail; against the fixed one all pass. Stubs only: nothing on the live pm2 or the live site was changed.

## Third review round on #64 (2026-12-18)

The guard against deleting the active or previous release compared the text of `readlink`, so a trailing `/` on `PAWLINK_BASE` (or a relative link) defeated it, and the cleanup of old releases had the same flaw; both could delete the release in use or `previous`. Reproduced by the reviewer on Ubuntu, not on EC2. Fix: resolve the base once, compare directories with `-ef`, refuse or prune nothing when a link points nowhere. `deploy/test-activate.sh` now has 52 checks, all PASS on the EC2 host's shell (log counted: 52 PASS lines, exit 0); nine of the new checks fail on the previous script. Stubs only.

## Fourth review round on #64 (2026-12-18)

A relative `current` link (`releases/BBB`) was stored as is in `prev`; when pm2 had to start the process again, the rollback checked the config relative to the working directory and failed (current restored, nothing served). Reproduced by the reviewer on Ubuntu with stubs. Fix: `prev` is the absolute path from `readlink -e`, and the script stops before switching if `current` points nowhere. `deploy/test-activate.sh` has 56 checks, all PASS on the EC2 host's shell (log: 56 PASS lines, exit 0); the new relative-link checks fail on the previous script. Stubs only.
