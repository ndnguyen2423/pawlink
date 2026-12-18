@AGENTS.md

## Claude Code notes

- Agent skills are provisioned separately by team tooling. Do not expect or create workspace copies under `src/.claude/skills/` or `src/.agents/skills/`.
- Use OpenSpec skills supplied by the configured agent environment. Keep project planning artifacts under `src/openspec/`.
- Start Claude Code from `src/` so OpenSpec resolves `src/openspec`; use `claude --add-dir ..` to add the repository root before editing files under `apps/`, `packages/`, or `docs/`.
- Use `/openspec-explore` when requirements need exploration, then `/openspec-propose`; review the generated proposal, specs, design, and tasks with the team. Use `/openspec-update-change` for planning revisions, `/openspec-apply-change` for implementation, `/openspec-sync-specs` when syncing accepted requirements, and `/openspec-archive-change` after implementation and checks.
- Read the applicable feature spec, acceptance criteria, and bounded-context instructions before changing application code.
- After every OpenSpec archive, append the change's AI usage record to `../docs/AI-LOG.md` (or `docs/AI-LOG.md` from the repository root) as required by `AGENTS.md`. Capture model/tool/version, local date and time with timezone, prompts or transcript reference, affected content, student edits, validation, and evidence; mark unavailable details `Unknown` instead of guessing.
