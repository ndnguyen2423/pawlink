## 1. Review and setup

- [ ] 1.1 Team review of the proposal, design and tasks; record who reviewed and when. Phase 2 (section 4) is not started until the open questions in design D7 are answered.
- [ ] 1.2 Jira tasks, one assignee each (Phat-Trinh), created on 2026-12-18: PAW-105 for sections 2 and 3 (CI gate) and PAW-106 for section 4 (deploy). Create `chore/PAW-105-ci-pipeline` and `chore/PAW-106-deploy-branch-cd` from the latest `dev` before code. This proposal's branch is `chore/PAW-105-ci-cd-proposal`.

## 2. CI gate (phase 1)

- [ ] 2.1 Reproduce first: on a clean checkout run `pnpm typecheck`, `pnpm format:check`, `pnpm test` with only `DATABASE_URL` set against a fresh PostgreSQL, and `pnpm build` with `DATABASE_URL` unset; record which of them need a database (design D3, D4).
- [ ] 2.2 Add `.github/workflows/ci.yml` with the jobs `typecheck`, `format`, `test` (PostgreSQL service container) and `build`, with the triggers, permissions, pinned actions and concurrency of design D2 to D5.
- [ ] 2.3 Prove each job fails for the right reason on a throwaway branch: a type error, a misformatted file, a failing test and a build error each fail only their own job; delete the branch afterwards and record the run links.
- [ ] 2.4 Prove the pull request from a fork or without secrets still runs the jobs (they use no secrets), and that `lint.yml` and its check name are unchanged.
- [ ] 2.5 Add a short CI section to `README.md`: the jobs, what they run, how to run the same checks locally.
- [ ] 2.6 Ask the repository owner to add the new job names to the branch protection of `dev` and `main`, and record the date it was done (a repository setting; not done by this change).

## 3. Verification of phase 1

- [ ] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm format:check` and `pnpm build` locally on the branch; run `openspec validate --all --strict --no-interactive` from `src/`. Report only what was observed.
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
