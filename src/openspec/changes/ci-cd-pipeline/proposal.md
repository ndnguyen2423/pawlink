## Why

Today only `pnpm lint` runs on pull requests (`.github/workflows/lint.yml`). Type errors, format drift, failing tests and a broken production build reach `dev` and `main` unless a reviewer runs them locally. During PA5 this happened: a merged branch left a `proposeNewTime` call that no longer type-checked (TS2554), and a repeated-round test only timed out on the merged tree. Nothing builds a release from `main`, so what is demonstrated cannot be tied to a commit.

## What Changes

- **CI gate (phase 1).** A new workflow `.github/workflows/ci.yml` runs on pull requests to `dev` and `main` and in the merge queue: type check, format check, the web test suite against a PostgreSQL service container, and the production build. `lint.yml` stays unchanged, so the existing required check "PawLink lint" keeps its name.
- **CD to EC2 from a `deploy` branch (phase 2).** A new long-lived branch `deploy` is merged from `dev` by a reviewed pull request. A workflow `cd.yml` runs only on a push to `deploy` (never on `dev`, `main` or pull requests), repeats the gate, then deploys to the EC2 host reached as `ssh aws`, in `/srv/host/pawlink/`. The site is served at `https://pawlink.opuslace.dev/` through a Cloudflare tunnel (`cloudflared`), which also provides HTTPS (NFR-05).
- **Credentials stay out of the repository.** The AWS and SSH credentials are the owner's, held locally and on the server; the workflow reads only secrets stored in a protected GitHub environment `production`. The repository never contains a key, token or `.env`.
- **AI provider is a separate change.** The matching feature uses a local Qwen3 4B model (llama.cpp on `127.0.0.1:18082`, adapter `modules/matching/infrastructure/local-model.ts`). Moving it to Claude Sonnet 4.6 on Amazon Bedrock changes an external provider, a privacy boundary and the PA5 diagrams, so it is proposed as its own change (`bedrock-matching-model`, see Impact) and not folded into CI/CD. This change only reserves the runtime settings the deployment will need.
- No application behavior, permission, status transition, privacy rule or AI limit changes.

## Capabilities

### New Capabilities
<!-- None: this is tooling. The change sets skip_specs: true; no product requirement is added or modified. -->

### Modified Capabilities
<!-- None. -->

## Impact

- **Files:** new `.github/workflows/ci.yml` (phase 1) and `.github/workflows/cd.yml` (phase 2); a deploy script kept in the repository (for example `scripts/deploy.sh`, no secrets); `README.md` gets a short CI/CD section. Branch protection on `dev`, `main` and `deploy`, the `production` environment and its secrets are repository settings done by the owner, not by code.
- **Bounded contexts:** none.
- **External services:** GitHub Actions (already used), AWS EC2 and Cloudflare Tunnel (the deployment target the owner has already set up). Bedrock belongs to the separate AI-provider change.
- **Branch policy:** `AGENTS.md` says integrated work reaches `main` only after checks and review. A `deploy` branch fed from `dev` bypasses `main`; the team must agree that `deploy`, not `main`, is what the demo runs, and who may merge into it.
- **Constitution and AGENTS.md:** a new hosting target is an external provider, so phase 2 needs team review of this proposal before implementation. Phase 1 needs none beyond normal review.
- **Non-goals:** moving the AI model to Bedrock (separate change), containers or a registry, scaling, infrastructure as code, running soak or the access probe on every pull request, browser end-to-end tests in CI, changing the lint workflow.
