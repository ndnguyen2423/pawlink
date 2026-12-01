# PawLink repository instructions

These instructions apply across the repository. Follow the generated Turborepo guidance above when changing Turbo configuration or commands.

## Product and specification authority

- Use the [PawLink project specification](docs/requirements/current/PawLink-Project-Specification.md) for current team work. It consolidates approved rules and distinguishes proposals that need review.

- Treat [`docs/requirements/Luồng Đồ Án.md`](docs/requirements/Lu%E1%BB%93ng%20%C4%90%E1%BB%93%20%C3%81n.md) as the approved business baseline. Do not change a workflow, permission, status transition, privacy rule, handover rule, or AI limitation in code without first recording the reason and impact, updating the affected requirements and acceptance criteria, and getting team review.
- Use OpenSpec for product features. Its project root is `src/openspec/`; keep the project config, constitution, active changes, main specs, and archived changes there. Start agents from `src/` so OpenSpec resolves the right project root. Agent skills are provisioned separately by team tooling; do not copy skills into this workspace or require `.claude/skills/` or `.agents/skills/` here. Give agents access to the repository root for source edits (for example, `codex --add-dir ..` or `claude --add-dir ..` when started from `src/`).
- The PawLink constitution is ratified. Its workflow was amended for OpenSpec after team review and versioned as 1.1.0. Keep its ratification date fixed; future amendments must follow the constitution's governance rules. Do not change its ratification status or date.
- Use the OpenSpec workflow for each feature: optional explore, propose, review or update artifacts, apply, sync accepted delta specs, and archive after implementation and checks. In Codex use the supplied skills such as `$openspec-explore`, `$openspec-propose`, `$openspec-update-change`, `$openspec-apply-change`, `$openspec-sync-specs`, and `$openspec-archive-change`; use the syntax provided by other agents. Review the proposal, delta specs, design, and tasks with the team before implementation. Jira remains the canonical task tracker; every activity must have exactly one assignee and be created and assigned before work starts.
- Do not implement a feature when its behavior, permissions, or acceptance criteria conflict with the approved requirements. Raise the conflict and update the specification before coding.

## Architecture and boundaries

- This is one pnpm/Turborepo workspace with one full-stack Next.js app at `apps/web`; `docs/` is project documentation, not a second application.
- Keep the app as a modular monolith. The bounded contexts are:
  - `identity`: user identity, staff membership, and access policy.
  - `shelter`: shelter profiles, contact details, and published policies.
  - `pet`: internal pet records, availability, and public listings.
  - `adoption`: applications, reviews, reservations, and waitlists.
  - `intake`: owner-surrender/found-animal requests and receipt confirmation.
  - `appointment`: visit and handover proposals, transitions, and history.
  - `matching`: criteria interpretation, eligible candidates, ranking, and grounded explanations.
- Each context is organized into `domain`, `application`, and `infrastructure`. Domain code owns business rules and stays independent of Next.js, React, and database libraries. Application code coordinates use cases and ports; infrastructure implements adapters. Routes and Server Actions are thin entry points into application use cases.
- A context may expose stable contracts and identifiers to other contexts. Do not import another context's internal implementation. Keep `shared` limited to genuinely generic cross-domain code; do not put business concepts there.
- Keep shared UI and tooling in `packages/`. Do not add another app, service, ORM, database schema, or external provider until a reviewed feature spec needs it. PostgreSQL is currently local development infrastructure only.

## PawLink invariants

- Enforce authentication, ownership, and shelter scope on the server, not only in the UI.
- Public discovery and matching return a pet only when its listing is `Published` and its availability is `Available`; direct URLs and backend queries obey the same rule.
- Users see only their own requests. Staff can access only data belonging to their authorized shelter.
- Adoption reservation/waitlist changes must be consistent under concurrent requests. Appointment cancellation or no-show does not itself terminate a request.
- An intake request becomes `Received`, and creates or activates a pet record, only after staff confirms physical handover. Adoption becomes `Completed` only after staff confirms the real handover.
- AI matching uses recorded facts, identifies missing attributes, handles service/invalid-output failures, and never makes adoption decisions. Do not send unnecessary personal information to an LLM.
- Validate all untrusted inputs and protect secrets. Never commit credentials or real user-sensitive data.

## Team, PA, and AI usage rules

- Use `feature/<JIRA-KEY>-<short-name>` and `chore/<JIRA-KEY>-<short-name>` branches from `dev`. A different member reviews each change before it merges into `dev`; merge integrated work into `main` only after checks and review.
- Jira is required for coding, documentation, testing, setup, and self-training. Each task has exactly one assignee, actual creation/assignment dates, and an actual completion date. Never invent task history, meeting minutes, test results, screenshots, or evidence.
- Course deliverables are written in English Markdown; diagrams use Mermaid. Each report/document section identifies who performed, reviewed, and edited it. Submit Markdown sources and PDFs; PA3 onward uses one `Changes.md` per submission where required. Keep OpenSpec-derived acceptance and test scenarios with the relevant change and review/refine them for PA5.
- Follow the course AI usage policy: keep the tool/model/version/platform, local access date and time with timezone, prompt or durable transcript reference, purpose, affected content, student edits, validation, and supporting history for the required AI usage report. Capture details during the work so prompts and evidence are not lost. After each OpenSpec archive, append that change's complete record to `docs/AI-LOG.md`; this log does not replace the AI Usage Notes appendix in the PA submission. If exact metadata is unavailable, mark it unknown and ask the user rather than guessing. Do not use AI to write an entire report or fabricate results. Students must understand and validate AI-assisted code before submission.
- Markdown is intentionally excluded from Prettier and Husky formatting. Preserve document content and layout; make requested Markdown edits directly and review the diff.

## Commands and verification

- Use Node.js 24 and pnpm 10.32.1. Install with `pnpm install`.
- `pnpm dev` runs the web app; `pnpm build`, `pnpm lint`, and `pnpm typecheck` run workspace checks.
- `pnpm db:up` and `pnpm db:down` start/stop local PostgreSQL without deleting its volume.
- `pnpm format` and `pnpm format:check` apply only to supported code/config files, never `.md` or `.mdx`.
- When changing a feature, derive checks from its acceptance criteria and cover relevant permissions, state transitions, privacy boundaries, and failure paths. Do not claim a check passed unless it was run.

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
