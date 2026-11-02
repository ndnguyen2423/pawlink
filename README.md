# PawLink

PawLink is a responsive web application for pet discovery, adoption, shelter intake, appointment coordination, and shelter-managed pet records. Its approved business baseline is in [`docs/requirements/Luồng Đồ Án.md`](docs/requirements/Lu%E1%BB%93ng%20%C4%90%E1%BB%93%20%C3%81n.md).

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
src/                           # Spec Kit project root required by PA2
docs/                          # Product docs and PA submissions
docker-compose.yml             # Local PostgreSQL
```

The web app is a modular monolith. Its bounded contexts are `identity`, `shelter`, `pet`, `adoption`, `intake`, `appointment`, and `matching`. Each context owns its domain rules, application use cases, and infrastructure adapters. Next.js routes remain thin; domain code must not depend on React, Next.js, or PostgreSQL. Cross-domain behavior uses explicit contracts rather than another module's internal implementation.

## Prerequisites

- Node.js 24 (`.nvmrc` records the team baseline).
- pnpm 10.32.1, pinned in `package.json`.
- Docker with the Compose plugin.
- Python 3.11+ and `uv` for the Spec Kit CLI.
- Claude Code or Codex CLI for Spec Kit workflows.

## Run locally

```sh
pnpm install
cp .env.example .env
pnpm db:up
pnpm dev
```

Open `http://localhost:3000`. Use `pnpm db:down` to stop PostgreSQL. The database container is for local development; the scaffold does not yet include an ORM, schema, or persistence adapter.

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

Husky runs lint-staged before a commit. It lints staged JavaScript/TypeScript and formats supported code/config files; `.md` and `.mdx` files are intentionally excluded from formatting.

## Spec-driven development

The Spec Kit project root is the repository's `src/` directory to meet the PA2 artifact-location requirement. Keep the shared constitution at `src/.specify/memory/constitution.md` and feature specifications and related artifacts under `src/specs/`.

Install the pinned CLI and check the local setup:

```sh
uv tool install --force specify-cli==1.2.6
cd src
specify check
```

Spec Kit's agent skills are provisioned per user, not stored in this repository. From the repository root, install the pinned Codex and Claude Code skills into your user profile with:

```sh
node scripts/install-speckit-skills.mjs
```

Use `--agent codex` or `--agent claude` to install only one integration. The script generates skills through the pinned official Spec Kit CLI. Codex loads user skills from `~/.agents/skills`; Claude Code loads them from `~/.claude/skills` ([Codex](https://developers.openai.com/codex/skills), [Claude Code](https://code.claude.com/docs/en/skills)). Start either agent in `src/` so the Spec Kit skills resolve the correct `.specify` project root, and add the repository root for product edits: run `codex --add-dir ..` or `claude --add-dir ..` from `src/`.

Review and ratify the constitution draft with the team before the first feature. Then use the full feature workflow: specify, clarify, plan, checklist, tasks, analyze, implement, and converge. Review the generated artifacts with the team before implementation. Jira remains the canonical task tracker; create and assign each task to exactly one member before work begins.

## Team and course workflow

- Create `feature/<JIRA-KEY>-<short-name>` or `chore/<JIRA-KEY>-<short-name>` branches from `dev`; use a reviewed pull request to merge into `dev`, then integrate reviewed work into `main`.
- Record project work in Jira with one assignee and truthful creation, assignment, and completion dates. A different team member reviews code before it merges into `dev`.
- Keep approved business workflows, permissions, statuses, privacy rules, and AI limits aligned with the shared requirements. Record and review any proposed change before implementing it.
- Keep academic submissions in English Markdown with Mermaid diagrams, section attribution, PDF exports, required `Changes.md` files, and AI usage records. Do not fabricate evidence or use AI to write an entire report. Understand, review, and test AI-assisted code.
- Never commit credentials. Use ignored `.env` files for local configuration and keep `.env.example` free of secrets.

See [`AGENTS.md`](AGENTS.md) for the repository-wide coding rules and [`CLAUDE.md`](CLAUDE.md) for Claude Code instructions.
