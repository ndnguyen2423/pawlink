## 1. Review and setup

- [ ] 1.1 Team review of the proposal, design and tasks; record who reviewed and when. Phase 2 (section 4) is not started until the open questions in design D7 are answered.
  - Not ticked: the user reported on 2026-12-18 that all proposals are approved, but no review of PR #52 is recorded on GitHub. Tick it when the review is on the PR (who and when).
- [x] 1.2 Jira tasks, one assignee each (Phat-Trinh), created on 2026-12-18: PAW-105 for sections 2 and 3 (CI gate) and PAW-106 for section 4 (deploy). Create `chore/PAW-105-ci-pipeline` and `chore/PAW-106-deploy-branch-cd` from the latest `dev` before code. This proposal's branch is `chore/PAW-105-ci-cd-proposal`.
  - Branch `chore/PAW-105-ci-pipeline` was cut from `origin/dev` `9993052` on 2026-12-18. The branch for PAW-106 is not created yet.

## 2. CI gate (phase 1)

- [x] 2.1 Reproduce first: on a clean checkout run `pnpm typecheck`, `pnpm format:check`, `pnpm test` with only `DATABASE_URL` set against a fresh PostgreSQL, and `pnpm build` with `DATABASE_URL` unset; record which of them need a database (design D3, D4).
  - Result: the build needs a reachable `DATABASE_URL` (an empty database is enough), so the build job also gets the service container (design D4 corrected). See the evidence README.
- [x] 2.2 Add `.github/workflows/ci.yml` with the jobs `typecheck`, `format`, `test` (PostgreSQL service container) and `build`, with the triggers, permissions, pinned actions and concurrency of design D2 to D5.
- [x] 2.3 Prove each job fails for the right reason on a throwaway branch: a type error, a misformatted file, a failing test and a build error each fail only their own job; delete the branch afterwards and record the run links.
  - Throwaway draft PRs #57 to #60, closed and deleted; a type error also fails the build job. Run links are in the evidence README.
- [ ] 2.4 Prove the pull request from a fork or without secrets still runs the jobs (they use no secrets), and that `lint.yml` and its check name are unchanged.
  - Partly done: `ci.yml` uses no secrets and `lint.yml` is unchanged (observed). A run from a fork was not possible (private repository, no fork) and is not claimed.
- [x] 2.5 Add a short CI section to `README.md`: the jobs, what they run, how to run the same checks locally.
- [ ] 2.6 Ask the repository owner to add the new job names to the branch protection of `dev` and `main`, and record the date it was done (a repository setting; not done by this change).
  - Open: needs a repository admin (the owner). The author has write access only.

## 3. Verification of phase 1

- [x] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm format:check` and `pnpm build` locally on the branch; run `openspec validate --all --strict --no-interactive` from `src/`. Report only what was observed.
  - Local `pnpm lint`, `typecheck`, `format:check` and `build` succeeded; CI was green on #56. Not run: soak and probe (not part of this phase).
- [ ] 3.2 Open the PR to `dev` with the role, three manual steps (a green pull request, a red pull request caused by a type error, and the README instructions followed on a clean checkout), the run links and the shared files changed (`README.md`, `.github/workflows/`). A different member reviews it.

## 4. Deploy from the `deploy` branch (phase 2, blocked until D7 is answered)

- [ ] 4.1 Get the team to confirm the answers recorded in D7 (self-hosted runner, private seed password), answer the open questions there, and confirm the `deploy` branch policy. Nothing below starts before this.
- [ ] 4.2 A repository admin creates the `deploy` branch from `dev`, protects it (pull request and review required, no direct push), creates the GitHub environment `production`, and registers the self-hosted runner `pawlink-deploy` on the host. The host's `.env` with the private `SEED_PASSWORD` is created on the host by its owner. The assistant never reads, creates or stores a credential.
- [ ] 4.3 Add `scripts/deploy.sh` (fetch, install, build, migrate, restart, health check of `https://pawlink.opuslace.dev/`; refuses to seed with the public default password) and run it by hand on the host with the owner, recording the real output.
- [ ] 4.4 Add `.github/workflows/cd.yml` with the trigger, gate job, `production` environment and concurrency of design D6. Prove that a push to `dev`, `main` or a pull request does not deploy, and that a failed gate or a failed health check leaves the previous build running.
- [ ] 4.5 Confirm no secret or `.env` appears in the repository, the workflow logs or the job summary; record how that was checked.
- [ ] 4.6 Open the PR with role, three manual steps (merge `dev` into `deploy`, watch the run, open the site over HTTPS), run links and shared files. A different member reviews it.

## 5. Archive

- [ ] 5.1 After review: archive the change (it has `skip_specs`, so there is nothing to sync) and append the AI-LOG record.

## 6. Deploy as built (design D9)

- [x] 6.1 `cd.yml` (build and artifact on push to `deploy`), `deploy/package-release.sh`, `deploy/activate.sh`, `deploy/deploy-ec2.sh`, `deploy/ecosystem.config.cjs`; PRs #62 and #63.
- [x] 6.2 First deploy to `https://pawlink.opuslace.dev/` from commit `8bdcdea`, database migrated and seeded with a host-only password. Evidence: `docs/PA submission/PA5-2026/evidence/ci-cd-pipeline/03-first-deploy.md`.
- [x] 6.3a Rollback branches (pm2 command fails; pm2 accepted but not serving; legacy first deploy; rerun of active or previous sha) exercised with stubs by `deploy/test-activate.sh`: 56/56 on 2026-12-18 (an earlier text said 37; the run printed 38, the reviewer's count, and the log of this run has 52 PASS lines), including (review of #64, second round) rollback with the restored release's own config, a 500 home page not counted as success, and the saved pm2 list equal to the running one; third round: the protection and the cleanup compare directories (`-ef`) after resolving the base path, so a trailing slash or a relative link no longer defeats them; fourth round: the release in use is stored as an absolute path, so a relative `current` link is restored correctly. Found and fixed script bugs on the way (`previous` overwritten by a failed attempt; an empty `.next/node_modules` treated as unresolved). Against the previous script 12 of the new checks fail, so they detect the bugs.
- [ ] 6.3b Rollback on the real pm2 with a real failing release, and automatic deploy on push: not exercised / not built (needs an admin). PAW-106 stays open until D6/D7 evidence and the Jira record are complete.
- [ ] 6.4 Branch protection on `deploy`, `dev` and `main` (repository admin).
