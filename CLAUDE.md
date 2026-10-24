@AGENTS.md

## Claude Code notes

- Agent skills are provisioned separately by team tooling. Do not expect or create workspace copies under `src/.claude/skills/` or `src/.agents/skills/`.
- Use the Spec Kit skill or commands supplied by the configured agent environment. Keep all project artifacts under `src/`, regardless of the agent's working directory.
- Give Claude access to the repository root before editing files under `apps/`, `packages/`, or `docs/`. If starting Claude from `src/`, use `claude --add-dir ..`.
- Invoke Spec Kit steps one at a time and review each generated artifact before continuing.
- Read the applicable feature spec, acceptance criteria, and bounded-context instructions before changing application code.
