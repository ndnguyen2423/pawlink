# Spec Kit workspace

This directory is the Spec Kit project root required by PA2. The Next.js source code lives in `apps/web/src/`.

## Contents

- `.specify/memory/constitution.md`: expected location for the PawLink engineering constitution draft.
- `.specify/templates/`: shared Spec Kit artifact templates.
- `specs/`: feature specifications, plans, tasks, checklists, analysis, and generated tests.

Agent skills are installed separately into each developer's user profile. From the repository root, run `node scripts/install-speckit-skills.mjs` to install the pinned Spec Kit skills for Codex and Claude Code, or pass `--agent codex` / `--agent claude` to select one. The installer uses the official Spec Kit CLI and never writes skills into the repository. Codex skills live at `~/.agents/skills`; Claude Code skills live at `~/.claude/skills` ([Codex docs](https://developers.openai.com/codex/skills), [Claude Code docs](https://code.claude.com/docs/en/skills)).

## Setup and use

Use the same CLI version for the whole team:

```sh
uv tool install --force specify-cli==1.2.6
specify check
```

Run Spec Kit commands from this directory so artifacts use `src/` as their project root. Start Codex or Claude Code here so the skills resolve `src/.specify`, and grant access to the repository root for edits to `apps/web`, `packages`, and `docs` with `codex --add-dir ..` or `claude --add-dir ..`.

Review and ratify the constitution draft with the team before the first feature. Then use the feature workflow in order: specify, clarify, plan, checklist, tasks, analyze, implement, and converge. Keep each feature's artifacts in its own numbered folder under `specs/`. Review artifacts with the team before implementation and keep Jira as the canonical task tracker.

For every feature, invoke the Spec Kit steps one at a time in this order: specify, clarify, plan, checklist, tasks, analyze, implement, converge. In Codex, use `$speckit-<step>`; in Claude Code, use `/speckit-<step>`. After converge, append the feature's AI usage record to `../docs/AI-LOG.md`, following `AGENTS.md`. Record unknown details as unknown; do not reconstruct prompts or evidence from memory.
