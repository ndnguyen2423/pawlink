# PawLink

PawLink is a responsive web application for pet discovery, adoption, shelter intake, appointment coordination, and shelter-managed pet records. Start with the [PawLink project specification](docs/requirements/current/PawLink-Project-Specification.md) for workflows, use cases, acceptance criteria and the current PA scope.

## Workspace

```text
apps/
  web/                         # Full-stack Next.js application
    src/
      app/                     # App Router pages and thin route adapters
      modules/                 # DDD bounded contexts and layers
      shared/                  # Truly cross-domain utilities
packages/
  ui/                          # Shared React UI package
  eslint-config/               # Shared ESLint configuration
  typescript-config/           # Shared TypeScript configuration
src/                           # OpenSpec project root required by PA2
docs/                          # Product docs and PA submissions
docker-compose.yml             # Local PostgreSQL
```

The web app is a modular monolith. Its bounded contexts are `identity`, `shelter`, `pet`, `adoption`, `intake`, `appointment`, and `matching`. Each context owns its domain rules, application use cases, and infrastructure adapters. Next.js routes remain thin; domain code must not depend on React, Next.js, or PostgreSQL. Cross-domain behavior uses explicit contracts rather than another module's internal implementation.

## Prerequisites

- Node.js 24 (`.nvmrc` records the team baseline).
- pnpm 10.32.1, pinned in `package.json`.
- Docker with the Compose plugin.
- OpenSpec CLI 1.7.0 (`npm install -g @fission-ai/openspec@1.7.0`).
- Claude Code or Codex CLI with OpenSpec skills supplied by team tooling.

## Run locally

```sh
pnpm install
cp .env.example .env
pnpm db:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open `http://localhost:3000` and try Discover at `/discover`. Use `pnpm db:down` to stop PostgreSQL. The database container is for local development only. There is no ORM: the web app talks to PostgreSQL through `pg` with parameterized SQL, and schema changes are numbered files in `apps/web/db/migrations/`. `pnpm db:seed` replaces the development tables with fictional shelters and pets (all listing and availability states), so run it only against a local database. The repo-level `.env` is read by the scripts and by Next.js.

### Local accounts (adoption and sign-in)

`pnpm db:seed` also creates six fictional accounts, all with the password set in `SEED_PASSWORD` in your local `.env` (copied from `.env.example`; it is a local development value and never a real credential):

| Account | Role | Scope |
| --- | --- | --- |
| `u1@example.test`, `u2@example.test` | User | Their own requests only |
| `staff-a@example.test`, `staff-b@example.test` | Shelter Staff | Shelter S1 (Trạm cứu hộ Nắng Mai) |
| `staff-c@example.test` | Shelter Staff | Shelter S2 (Trạm cứu hộ Hẻm Liễu) |
| `admin@example.test` | Admin | The administrator area at `/admin` (all users and shelters) |

`pnpm db:seed` also adds two simulated intake requests (`e1000000-0000-4000-8000-000000000001` and `...0002`) in Accepted for Handover for U1 in S1. They are labelled as simulated in the interface, because the intake submission and review workflow is not built yet. Use them for the Intake Handover and receipt demo at `/me/intake` (U1) and `/staff/intake` (Staff A).

The demo pet is Mochi in S1 (`/pets/00000000-0000-4000-8000-000000000007`). Passwords are hashed with Node's built-in scrypt and sessions are rows in PostgreSQL, so no authentication library or provider is used. Staff accounts and their shelter memberships come only from the seed; registration creates the User role only.

Tests (Vitest) include integration tests that need the local database (`pnpm db:up`). They use a throwaway schema and never touch the development tables:

```sh
pnpm test
```

Common commands:

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Run the web app in development mode |
| `pnpm build` | Build workspace packages and the web app |
| `pnpm lint` | Lint workspace packages |
| `pnpm typecheck` | Type-check workspace packages |
| `pnpm format` | Format code and configuration files; Markdown is excluded |
| `pnpm format:check` | Check formatting for code and configuration files |
| `pnpm db:up` / `pnpm db:down` | Start or stop the local PostgreSQL service |
| `pnpm db:migrate` | Apply pending SQL migrations from `apps/web/db/migrations/` |
| `pnpm db:seed` | Replace local development data with fictional seed data |
| `pnpm test` | Run unit, component, and database integration tests |
| `pnpm --filter web probe:access` | Probe access control over HTTP against a running production server (`pnpm build`, then `pnpm --filter web start` on port 3100; set `PROBE_BASE_URL` otherwise). Plants temporary sessions for the seeded accounts and removes them |

Husky runs lint-staged before a commit. It lints staged JavaScript/TypeScript and formats supported code/config files; `.md` and `.mdx` files are intentionally excluded from formatting.

## Continuous integration

Pull requests to `dev` and `main` (and the merge queue) run five independent checks. Each one runs the same command you can run locally:

| Check (job name) | Workflow | Local command |
| --- | --- | --- |
| `PawLink lint` | `.github/workflows/lint.yml` | `pnpm lint` |
| `PawLink typecheck` | `.github/workflows/ci.yml` | `pnpm typecheck` |
| `PawLink format` | `.github/workflows/ci.yml` | `pnpm format:check` |
| `PawLink test` | `.github/workflows/ci.yml` | `pnpm db:up`, then `pnpm test` (needs `DATABASE_URL`) |
| `PawLink build` | `.github/workflows/ci.yml` | `pnpm build` (needs `DATABASE_URL`; an empty database is enough) |

The `test` and `build` jobs start a PostgreSQL service container with the public local defaults of `.env.example`; nothing in them is a secret. Soak runs (`SOAK_ROUNDS`), the access probe and the browser tests are not part of the pull request checks. A repository admin has to add the job names to the branch protection of `dev` and `main` for them to block a merge.

## Spec-driven development

OpenSpec lives under `src/openspec/` to keep PA2 planning artifacts in `/src`. It contains the project configuration, ratified constitution, main specifications, active changes, and archived changes. The CLI is pinned at 1.7.0 for the team:

```sh
npm install -g @fission-ai/openspec@1.7.0
openspec --version
cd src
openspec init --tools none
```

`--tools none` creates the shared OpenSpec project structure without adding agent skill copies to the workspace. Agent skills are provisioned separately by team tooling. Start Codex or Claude Code from `src/` so OpenSpec resolves the right project root, and grant access to the repository root for product edits with `codex --add-dir ..` or `claude --add-dir ..`.

Use the OpenSpec workflow: optional explore, propose, review or update artifacts, apply, sync accepted delta specs, and archive after implementation and checks. In Codex, invoke `$openspec-propose`, `$openspec-apply-change`, and other supplied `openspec-*` skills; in Claude Code use `/openspec-propose`, `/openspec-apply-change`, and matching skills. Review artifacts with the team before implementation and create an assigned Jira task before each activity.

After each archived change, append its AI usage record to `docs/AI-LOG.md`. This working log does not replace the PA AI Usage Notes appendix. The ratified constitution is at `src/openspec/constitution.md`; its OpenSpec workflow amendment is version 1.1.0, ratified 2026-11-03 and last amended 2026-11-06.

## Team and course workflow

- Create `feature/<JIRA-KEY>-<short-name>` or `chore/<JIRA-KEY>-<short-name>` branches from `dev`; use a reviewed pull request to merge into `dev`, then integrate reviewed work into `main`.
- Record project work in Jira with one assignee and truthful creation, assignment, and completion dates. A different team member reviews code before it merges into `dev`.
- Keep approved business workflows, permissions, statuses, privacy rules, and AI limits aligned with the shared requirements. Record and review any proposed change before implementing it.
- Keep academic submissions in English Markdown with Mermaid diagrams, section attribution, PDF exports, required `Changes.md` files, and AI usage records. Do not fabricate evidence or use AI to write an entire report. Understand, review, and test AI-assisted code.
- Never commit credentials. Use ignored `.env` files for local configuration and keep `.env.example` free of secrets.

See [`AGENTS.md`](AGENTS.md) for the repository-wide coding rules and [`CLAUDE.md`](CLAUDE.md) for Claude Code instructions.
