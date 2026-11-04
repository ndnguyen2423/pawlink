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
