@AGENTS.md

## Claude Code notes

- Agent skills are provisioned separately by team tooling. Do not expect or create workspace copies under `src/.claude/skills/` or `src/.agents/skills/`.
- Use the Spec Kit skill or commands supplied by the configured agent environment. Keep all project artifacts under `src/`, regardless of the agent's working directory.
- Start Claude Code from `src/` for Spec Kit work so skills resolve `src/.specify`; use `claude --add-dir ..` to add the repository root before editing files under `apps/`, `packages/`, or `docs/`.
- Invoke `/speckit-specify`, `/speckit-clarify`, `/speckit-plan`, `/speckit-checklist`, `/speckit-tasks`, `/speckit-analyze`, `/speckit-implement`, and `/speckit-converge` one at a time; review each generated artifact before continuing.
- Read the applicable feature spec, acceptance criteria, and bounded-context instructions before changing application code.
- For every feature implementation, complete the Spec Kit workflow through `/speckit-converge`, then append the feature's AI usage record to `../docs/AI-LOG.md` (or `docs/AI-LOG.md` when working from the repository root) as required by `AGENTS.md`. Capture model/tool/version, local date and time with timezone, prompts or transcript reference, affected content, student edits, validation, and evidence; mark unavailable details `Unknown` instead of guessing.
