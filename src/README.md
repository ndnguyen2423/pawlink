# OpenSpec workspace

This directory is the OpenSpec project root required by PA2. The Next.js source code lives in `../apps/web/src/`.

## Contents

- `openspec/config.yaml`: default schema, PawLink context, and artifact rules.
- `openspec/constitution.md`: ratified PawLink engineering constitution; keep its ratification date unchanged.
- `openspec/specs/`: accepted, current product specifications.
- `openspec/changes/`: proposals and active changes; completed changes move under `archive/`.

Install the pinned OpenSpec CLI once per developer:

```sh
npm install -g @fission-ai/openspec@1.7.0
openspec --version
openspec init --tools none
```

`openspec init --tools none` initializes the shared project structure without generating project-local agent skills. Skills are provisioned separately by team tooling. Start Codex or Claude Code from this directory so OpenSpec uses `src/openspec` as its root, and add the repository root for edits to `apps/web`, `packages`, and `docs` with `codex --add-dir ..` or `claude --add-dir ..`.

The constitution is ratified. For each feature, use the OpenSpec workflow: optional explore, propose, review or update artifacts, apply, sync accepted delta specs, and archive after implementation and checks. Review the proposal, specs, design, and tasks with the team before implementation. Jira remains the canonical task tracker; create and assign each task to exactly one member before work begins.

After every OpenSpec archive, append the change's AI usage record to `../docs/AI-LOG.md`, following `AGENTS.md`. Record unknown details as `Unknown`; do not reconstruct prompts or evidence from memory.
