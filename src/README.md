# Spec Kit workspace

This directory is the Spec Kit project root required by PA2. The Next.js source code lives in `apps/web/src/`.

## Contents

- `.specify/memory/constitution.md`: expected location for the PawLink engineering constitution draft.
- `.specify/templates/`: shared Spec Kit artifact templates.
- `specs/`: feature specifications, plans, tasks, checklists, analysis, and generated tests.

Agent skills are provisioned separately by team tooling. Do not install or copy agent skills into this workspace.

## Setup and use

Use the same CLI version for the whole team:

```sh
uv tool install specify-cli==1.2.3
specify check
```

Run Spec Kit commands from this directory so artifacts use `src/` as their project root. Start the agent wherever your team tooling loads its skills, and grant it access to the repository root for edits to `apps/web`, `packages`, and `docs`. If Claude Code starts here, use `claude --add-dir ..` to add the repository root.

Review and ratify the constitution draft with the team before the first feature. Then use the feature workflow in order: specify, clarify, plan, checklist, tasks, analyze, implement, and converge. Keep each feature's artifacts in its own numbered folder under `specs/`. Review artifacts with the team before implementation and keep Jira as the canonical task tracker.
