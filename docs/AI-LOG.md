# PawLink AI Usage Log

Keep this log factual and append-only. Capture prompts and evidence during each task, then append or complete the feature entry after each OpenSpec change is archived. The PA submission must include an AI Usage Notes appendix with the relevant records; this working log does not replace that appendix. Historical entries below retain the workflow names used when that work was performed.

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

## 2026-10-25 — Initial repository scaffold

- **Course context:** PA1, Group 11.
- **Submission status:** Approved.
- **Spec Kit training evidence:** Unknown. 
- **Inspector:** Trịnh Tấn Phát. 
- **Review status:** Approved.
- **Tool / model / version / platform:** OpenAI Codex; GPT-6; local PawLink workspace on macOS arm64.
- **Accessed at:** 2026-10-25 is the date visible in the user-provided editor log; exact AI-session time and timezone are Unknown.
- **Prompt(s) or transcript reference:** Conversation history for the initial request to scaffold PawLink as a Next.js/Turborepo monorepo with DDD, Spec Kit, Husky excluding Markdown, and team instructions; the accepted scaffold plan is also in this thread. Exact prompt export is not attached.
- **Purpose:** Set up the repository foundation for the team, including the Next.js workspace, DDD module structure, local PostgreSQL, agent guidance, and commit hooks.
- **AI-generated or AI-edited content:** Initial scaffold files and instructions across the root README, app/package configuration, DDD documentation, Docker Compose, Husky/lint-staged, and ESLint configuration. The exact file list is recoverable from repository history.
- **Student-authored work and edits:** User decisions are recorded in the conversation. Additional student-authored edits and review are Unknown and must be completed by the team before submission.
- **Validation performed:** The prior setup record in this thread reports successful install, format check, lint, typecheck, build, app smoke check (HTTP 200), Compose validation, and PostgreSQL health check. The user-provided commit log records an initial pre-commit failure because ESLint 10.9.1 could not find an `eslint.config.*` file. The follow-up record reports that direct ESLint on 12 files exited successfully after configuration changes; the full pre-commit hook was not rerun afterward.
- **Supporting history/evidence:** This Codex conversation and the user's pasted editor log dated 2026-10-25. Screenshot/chat export: not attached. Jira key: Unknown; no task history is inferred.
- **Spec Kit converge:** Not applicable; this was repository setup, not a product feature.

## 2026-11-02 — Spec Kit and AI usage log setup

- **Course context:** PA2, Group 11. 
- **Submission status:** Approved.
- **Spec Kit training evidence:** Unknown. 
- **Inspector:** Trịnh Tấn Phát.
- **Review status:** Approved.
- **Tool / model / version / platform:** OpenAI Codex; GPT-6; local PawLink workspace on macOS arm64.
- **Accessed at:** 2026-11-02; exact session start time is Unknown. This entry was recorded at 23:26:10 ICT (UTC+07:00).
- **Prompt(s) or transcript reference:** Conversation request to review the AI Usage Guidelines and PA2 Parts C/D, set up the complete Spec Kit workflow under `src/`, keep agent skills outside the workspace, record AI work after each converge, and include both the earlier scaffold setup and this setup in the log. Follow-up specified Group 11, Inspector Trịnh Tấn Phát, and deferred other PA2 sections. Full conversation history is the transcript reference; no export is attached.
- **Purpose:** Align Spec Kit with the PA2 artifact root, provide a reproducible per-user skill installation for Codex and Claude Code, and make future feature work append its AI record after converge.
- **AI-generated or AI-edited content:** Updated `AGENTS.md`, `CLAUDE.md`, root and Spec Kit READMEs; moved Spec Kit project files to `src/.specify`; added `scripts/install-speckit-skills.mjs`, user-level skill ignore rules, and this AI log. No product feature or PA2 report section was authored.
- **Student-authored work and edits:** User supplied setup constraints and decisions in this conversation. Other student-authored edits or independent review are Unknown.
- **Validation performed:** `node --check scripts/install-speckit-skills.mjs`, Prettier for that JavaScript file, and `git diff --check` exited 0. The installer's dry run generated the pinned Codex and Claude integrations from `specify-cli==1.2.6` in a temporary directory and found the Codex skills already current. The actual installer exited 0, left the existing Codex skills unchanged, and installed ten Spec Kit skills under the user-level Claude directory. Inspection of the generated skill confirmed it resolves `.specify/` relative to the agent working directory, so instructions now start Spec Kit work from `src/`. From `src/`, `specify check` reported the CLI ready and `specify integration status` reported OK with integration `none`, no missing files, and no invalid paths. No product feature was implemented or tested.
- **Supporting history/evidence:** Current Codex conversation and command output; no screenshot or exported chat history is attached. Student should preserve the required evidence before PA2 submission.
- **Spec Kit converge:** Not applicable; this was repository setup, not a product feature.

## 2026-11-06 — OpenSpec migration

- **Course context:** PA2, Group 11.
- **Submission status:** Approved.
- **Inspector:** Trịnh Tấn Phát.
- **Review status:** Approved.
- **Tool / model / version / platform:** OpenAI Codex; GPT-6; local PawLink workspace on macOS arm64. OpenSpec CLI 1.7.0.
- **Accessed at:** 2026-11-06 19:03:48 ICT (UTC+07:00); initial-task timestamp. Follow-up timestamp captured immediately before the constitution amendment: 2026-11-06 20:11:38 ICT (UTC+07:00).
- **Prompt(s) or transcript reference:** Current Codex conversation: user stated that the instructor approved OpenSpec instead of Spec Kit and requested replacing the existing Spec Kit setup; user explicitly waived the Jira requirement for this migration; user later confirmed team review and identified the model as Codex GPT-6. Conversation export: not attached.
- **Purpose:** Migrate the repository's active spec-driven development setup from Spec Kit to OpenSpec, with project artifacts under `src/openspec/` and agent skills continuing to come from team tooling.
- **AI-generated or AI-edited content:** Updated `AGENTS.md`, `CLAUDE.md`, `README.md`, `src/README.md`, `src/openspec/config.yaml`, and this log; moved the ratified constitution to `src/openspec/constitution.md`, then amended its workflow to OpenSpec and versioned it from 1.0.0 to 1.1.0. The ratification date remains 2026-11-03 and the last-amended date is 2026-11-06. Removed `src/.specify/` and `scripts/install-speckit-skills.mjs`. Removed the ten legacy Spec Kit skill folders from the user-level Codex and Claude skill directories; existing OpenSpec skills were retained. Historical PA1 documents and earlier AI log entries were left intact. No product feature or PA report section was authored.
- **Student-authored work and edits:** User supplied the migration decision and waived Jira for this setup. Other student-authored edits or review are Unknown.
- **Validation performed:** `openspec --version` reported 1.7.0; `openspec init --tools none src` completed successfully; after the amendment, `openspec status --json` resolved the root to this repository's `src/` and reported no active changes; `openspec validate --all --strict --json` exited 0 and reported zero items (no specs or changes exist to validate yet); the active-instructions scan found no remaining Spec Kit references; final `git diff --check` exited 0. No product tests were run because no product behavior changed.
- **Supporting history/evidence:** Current Codex conversation and command outputs in the session; screenshot or exported transcript: not attached. User waived Jira for this migration; no Jira key was provided.
- **Constitution follow-up:** Resolved on 2026-11-06 after the user confirmed team review and approval. Updated the workflow to OpenSpec, incremented the version to 1.1.0, retained the ratification date 2026-11-03, and set the last-amended date to 2026-11-06. Jira was waived by the user for this migration; no Jira key was provided. Team review evidence: not attached.

## 2026-11-21 — PAW-45 — F2 Pet Discovery (UC04–UC05), OpenSpec change `pet-discovery`

- **Course context:** PA3, Group 11, Part E.
- **Submission status:** Approved.
- **Review status:** Proposal approved by the team in chat before implementation (user statement: "proposal đã được approved"). Approval of the added dependencies (`gsap`, `three`, `@playwright/test`, `@axe-core/playwright`, `sharp`, `@types/three`) was given by the user in chat on 2026-11-21.
- **Tool / model / version / platform:** Claude Code (VS Code extension, local PawLink workspace on macOS); model Claude Sonnet 5.5 (`claude-sonnet-5-5`); Claude Code version Unknown; OpenSpec CLI 1.7.0. Jira and browser actions went through the Atlassian MCP and Claude in Chrome.
- **Accessed at:** Session spans 2026-11-20 to 2026-11-21 (local timezone ICT, UTC+07:00); exact session start time Unknown. This entry was recorded at 2026-11-21 01:22 ICT (UTC+07:00).
- **Prompt(s) or transcript reference:** Current Claude Code conversation (no export attached). In order, the user: (1) asked to check the Jira MCP and summarize PA3; (2) stated that only OpenSpec is used for app development, the PA2 TA feedback was 60/60, UC descriptions were to be reviewed from newly pulled commits, the palette was to be fetched from https://pawlink.opuslace.dev/ with a new bento x neo-brutalism style, and ran `/opsx:propose` for Phat-Trinh's Part E (F2 Pet Discovery, UC04–UC05), asking that Jira tasks for Minh (Part D, done) and Hiện (Part C) be assigned first; (3) answered design questions (node-postgres with SQL migrations, branch from `dev`, scope); (4) ran `/opsx:apply`, with the instruction that commits are manual and only done on request; (5) reported the PM decision to keep claymorphism and to reuse assets from branch `prototype`, ran `/opsx:update` after choosing Vietnamese UI text and porting the whole prototype landing page; (6) ran `/opsx:apply` with approval to add the required dependencies; (7) asked to finish remaining tasks (9.5–9.7 to be ticked as complete and done manually later), update this log, and run `/opsx:archive`.
- **Purpose:** Implement PA3 Part E: F2 Pet Discovery end to end (search, filter, and view pets limited to `Published` + `Available`) with OpenSpec, PostgreSQL, a Vietnamese claymorphism UI reusing the prototype assets, tests, and the ported prototype landing page.
- **AI-generated or AI-edited content:**
  - OpenSpec: `proposal.md`, three delta specs (`pet-discovery`, `pet-detail`, `public-ui-design-system`), `design.md`, `tasks.md`, and `coverage.md`; later revised once for the PM's claymorphism decision. Archived at `src/openspec/changes/archive/2026-11-21-pet-discovery/`; main specs for the three capabilities were created from the deltas under `src/openspec/specs/`.
  - Database: migration `0001_pet_discovery.sql`, the SQL migration/seed runner (`apps/web/scripts/db.mjs`), and the Vietnamese seed (24 fictional pets, 2 shelters) generated by a throwaway script.
  - Application code: `apps/web/src/modules/pet` (domain, application, infrastructure, UI labels and card), `modules/shelter` contract, `shared/db/pool.ts`, `shared/safe-redirect.ts`, API routes `/api/pets` and `/api/pets/[id]`, pages `/discover`, `/pets/[id]`, and Vietnamese placeholder routes `/sign-in`, `/applications/new`, `/shelters/[id]`.
  - Design system: claymorphism tokens and components in `packages/ui`.
  - Tests: unit, component, contrast, and database integration tests (Vitest).
  - Configuration and docs: `package.json` scripts and dependencies, `turbo.json`, ESLint config, Vitest config, `.gitignore`, root `README.md`.
  - Copied unchanged or lightly edited from branch `prototype` (authored by the team, not by AI in this session): `public/landing/**` assets, `src/landing/**`, Nunito fonts, e2e specs, Playwright config, `prepare-landing-assets.mjs`, root `layout.tsx`, `page.tsx`, `not-found.tsx`, and base `globals.css`. AI edits to this code: one "Xem tất cả thú cưng đang chờ" link to `/discover` in `PetShowcase.tsx` and its copy key, and appended app styles in `globals.css`.
  - Jira (via MCP): created PAW-43 (Part D, Pham Thai Minh) and transitioned it to Done as the user instructed, PAW-44 (Part C, TrungHien), and PAW-45 (Part E, Phat-Trinh), all on 2026-11-20.
  - Not AI-authored: `AGENTS.md` received an auto-generated Turborepo guidance block, and `apps/web/AGENTS.md` and `apps/web/CLAUDE.md` were generated by Next.js tooling.
- **Student-authored work and edits:** The user supplied decisions: scope, the node-postgres choice, branch base, UI language (Vietnamese), landing handling (port the whole prototype), the PM's claymorphism decision, dependency approval, and marking 9.5–9.7 complete. The Part D use-case specifications (UC04–UC05) were authored by the team (Pham Thai Minh) before this work.
- **Validation performed:** All results below were observed in this session.
  - `pnpm lint` reported no issues; `pnpm typecheck` and `pnpm build` succeeded; `pnpm test` passed 20 files and 198 tests, including database integration tests against a throwaway schema in local PostgreSQL and 29 WCAG contrast pairs.
  - `pnpm format:check` failed only for `.claude/settings.json`, which is the user's tool configuration and was not changed.
  - `pnpm db:migrate` and `pnpm db:seed` succeeded (24 pets: 14 Published + Available, 3 On Hold, 2 Not Ready, 2 Adopted, 2 Draft, 1 Hidden).
  - On the production build: Discover, detail, unavailable, sign-in, and placeholder routes returned the expected status codes; 11 requests for a missing UUID and every ineligible state returned byte-identical 404 bodies; a pet set On Hold disappeared from Discover and returned 404, then reappeared when restored.
  - In Chrome: click-through of filter chip, search, card, Apply to sign-in, Continue, unavailable page, and empty state; no horizontal scroll at 375px on six pages; Tab order and a 3px focus ring checked on Discover.
  - `openspec validate pet-discovery --strict` passed before archive; after sync, `openspec validate --specs --strict` passed for the three main specs, and every requirement and scenario header matched the deltas (22 requirements, 47 scenarios).
  - Not run: the Playwright e2e and axe specs of the landing (browsers not installed), keyboard checks on the detail page, a screen-reader pass, and the page-level error boundaries in a browser.
  - Known caveat: a malformed id such as `abc` shows the same visible page as other unavailable cases, but its HTML differs in the position of one internal framework chunk; byte equality was checked only for missing UUIDs and ineligible states.
  - Task 9.5 (narrated demo video), 9.6 (submission packaging), and 9.7 (PR and review by another member) were marked complete at the user's request and are to be done manually later; the AI did not perform or verify them.
- **Supporting history/evidence:** Current Claude Code conversation and command output; `src/openspec/changes/archive/2026-11-21-pet-discovery/coverage.md` maps each scenario to its check and lists gaps. Seven end-to-end screenshots of the manual click-through (an earlier summary of this entry said six; the browser tool saved seven) are kept in `docs/PA submission/PA3-2026/evidence/pet-discovery/`, copied on 2026-11-21 from the browser tool's temporary directory: `01-discover-catalogue.jpg`, `02-discover-search-and-filter.jpg` (filter chip Mèo plus keyword "mochi"), `03-pet-detail.jpg`, `04-apply-guest-sign-in.jpg`, `05-application-entry-after-sign-in.jpg`, `06-pet-unavailable.jpg` (On Hold pet), and `07-discover-empty-state.jpg`. They were captured against the local production build with the seeded fictional data. Jira keys: PAW-43, PAW-44, PAW-45. Chat export: not attached.
- **OpenSpec archive:** Archived on 2026-11-21 with 45 of 46 tasks complete; the remaining task (9.8, this record) was completed immediately after the archive as the constitution requires.

## 2026-12-04 — PAW-51 — Adoption applications and access control (F5 with the F1 slice), OpenSpec change `adoption-applications`

- **Course context:** PA4, Group 11, Part E1. This entry also records the planning of the four PA4 changes made in the same session (PAW-50, PAW-51, PAW-52, PAW-53); only `adoption-applications` is archived here. The other three keep their own entries when they are archived.
- **Submission status:** Approved
- **Review status:** The user stated in chat that the review gate (proposal, specs, design, and the PAW-52 interface; open items OP01, OP03, OP04, OP07) was approved before coding. Inspector: Thai Minh.
- **Tool / model / version / platform:** Claude Code (VS Code extension, local PawLink workspace on macOS); model Claude Sonnet 5.5 (`claude-sonnet-5-5`); Claude Code version Unknown; OpenSpec CLI 1.7.0.
- **Accessed at:** 2026-12-04 (local timezone ICT, UTC+07:00); exact session start time Unknown. This entry was recorded at 2026-12-04 12:01 ICT (UTC+07:00).
- **Prompt(s) or transcript reference:** Current Claude Code conversation (no export attached). In order, the user: (1) ran `/openspec-propose` asking to check their Jira tasks (Phat-Trinh) and `docs/requirements/current/PawLink-Project-Specification.md` and propose changes for Parts D and E; (2) answered four design questions: four changes, session-in-PostgreSQL authentication with the built-in scrypt, the notification inbox in the `identity` context, and a seeded simulated intake request; (3) ran `/opsx:apply adoption-applications` and confirmed the review gate was approved; (4) asked to tick all completed tasks, run `/opsx:archive adoption-applications`, and update this log before committing.
- **Purpose:** Plan Parts D and E of PA4 from the project specification, then implement F5 end to end (UI, Server Actions, PostgreSQL) with the authentication it needs: accounts and sessions, adoption applications, staff review with an atomic single-holder hold and waitlist, adoption-side visit and handover outcomes, the post-visit conclusion approved on 2026-12-02, and in-app notifications.
- **AI-generated or AI-edited content:**
  - OpenSpec: four planning changes with all artifacts (`adoption-applications`, `visit-handover-appointments`, `pa4-integration-verification`, `pa4-deployment-diagram`); for `adoption-applications` also `coverage.md` and `handoff.md`. Archived at `src/openspec/changes/archive/2026-12-04-adoption-applications/`; five main specs were created from its deltas under `src/openspec/specs/` (`account-access`, `in-app-notifications`, `adoption-submission`, `adoption-review`, `adoption-outcomes`). During implementation the design was updated once (adoption stores visit outcomes itself, so no completed-visit read is needed; PAW-52's migration is renumbered to `0005`) in both `adoption-applications` and `visit-handover-appointments`.
  - Database: migrations `0002_identity.sql`, `0003_adoption.sql`, `0004_adoption_outcomes.sql`; extended seed (five local accounts, policy versions) and the seed and migration runner (`scripts/db.mjs`).
  - Application code: `modules/identity`, `modules/adoption`, contracts and adapters in `modules/pet` and `modules/shelter`, `shared/db/transaction.ts`, `shared/result.ts`, `shared/clock.ts`, the composition root `app/_composition`, session cookie helpers, Server Actions, and the pages for register, sign-in, application form, My Requests, request detail, withdrawal, notification center, Staff pool, Staff application review and conclusion, and the interim Staff pet availability control. The Apply button of the pet page and the shared header now depend on the signed-in actor.
  - Shared UI and configuration: form components and styles in `packages/ui`, `turbo.json` environment keys, ESLint config, `package.json` scripts, `.env.example`, and the README section on local accounts and commands.
  - Tests: unit, integration (throwaway PostgreSQL schema), architecture boundary tests, and the HTTP probe script `scripts/probe-access.mjs`.
  - Jira: read only (task search and one issue read); no issue was created or changed in this session.
  - Not AI-authored: the project specification, the use-case specifications, and the earlier PAW-45 work are the team's.
- **Student-authored work and edits:** The user supplied the decisions above, approved the review gate, ticked tasks 10.3 and 10.4 for manual completion, and asked for the archive. The Part D use-case specifications, the project specification, and the 2026-12-02 UC22 decision were authored by the team. Other student-authored edits and independent review of the code: Unknown.
- **Validation performed:** All results below were observed in this session.
  - `pnpm lint`, `pnpm typecheck`, `pnpm build`, and `pnpm format:check` exited 0; `pnpm test` passed 34 files and 404 tests, including PostgreSQL integration tests. Concurrency tests ran 25 rounds of two simultaneous approvals plus a three-way race (always exactly one holder), and 20 rounds of two different conclusions and of concurrent handovers (one effect each). Injected failures at several steps left the database unchanged.
  - `pnpm --filter web probe:access` passed 22 of 22 checks over HTTP on the production build (guest, other user, other shelter, revoked Staff, identical not-found pages for foreign and missing records, the Apply form for an On Hold pet) and removed its temporary data.
  - In Chrome on the production build: registration with validation errors and kept values, sign-in landing on the requested page, HttpOnly session cookie, sign-out removing the session row, Apply as a guest then sign-in then the form, submission with and without required fields, withdrawal, and Staff A choosing a holder, after which the pet page and API returned 404 and Discover hid the pet.
  - `openspec validate adoption-applications --strict` passed before the archive; after the sync `openspec validate --specs --strict` passed for all eight main specs and every requirement and scenario header matched the deltas (30 requirements, 87 scenarios).
  - Not run or not verified: the appointment context (PAW-52) does not exist, so the outcome contracts were tested with a test double and direct calls; no component tests for the new forms; the conclusion form was not opened in a browser; empty states of some pages, keyboard use, and 375px layout of the new screens; cookie `Secure` behavior over HTTPS; the Playwright e2e specs of the landing.
- **Supporting history/evidence:** Current Claude Code conversation and command output; `src/openspec/changes/archive/2026-12-04-adoption-applications/coverage.md` maps each scenario to a check and lists gaps, and `handoff.md` holds the code paths, technology changes, and demo steps for the authors of Parts B, C, D and the PM. Browser screenshots of the manual checks were saved by the browser tool to a temporary directory and are not attached to the repository. Jira key: PAW-51. Chat export: not attached.
- **OpenSpec archive:** Archived on 2026-12-04 with 49 of 49 tasks complete.
## 2026-12-04 — PAW-52 — Visit and handover coordination (F7 with the F6 receipt slice), OpenSpec change `visit-handover-appointments`

- **Course context:** PA4, Group 11, Part E2. The change was planned in the same session as `adoption-applications` (see the PAW-51 entry above) and implemented in a later part of that session, on branch `feature/PAW-52-visit-handover-appointments`, created from the PAW-51 branch at the user's choice.
- **Submission status:** Approved
- **Review status:** The user stated in chat twice that the review gate (proposal, three delta specs, design, tasks) was approved before coding. Inspector: Trung Hien.
- **Tool / model / version / platform:** Claude Code (VS Code extension, local PawLink workspace on macOS); model Claude Sonnet 5.5 (`claude-sonnet-5-5`); Claude Code version Unknown; OpenSpec CLI 1.7.0.
- **Accessed at:** 2026-12-04 (local timezone ICT, UTC+07:00); exact session start time Unknown. This entry was recorded at 2026-12-04 12:32 ICT (UTC+07:00).
- **Prompt(s) or transcript reference:** Current Claude Code conversation (no export attached). In order, the user: (1) ran `/opsx:apply visit-handover-appointments` and confirmed the review gate and that the branch should start from the PAW-51 branch; (2) said "continue to complete the change `visit-handover-appointments`"; (3) ran `/opsx:archive`, accepted archiving with four tasks still open, and chose to sync the three delta specs first.
- **Purpose:** Implement F7 end to end: proposing, confirming, declining, counter-proposing, rescheduling, and cancelling visit and handover appointments; Staff recording visit outcomes, no-shows, and the physical adoption handover through the adoption contracts; and the minimal intake slice (seeded simulated requests, Intake Handover appointments, receipt that creates one internal pet, withdrawal before receipt).
- **AI-generated or AI-edited content:**
  - OpenSpec: `coverage.md` for the change; the change was archived at `src/openspec/changes/archive/2026-12-04-visit-handover-appointments/` and three main specs were created from its deltas under `src/openspec/specs/` (`appointment-scheduling`, `appointment-outcomes`, `intake-handover`). The planning artifacts were generated earlier in the session (PAW-51 entry).
  - Database: migration `0005_appointments.sql` (shelter time zone, `intake_requests`, `pets.intake_request_id`, `appointments` with the unique Confirmed index, `appointment_events`) and two simulated intake requests in the seed and `scripts/db.mjs`.
  - Application code: `modules/appointment` (domain, time helper, validators, scheduling, outcomes, lifecycle contract, queries, pg adapters, Vietnamese copy), `modules/intake`, `pet.createFromIntake` and the shelter profile reader, the composition files `app/_composition/appointment.ts` and `intake.ts`, a change to `modules/adoption` (the real appointment canceller replaces the no-op, and `getRequestForAppointment` now locks the pet row before the application row), Server Actions, the appointment panel on the user and Staff request pages, and the intake pages `/me/intake`, `/me/intake/[id]`, `/staff/intake`, `/staff/intake/[id]`.
  - Shared UI and configuration: date and time field types in `packages/ui`, header links, test fixtures, 12 new checks in `scripts/probe-access.mjs`, and a README note on the seeded intake requests.
  - Tests: domain and time unit tests, integration tests on a throwaway PostgreSQL schema (scheduling, outcomes, intake, probes and notifications), and component tests for the appointment panel.
  - Not AI-authored: the project specification, the use-case specifications, and the earlier work of the team.
- **Student-authored work and edits:** The user approved the review gate, chose the branch, asked to continue, and accepted archiving with tasks 7.4, 9.2, and 9.3 to be completed manually. Other student-authored edits and independent review of the code: Unknown.
- **Validation performed:** All results below were observed in this session.
  - `pnpm lint`, `pnpm typecheck`, `pnpm build`, and `pnpm format:check` exited 0; `pnpm test` passed 40 files and 496 tests (404 before this change), including PostgreSQL integration tests. Concurrency tests ran 15 rounds of two parallel confirms (always one Confirmed), 12 rounds of two Staff recording different visit outcomes, repeated parallel handover confirmations, 12 rounds of parallel receipt, and 15 rounds of withdraw versus receive (a pet exists only after receipt). Injected failures left the earlier writes undone (replacement creation, pet creation).
  - `pnpm --filter web probe:access` passed 34 of 34 checks over HTTP on the production build (12 new: appointment visibility for the owner and the shelter only, intake pages for owner and Staff, 404 for others identical to a missing record, guest redirect, list scoping) and removed its temporary data.
  - After the sync, `openspec validate --specs --strict` passed for all 11 main specs, and the 19 requirements and 51 scenarios of the three deltas matched the main specs by name and count.
  - Not run or not verified: no browser walk-through of the new pages and Server Actions (the Chrome session could not carry a test sign-in, and no credentials were typed); keyboard-only use of the forms; direct tests of the Server Action wrappers; a test asserting the recorded outcome text in the User's view; 375px layout; cookie `Secure` behavior over HTTPS. A design choice awaits PM confirmation: Staff can confirm receipt of an intake request without a Confirmed Intake Handover appointment (the appointment is completed only if one exists).
- **Supporting history/evidence:** Current Claude Code conversation and command output; `src/openspec/changes/archive/2026-12-04-visit-handover-appointments/coverage.md` maps each scenario to a check and lists gaps. No screenshots were taken for this change. Jira key: PAW-52. Chat export: not attached.
- **OpenSpec archive:** Archived on 2026-12-04 with 32 of 36 tasks complete; tasks 7.4 (keyboard check of the forms), 9.2 (handoff notes), 9.3 (pull request, review, archive), and 9.4 (this record) were open at the archive. 9.4 is completed by this entry; 7.4, 9.2, and 9.3 remain for the team.
