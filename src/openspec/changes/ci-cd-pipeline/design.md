## Context

Facts checked in the repository at `dev` `ecc8acd`:

- One workflow exists: `.github/workflows/lint.yml`, job "PawLink lint", on pull requests to `dev` and `main` and in the merge queue. Actions are pinned by commit SHA, `permissions: contents: read`, `persist-credentials: false`, pnpm is installed from the `packageManager` field with `--ignore-scripts`, Node is 24. The new workflows follow the same conventions.
- Root scripts: `pnpm typecheck` (`next typegen && tsc --noEmit`), `pnpm format:check`, `pnpm test` (vitest in `apps/web`), `pnpm build`. `test:e2e` needs Playwright and a build and is out of scope.
- Integration tests call `createTestDatabase` (`apps/web/src/test-support/test-database.ts`): they need only `DATABASE_URL` pointing to a PostgreSQL server; each test file creates and drops its own throwaway schema and applies every migration itself. No `db:migrate` or `db:seed` step is needed for the unit and integration tests. The access probe (`probe:access`) does need a migrated and seeded database and a running server.
- The local database image is `postgres:18.6-alpine3.24` (`docker-compose.yml`). `.env.example` holds the local, non-secret defaults.
- The PA4 deployment design records that there was no cloud deployment and no TLS at that time; NFR-05 requires HTTPS for deployed traffic. The AI matching feature calls a local llama.cpp server with Qwen3 4B on `127.0.0.1:18082` (`modules/matching/infrastructure/local-model.ts`; PA5 `Minh/Deployment.md`). Facts about the EC2 host (`ssh aws`, `/srv/host/pawlink/`, domain `pawlink.opuslace.dev` through a Cloudflare tunnel) were given by the owner and have not been checked from this repository.

## Goals / Non-Goals

**Goals:**
- A pull request cannot merge with a type error, format drift, a failing test or a failing production build, and each check has its own named job so a reviewer sees which one failed.
- The checks run on the same Node and pnpm versions as local development, with the same database image.
- A push to `deploy`, and only that, updates `https://pawlink.opuslace.dev/` on the EC2 host, after the same checks as a pull request.

**Non-Goals:**
- Scaling, infrastructure as code, containers, the AI provider swap (D8).
- Running soak (`SOAK_ROUNDS=50`), the access probe or Playwright on every pull request.
- Any change to the lint workflow or to application code in phase 1.

## Decisions

### D1. A separate `ci.yml`, `lint.yml` untouched
The branch rules may already require the check "PawLink lint". Renaming or merging that job would silently drop the requirement. `ci.yml` adds jobs next to it, so the old check keeps working while the new ones are added to branch protection.

### D2. Four jobs, run in parallel
`typecheck`, `format`, `test`, `build`, each independent, a 15 minute timeout and the same setup steps as `lint.yml` (checkout, Node 24, pnpm from `packageManager`, `pnpm install --frozen-lockfile --ignore-scripts`). Parallel jobs repeat the install but give a clearer failure and a shorter wall time than one long job. The shared setup is a local composite action `.github/actions/setup/action.yml` only if the four copies prove noisy; otherwise they stay inline like `lint.yml`.

### D3. The test job uses a PostgreSQL service container
`services.postgres` with image `postgres:18.6-alpine3.24`, the same health check as `docker-compose.yml`, and `DATABASE_URL=postgresql://pawlink:pawlink_local_dev@localhost:5432/pawlink`. These values are the public local defaults of `.env.example`, not secrets, and the container exists only inside the job. `pnpm test` then runs unchanged. Alternative considered: run `pnpm db:up` (Docker Compose) on the runner; rejected because the service container is the native way and needs no extra tooling.

### D4. The build job needs a database connection, not data
Checked on 2026-12-18: `pnpm build` with no `DATABASE_URL` fails while prerendering `/` ("DATABASE_URL is not set."); with `DATABASE_URL` pointing to an empty PostgreSQL database it succeeds, and it also succeeds after migrations without a seed. The build job therefore gets the same service container as the test job (D3) and no migration or seed step.

### D5. Triggers and concurrency
`pull_request` to `dev` and `main`, and `merge_group`, as in `lint.yml`; concurrency group per pull request with `cancel-in-progress`. No `pull_request_target`, no secrets in phase 1, so a fork cannot reach a secret.

### D6. Phase 2: deploy only from the `deploy` branch
- **Branch.** `deploy` is created from `dev` and updated only by a reviewed pull request from `dev` (or by a fast-forward merge of an already green `dev`). Direct pushes are blocked by branch protection.
- **Trigger.** `cd.yml` runs on `push` to `deploy` only, with `concurrency: group: deploy, cancel-in-progress: false` so two deploys never overlap. It never runs for pull requests, so a fork cannot reach the secrets.
- **Gate first.** A first job repeats typecheck, format, test and build on the pushed commit; the deploy job `needs` it and uses the GitHub environment `production`, which the owner may protect with a required reviewer.
- **Runner.** The deploy job runs on a self-hosted runner installed on the EC2 host and labelled `pawlink-deploy`, so no SSH port is opened to GitHub and no SSH key is stored. Only `cd.yml` may use this label, and only on push to `deploy`; no pull request job runs on it. The runner is registered by a repository admin, runs as an unprivileged user that owns `/srv/host/pawlink/`, and is removed if the repository ever becomes public or accepts forks (a self-hosted runner executes whatever the workflow says).
- **Deploy.** On the runner, in `/srv/host/pawlink/`: fetch the pushed commit, install with `pnpm install --frozen-lockfile`, build, run the pending migrations, restart the application, then check that `https://pawlink.opuslace.dev/` answers. A failed check fails the job and leaves the previous build running.
- **Secrets.** The runner uses the host's own environment (the server's `.env`, kept outside the repository and outside the job logs), not the owner's local AWS profile. Anything else the job needs is a secret of the protected `production` environment. The repository, the logs and the job output must never contain a key, a password or `.env`; the workflow does not echo them.
- **Public address and HTTPS.** `https://pawlink.opuslace.dev/` is served by `cloudflared` on the host; TLS ends at Cloudflare, which satisfies NFR-05 for traffic from the browser to Cloudflare. The hop from `cloudflared` to the application stays on the loopback of the host (HTTP on port 3000), as the PA4 deployment design already describes for local traffic.
- **Alternative considered:** a container image in GitHub Container Registry (the first draft). Dropped because the target host and the domain are fixed and a registry and Dockerfile would add a provider and a build path nobody asked for.

### D7. Decisions given by the owner and questions still open
Decided on 2026-12-18 (owner's answers in chat, to be confirmed by the team):
- Access is by a self-hosted runner on the EC2 host (D6).
- The demo data is seeded, with a `SEED_PASSWORD` that exists only in the host's `.env` and never in the repository, a pull request or a log. The seed script must refuse the public local default when it runs against the deployed database (a check to add in the deploy script, not a change to the seed).

Still open:
- How the application is kept running on the host (process manager or service) and under which user.
- Where PostgreSQL runs, which database and user it uses, and who may run a destructive migration by hand (D6 runs pending migrations automatically).
- Whether the team agree that `deploy` is fed from `dev`, who may merge into it, and how it relates to `main` for the course submission.
- Who administers the repository settings. The user working on this change has write access only; creating the `deploy` branch protection, the `production` environment and the runner registration needs a repository admin (the repository owner).

### D9. Deploy as built on 2026-12-18 (replaces the runner and on-host build parts of D6)
Registering a runner, secrets and branch protection need a repository admin; the author has write access only, so the first deploy is run by a person with the owner's AWS profile. What was built answers the review of PR #52:
- **Build once, off the host.** `cd.yml` runs on push to `deploy`, builds that exact commit on a GitHub-hosted runner and keeps `pawlink-<sha>.tar.gz` with its checksum as an artifact. The 2 GB host (no swap) never builds. `apps/web/public/release.txt` carries the commit, so the served commit can be read from the running site.
- **Where things run on the host (D7 answers).** PostgreSQL: the existing container `pawlink-postgres-1` on `127.0.0.1:5432`, database `pawlink`, settings in `shared/pawlink.env` (outside the repository). Keep-alive: pm2 process `pawlink` under user `ttpemc`, port 3000, `max_memory_restart` 512M, in front of it `cloudflared`. Merge rights to `deploy`: still to be set by an admin (branch protection skipped for now by the owner's instruction).
- **Known-good version kept separately.** `releases/<sha>/` per release, `current` and `previous` symlinks, the last four releases kept. `previous` moves only after the new release is confirmed serving, so a failed attempt never overwrites the last known-good link. One deploy at a time (`flock` on `.deploy.lock`). Rerunning the sha that is `current` or `previous` is refused, because the script deletes and rebuilds a release directory before installing and a failed install would otherwise destroy the version in use.
- **Checks before and after.** `activate.sh` verifies the checksum, installs production dependencies, runs the additive migrations, starts the new build on spare port 3001 and requires it to answer 200 and to serve its own sha, and only then switches `current` and restarts pm2. Success means the main port serves the new sha AND the home page answers HTTP 200; only then are `previous` moved and the pm2 list saved (`pm2 save`, reported as an error if it fails, so the saved list is the one that serves). Failures after the switch all go to one rollback: pm2 refusing the command, and pm2 accepting it while the sha or the home page is wrong. The rollback restores `previous`, restarts, and requires the old sha and HTTP 200 on the main port; whenever a process has to be started again it uses the config of the release being restored (never the failed one), syntax-checked before the running process is deleted. On the first deploy it restores the legacy checkout process (`$base/ecosystem.config.cjs`) and requires HTTP 200 (no `release.txt` there), then saves the list. If the rollback itself fails, the script says so and prints the manual commands. Limits: the migrations are not undone; a deploy stopped by a signal between the switch and the check is not rolled back automatically.
- **Migrations.** Only additive migrations may be auto-applied, because the rollback does not undo them.
- **Tested and not tested.** `deploy/test-activate.sh` runs `activate.sh` on Linux with a stubbed pm2 (it follows the config it is given and keeps a saved list), pnpm and curl in a throwaway directory (52 checks): first and second deploy, pm2 command failure, pm2 accepted but never serving, a new config that does not parse with no running process, the right sha with a 500 home page, a failed first deploy restoring the legacy process, the saved list equal to the running state after each case, a failing `pm2 save`, and reruns of the active or previous sha. Run on the EC2 host's shell and on Ubuntu by the reviewer, not against the live pm2. Not done: a failed restart on the real pm2 and the real site, automatic deploy on push (needs a secret or runner, admin).

### D8. AI provider (Bedrock) is out of this change
The matching adapter has a fixed loopback destination and sends no credentials, and the PA5 diagrams (C4 and deployment) show the local Qwen3 4B server. Sonnet 4.6 on Bedrock needs AWS credentials at runtime, a call to an external service, a review of what personal data may be sent (`AGENTS.md`: do not send unnecessary personal information to an LLM), and an update of those diagrams. It therefore gets its own OpenSpec change, `bedrock-matching-model`, which can reuse the `production` environment created here. Until it is approved and merged, the deployed site keeps the "unavailable" behavior of matching when no model server answers.

## Risks / Trade-offs

- **Longer pull request feedback.** The test job takes about as long as the local suite (a few minutes). Mitigation: parallel jobs; soak and probe stay out of the pull request path.
- **Flaky timing tests.** One repeated-round test timed out once on a merged tree during PA5 (now 60 s). A slow shared runner could expose others. Mitigation: record the first failures honestly and fix the test, do not retry blindly or skip.
- **Required checks are a repository setting.** The workflows alone do not block a merge; the owner must add the new job names to branch protection. This is a task for the owner, not something the change can do.
- **Pinned action SHAs go stale.** They must be updated by hand or by Dependabot; the SHAs in `lint.yml` are reused to keep one set.
- **A public site with seeded data.** Deploying to a public domain exposes whatever is in the database. Seeded accounts are acceptable only with the private `SEED_PASSWORD` of D7. The first deploy is run by hand with the owner watching.
- **A self-hosted runner trusts the workflow.** Anyone who can push to `deploy` can run code on the host. Branch protection and the `production` environment reviewer are therefore part of the design, not an extra.
- **Deploy from `dev` skips `main`.** See the branch policy in the proposal.
