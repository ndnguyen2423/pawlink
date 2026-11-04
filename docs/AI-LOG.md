# PawLink AI Usage Log

Keep this log factual and append-only. Capture prompts and evidence during each task, then append or complete the feature entry after its Spec Kit converge step. The PA submission must include an AI Usage Notes appendix with the relevant records; this working log does not replace that appendix.

Do not invent missing model/version details, timestamps, prompts, validation results, or evidence. Mark unavailable facts as `Unknown` and confirm them with the person who used the tool. Preserve supporting chat history or screenshots in the appropriate evidence folder.

## Entry template

### [YYYY-MM-DD] — [Jira key] — [feature or task]

- **Tool / model / platform:**
- **Accessed at:** [local date and time, with timezone]
- **Prompt(s) or transcript reference:**
- **Purpose:**
- **AI-generated or AI-edited content:** [files/sections and what AI contributed]
- **Student-authored work and edits:**
- **Validation performed:** [commands, review, and actual outcomes]
- **Supporting history/evidence:** [path or link]

## 2026-10-25 — Unknown Jira key — Initial repository scaffold

- **Course context:** PA2, Group 11. 
- **Submission status:** Unknown. 
- **Spec Kit training evidence:** Unknown. 
- **Inspector:** Trịnh Tấn Phát. 
- **Review status:** pending.
- **Tool / model / version / platform:** OpenAI Codex; GPT-6; local PawLink workspace on macOS arm64.
- **Accessed at:** 2026-10-25 is the date visible in the user-provided editor log; exact AI-session time and timezone are Unknown.
- **Prompt(s) or transcript reference:** Conversation history for the initial request to scaffold PawLink as a Next.js/Turborepo monorepo with DDD, Spec Kit, Husky excluding Markdown, and team instructions; the accepted scaffold plan is also in this thread. Exact prompt export is not attached.
- **Purpose:** Set up the repository foundation for the team, including the Next.js workspace, DDD module structure, local PostgreSQL, agent guidance, and commit hooks.
- **AI-generated or AI-edited content:** Initial scaffold files and instructions across the root README, app/package configuration, DDD documentation, Docker Compose, Husky/lint-staged, and ESLint configuration. The exact file list is recoverable from repository history.
- **Student-authored work and edits:** User decisions are recorded in the conversation. Additional student-authored edits and review are Unknown and must be completed by the team before submission.
- **Validation performed:** The prior setup record in this thread reports successful install, format check, lint, typecheck, build, app smoke check (HTTP 200), Compose validation, and PostgreSQL health check. The user-provided commit log records an initial pre-commit failure because ESLint 10.9.1 could not find an `eslint.config.*` file. The follow-up record reports that direct ESLint on 12 files exited successfully after configuration changes; the full pre-commit hook was not rerun afterward.
- **Supporting history/evidence:** This Codex conversation and the user's pasted editor log dated 2026-10-25. Screenshot/chat export: not attached. Jira key: Unknown; no task history is inferred.
- **Spec Kit converge:** Not applicable; this was repository setup, not a product feature.

## 2026-11-02 — Unknown Jira key — Spec Kit and AI usage log setup

- **Course context:** PA2, Group 11. 
- **Submission status:** Unknown. 
- **Spec Kit training evidence:** Unknown. 
- **Inspector:** Trịnh Tấn Phát.
- **Review status:** pending.
- **Tool / model / version / platform:** OpenAI Codex; GPT-6; local PawLink workspace on macOS arm64.
- **Accessed at:** 2026-11-02; exact session start time is Unknown. This entry was recorded at 23:26:10 ICT (UTC+07:00).
- **Prompt(s) or transcript reference:** Conversation request to review the AI Usage Guidelines and PA2 Parts C/D, set up the complete Spec Kit workflow under `src/`, keep agent skills outside the workspace, record AI work after each converge, and include both the earlier scaffold setup and this setup in the log. Follow-up specified Group 11, Inspector Trịnh Tấn Phát, and deferred other PA2 sections. Full conversation history is the transcript reference; no export is attached.
- **Purpose:** Align Spec Kit with the PA2 artifact root, provide a reproducible per-user skill installation for Codex and Claude Code, and make future feature work append its AI record after converge.
- **AI-generated or AI-edited content:** Updated `AGENTS.md`, `CLAUDE.md`, root and Spec Kit READMEs; moved Spec Kit project files to `src/.specify`; added `scripts/install-speckit-skills.mjs`, user-level skill ignore rules, and this AI log. No product feature or PA2 report section was authored.
- **Student-authored work and edits:** User supplied setup constraints and decisions in this conversation. Other student-authored edits or independent review are Unknown.
- **Validation performed:** `node --check scripts/install-speckit-skills.mjs`, Prettier for that JavaScript file, and `git diff --check` exited 0. The installer's dry run generated the pinned Codex and Claude integrations from `specify-cli==1.2.6` in a temporary directory and found the Codex skills already current. The actual installer exited 0, left the existing Codex skills unchanged, and installed ten Spec Kit skills under the user-level Claude directory. Inspection of the generated skill confirmed it resolves `.specify/` relative to the agent working directory, so instructions now start Spec Kit work from `src/`. From `src/`, `specify check` reported the CLI ready and `specify integration status` reported OK with integration `none`, no missing files, and no invalid paths. No product feature was implemented or tested.
- **Supporting history/evidence:** Current Codex conversation and command output; no screenshot or exported chat history is attached. Student should preserve the required evidence before PA2 submission.
- **Spec Kit converge:** Not applicable; this was repository setup, not a product feature.

## 2026-11-04 — PAW-23 — PawLink landing page prototype (Spec Kit specify through converge)

- **Course context:** PA2, Group 11.
- **Submission status:** Unknown.
- **Spec Kit training evidence:** Unknown.
- **Inspector:** Trịnh Tấn Phát.
- **Review status:** pending. A different team member has not yet reviewed this work or opened the pull request (task T079).
- **Tool / model / version / platform:** Claude Code in the VS Code extension (extension folder `anthropic.claude-code-2.1.317-darwin-arm64`; the agent's own build string was not otherwise confirmed) on macOS (Apple M5, 16 GB). Models shown by the session: Claude Opus 5.5 (`claude-opus-5-5`) at the start, then Claude Sonnet 5.5 (`claude-sonnet-5-5`) after the user switched with `/model`; the exact switch time and which individual replies each model wrote are Unknown. Spec Kit 1.2.6 skills from the user-level installation, run from `src/`.
- **Accessed at:** First command in the session at 2026-11-03 16:44 +07; work continued on 2026-11-04. This entry was recorded at 2026-11-04 14:15:06 +07 (UTC+0700). Exact session end is Unknown.
- **Prompt(s) or transcript reference:** Durable transcript: `~/.claude/projects/-Users-Mac-Downloads-Study-pawlink-src/0b29e71d-b079-41ff-8e93-5fc841dca696.jsonl` (local file, about 20 MB; not attached to the repository). Prompts in order: `/speckit-specify` with the PAW-23 brief (single-page landing prototype, Milo-Miu draft as visual reference with PawLink branding, Three.js and GSAP scroll animation, custom scrollbar); the user's answers to two clarification questions (static AI Matching example, ambient 3D layer) and that external packages are allowed; the answer to one `/speckit-clarify` question (Sign in and Register in the header); `/speckit-plan`; `/speckit-checklist` and `/speckit-tasks` with the instruction to use the four supplied pet illustrations; `/speckit-analyze` (several runs) and the approved edits; `/speckit-implement`; the decision to keep eight pets (four more cropped from the clay sheet); `/speckit-converge` (three runs); `/speckit-implement` for the convergence tasks with team decisions for T092 (reduced-motion progress), T093 (TypeScript-aware shared ESLint config) and T100 (mobile menu focus); the user's prototype review (overlapping text in the profile dialog, no branded scrollbar in dialogs, and the requirement that all content be Vietnamese).
- **Purpose:** Specify, plan, implement, test, and converge the PAW-23 landing page prototype for the PA2 demo, then record the work here as the constitution requires after each converge.
- **AI-generated or AI-edited content:**
  - **Spec Kit artifacts** under `src/specs/001-landing-page-prototype/`: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`, `tasks.md`, `checklists/requirements.md`, `checklists/landing-quality.md` (items generated; ticking was done by a reviewer), and `tests/acceptance-matrix.md`.
  - **Application code** in `apps/web`: `src/app/` (page, layout, global styles, 404 page), everything under `src/landing/` (content, components, motion and the lazy 3D scene, styles, helpers, unit tests), `e2e/` (Playwright specs), `scripts/prepare-landing-assets.mjs`, `vitest.config.ts`, `playwright.config.ts`, `eslint.config.js`, `README.md`.
  - **Repository config:** root `package.json` scripts, `turbo.json`, `.gitignore`, `.prettierignore`, `pnpm-lock.yaml`, and the shared lint config in `packages/eslint-config` (TypeScript parser, TypeScript-aware unused-vars rule, `typescript@6.0.3` for linting only).
  - **Assets:** the PawLink wordmark, mark, and favicon SVGs were generated from the Nunito font outlines. The images in `apps/web/public/landing/images/` were cropped, cleaned, and converted from the reference artwork the user supplied. That artwork came from the Milo-Miu folder and, according to its README, was made with an image-generation tool; it was not created in this session.
  - **Vietnamese copy:** all visitor-facing Vietnamese text was written by the model. It has not been reviewed by a native Vietnamese speaker, as far as this record knows.
- **Student-authored work and edits:** The user supplied the brief, the reference folder, the four additional pet illustrations, and the fonts. The user made and recorded these decisions: static AI Matching example, ambient 3D layer, external packages allowed, "Sign in" and "Register" in the header, eight pets, the T092 reduced-motion rule, approval of the TypeScript-aware shared lint approach (T093), the T100 menu focus rule, and Vietnamese for all content. The user reviewed the running prototype and reported the dialog overlap and scrollbar issues. A reviewer ticked all items in `checklists/landing-quality.md`; who did so is Unknown. The user committed the spec artifacts (`ad83507`, 2026-11-04 10:26 +07). The application code was not committed when this entry was written. Other student-authored edits and independent review are Unknown and must be completed by the team before submission.
- **Validation performed:** Actual results from the final run on 2026-11-04 (third converge pass, after tasks T090–T104):
  - `pnpm lint` (root, both packages): passed, 0 warnings. `pnpm typecheck`: passed. `pnpm build`: passed.
  - `pnpm test` (Vitest): 12 files, 88 tests passed.
  - Playwright: 117 tests passed (Chromium full suite; WebKit and Firefox `@smoke` subset). Runs used three workers because the machine was heavily loaded at times; a few timing-dependent tests were fixed (a scroll-reveal race, and smooth-scroll settling).
  - axe-core: no serious or critical issues at 360 px and 1440 px. Contrast ratios for every text and control color pair were computed and pass (recorded in `research.md`).
  - Measured on the Apple M5 (Chromium against localhost, not real broadband): load time (largest paint) 76–140 ms and layout shift 0 over 5 runs; first-load script 183.9 kB gzip; hero scene 60 fps average with the scene still running; hero image 47 kB.
  - `pnpm format:check` reports only `.claude/settings.local.json`, a local file outside this feature.
  - **Not run:** the usability tests (SC-001 to SC-003), the presenter walkthrough (SC-013), real Safari or phone testing (including the 30 fps phone target), a screen-reader session, and a native-speaker review of the Vietnamese text.
- **Supporting history/evidence:** The transcript above; `src/specs/001-landing-page-prototype/tests/acceptance-matrix.md` (results and what was not covered); the Jira issue PAW-23 (read on 2026-11-04: assignee Phat-Trinh, status To Do, due 2026-11-05, no comments). Screenshots used during the session were temporary and were not preserved. Test output was not saved beyond the matrix; the team should rerun and keep reports before submission.
- **Spec Kit converge:** Run three times, each after an implement pass. Pass 1 appended 9 tasks (T090–T098); pass 2 appended 5 tasks (T099–T103); pass 3 appended 1 task (T104). All appended tasks are now complete. Tasks still open at this entry for people to do: T001 (confirm assignee and dependency approval), T076 (presenter walkthrough), T077 (usability tests), T078 (checklist final pass), and T079 (review by a different team member and the pull request).
