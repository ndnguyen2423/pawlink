# PA2 Rebaseline Proposal (discussion draft)

> **Historical proposal, updated 5 November 2026:** This document records the 31 October discussion draft. Sprint Planning was subsequently held on 2 November 2026, 22:00–23:45 ICT, as confirmed by the team representative. The current assignment map, including the A/B tasks already in Jira and the C/D/packaging tasks added on 5 November, is in [PA2 Work Assignment](PA2-Work-Assignment.md). The confirmed meeting time and remaining ceremony status are in [PA2 Sprint 2 Working Schedule](PA2-Sprint-2-Working-Schedule.md). Proposed owners, `P2-xx` references, and meeting times below are not current assignments or proof that a proposed meeting took place.

**Prepared:** 31 October 2026
**Status:** Proposal for team review; not a record of work completed or meetings held.
**Canonical task board:** Hien's [PawLink Jira project (`PAW`)](https://hanggio2105.atlassian.net/jira/software/projects/PAW/boards/3/backlog). The separate `SCRUM` project is not the planning source for PA2.
**Deadline:** 7 November 2026, confirmed by the user; the exact submission cutoff time still needs checking in Moodle.
**Execution window:** Proposed 1–6 November for Planning, work, Review, and packaging. Confirm the Sprint's actual dates with the team; do not backdate its start. The old contract's 7–20 November PA2 window is obsolete.
**Roadmap basis:** The supplied PA2–PA5 briefs explicitly define five project sprints, with the final product demo in PA5. No PA6 brief was supplied in this folder. Dates after 7 November remain provisional until the course announces them.

## 1. Decisions to make at the real PA2 Planning meeting

1. Confirm the exact 7 November submission cutoff time. The supplied `Weekly Reports.pdf` requires one Planning meeting before the sprint, two weekly Scrum meetings in a single document, and one end-of-sprint Review/retrospective. The compressed remaining PA2 window should be reported honestly; do not describe the 2 and 4 November meetings as weeks apart.
2. Open the `PAW` board. As checked on 31 October, the List has 21 PA1 issues, all `Done`, created on 23 October, and the backlog shows no open work. The visible `PA1 - Final Review` sprint is dated 15–23 October. Inspect Sprint history/report before drawing conclusions from the current backlog's zero count. No PA2 issue was visible in the current list.
3. Agree on one Sprint 2 goal and actual start/end dates. Use the PA2 brief's five-sprint model for the new Project Plan; identify PA3–PA5 dates as provisional until the course announces them. The old PA1 contract's four-sprint calendar conflicts with the confirmed PA2 deadline.
4. Assign each Sprint 2 task to exactly one performer and another reviewer, with a due date and a verifiable output. Create and assign tasks before work begins.
5. Confirm meeting times and invite all four members. Record attendance and decisions only after each meeting occurs.

## 2. PA2 requirements and reuse map

| PA2 requirement | Existing material to reuse | Required new work |
| --- | --- | --- |
| A. Project Plan (25 points) | PA1 proposal, Team Contract, business specification, Git history | English Markdown plan: overview, goals/scope/deliverables/assumptions, roles, at least three risks and mitigations, five-sprint roadmap, detailed Sprint 2 tasks with owners/dates, later sprint task lists, and a dated test-build plan. Align its dates and task IDs with `PAW`. Ignore RUP phases in the supplied template. |
| B. Vision Document (25 points) | Nine PA1 feature groups, three-app survey, business workflows and Mermaid sources | English Markdown Vision: purpose/references, required problem and product position tables, stakeholder/user descriptions and needs, alternatives, perspective/assumptions, a 3–5 sentence paragraph per feature, 1–2 representative Mermaid workflows, and measurable non-functional requirements. Review any change to PA1 scope explicitly. |
| C. Spec Kit (5 points) | `src/` exists but contains only a README | Run the actual initialization with artifacts under `src/`; submit `constitution.md` and other generated Markdown; collect individual training evidence after each member follows the official tutorials. |
| D. AI usage and Weekly Report (5 points) | PA1 process rules, `Weekly Reports.pdf`, and `AI Usage Guidelines.pdf` | Declare AI use and keep a detailed, dated usage log. Hold and document Planning, two Scrum meetings, and Review; include Jira screenshots of task assignments and progress. The supplied AI guideline PDF is labeled for a different course (CS10014); ask the TA whether it is the operative CS300 guideline, while maintaining the stricter log in the meantime. |
| Submission package | Existing Git repository and Markdown/PDF workflow | English Markdown and PDF for every required document; Mermaid diagrams; `Performed by / Reviewed by / Edited by` immediately below each section heading; Git log; final `PA2-Group[GroupId].zip`. Confirm GroupId. |

The PA2 submission is an **initial** Plan and Vision. The assignment explicitly expects revision after TA feedback in PA3, so record open assumptions instead of inventing certainty.

## 3. Proposed five-sprint product roadmap

**Scope baseline:** PA1 explicitly requires 8–10 functional groups. Its proposal defines nine, and PA5 requires *all* defined groups to work. Keep these nine distinct groups in the PA2 Vision unless the team negotiates and documents a valid 8–10-group revision: (1) authentication/roles, (2) pet discovery, (3) shelter profiles/policies, (4) shelter listing management, (5) adoption applications, (6) animal intake, (7) visit/handover coordination, (8) AI pet matching, (9) adoption guidance/FAQ. The implementation waves below are scheduling clusters only; they do not reduce the number of groups. Define the smallest complete, testable slice within each group, and preserve the PA1 business rules that make the workflows coherent.

| Sprint / PA | Outcome and test build |
| --- | --- |
| 1 / PA1 (historical) | Proposal and setup submission. Audit uncertain PA1 meeting/task claims separately; do not treat future activity as PA1 evidence. |
| 2 / PA2 | By 7 November: draft Plan and Vision; real process records; Spec Kit and training; record AI feasibility as a risk. Start the app scaffold only if the graded deliverables stay on track. No formal test build is promised in this sprint. |
| 3 / PA3 | Revise Plan/Vision with TA feedback and a single `Changes.md`; make Mermaid use-case diagrams and a specification plus prototype screens for **every** use case in the Vision. Complete at least **one** full-stack group with Spec Kit as PA3 requires; target groups **1, 4 and 2** (authentication, listing management, discovery) as the B1 product slice if capacity allows. **Test build B1 at sprint end:** working UI, API and persisted pet data, with a narrated demo video. Begin use-case-based test cases. |
| 4 / PA4 | Revise the PA3 use cases and record changes in `Changes.md`. Document C4 context, container and frontend/backend component diagrams plus deployment, all matching the running code. Complete at least **two more** full-stack groups with Spec Kit as PA4 requires; target groups **5, 7, 6 and 3** (adoption, appointments, intake, shelter profile/policies) across the sprint if capacity allows. Include generated tests and a narrated demo. **Test build B2 at sprint end:** integrated adoption and intake journeys. Run an early group 8 AI feasibility test and resolve service/cost/fallback choices. |
| 5 / PA5 | Complete groups **8 and 9** (AI pet matching and guidance/FAQ) and any unfinished group from earlier waves; integrate and fix defects. Review and refine generated tests; design and execute at least **50** functional test cases across at least **five** use cases; report defects and fixes. Update all PA1–PA5 documents to match the final product. **Test build B3 before the live demo:** integrated release candidate with time to fix blocking defects; all four members participate in the approximately 15-minute demo. |

The build plan therefore commits to **three test builds: B1 at the end of PA3, B2 at the end of PA4, and B3 before the PA5 review/demo**. Replace these relative dates with announced PA deadlines in the submitted Project Plan. The target of more than the minimum number of full-stack groups in PA3 and PA4 is a schedule safeguard, not a new grading requirement. If capacity does not support it, record the shortfall at Review and revise the next sprint plan immediately. The nine PA1 groups remain the scope baseline; define bounded, demonstrable slices in the PA2 Vision and record any valid 8–10-group revision against PA1. Do not leave named groups for a hypothetical PA6. The PA3 use-case and prototype workload depends directly on how broadly PA2 describes functions. Schedule an AI feasibility spike early in PA3 because model access, cost, and output quality are risks. The PA5 test plan and bug tracking should begin as soon as B1 exists.

### Cross-PA dependency checks

| Decide or create in PA2 | Needed in later assignments |
| --- | --- |
| Stable, bounded feature list, actors, business rules and 1–2 representative workflows in the Vision | PA3 must cover **all** Vision functional requirements with Mermaid use cases, complete specifications and prototype screens; PA5 must implement **all** committed groups. |
| Realistic five-sprint plan, named review responsibility and build dates | PA3 revises Plan/Vision with TA feedback and `Changes.md`; PA4 revises use cases with another `Changes.md`; each sprint's Jira and Weekly Report must agree. |
| Technology and deployment assumptions marked as provisional | PA4 diagrams must describe actual frontend, backend, database, communications and infrastructure; code/document mismatches are penalized. |
| Spec Kit initialization and individual training | PA3 implements one full-stack group; PA4 implements two more; PA5 submits all generated specifications, plans, tasks and reviewed tests. |
| Testable acceptance rules and use-case IDs | PA5 requires at least five use cases with at least ten test cases each, execution dates/results, and bug reports linked to failures. |

**Brief ambiguity to raise with the TA:** The PA5 first page says 130 total points and section headings total 25 + 100 + 5 = 130, but its final grading criteria list 30 + 110 + 20 = 160. Do not infer a revised weighting until the TA confirms it.

## 4. Proposed Sprint 2 Jira work breakdown

These are **assignment proposals**, not accepted Jira assignments. At Planning, compare them with existing `PAW` issues, avoid duplicates, and set actual due dates against the 7 November deadline. A task must be created and assigned before its work starts.

| Proposed issue | Performer | Reviewer | Target | Completion evidence |
| --- | --- | --- | --- | --- |
| Confirm PAW board, cutoff time, and Sprint 2 setup | Đàng Trung Hiện | Nguyễn Đức Nguyên | 1 Nov | Board link, real sprint dates, checked existing issues, and decisions in actual Planning minutes |
| Draft Project Plan sections and five-sprint schedule | Nguyễn Đức Nguyên | Phạm Thái Minh | 3 Nov | Markdown draft with scope, roles, three or more risks, tasks, and build plan |
| Review Project Plan against Jira and course brief | Phạm Thái Minh | Đàng Trung Hiện | 5 Nov | Review notes and corrected plan; each section's credits verified |
| Draft Vision positioning, stakeholders, needs, and alternatives | Phạm Thái Minh | Trịnh Tấn Phát | 3 Nov | Markdown draft linked to PA1 survey and proposal |
| Draft Vision feature paragraphs and Mermaid workflows | Trịnh Tấn Phát | Đàng Trung Hiện | 4 Nov | Nine reviewed feature descriptions and 1–2 representative diagrams |
| Define measurable Vision non-functional requirements | Đàng Trung Hiện | Nguyễn Đức Nguyên | 4 Nov | Testable targets for performance, security, privacy, availability, and platform scope |
| Initialize Spec Kit under `src/` | Đàng Trung Hiện | Trịnh Tấn Phát | 4 Nov | Generated Markdown, constitution, setup commit/PR, and reproducible setup note |
| Complete Spec Kit training: Nguyên | Nguyễn Đức Nguyên | Đàng Trung Hiện | 5 Nov | Individual, truthful training evidence |
| Complete Spec Kit training: Minh | Phạm Thái Minh | Nguyễn Đức Nguyên | 5 Nov | Individual, truthful training evidence |
| Complete Spec Kit training: Hiện | Đàng Trung Hiện | Phạm Thái Minh | 5 Nov | Individual, truthful training evidence |
| Complete Spec Kit training: Phát | Trịnh Tấn Phát | Phạm Thái Minh | 5 Nov | Individual, truthful training evidence |
| Maintain AI usage log and declaration | Nguyễn Đức Nguyên | Phạm Thái Minh | Throughout / 6 Nov | Dated log compiled from each member's actual use |
| Hold meetings and prepare Weekly Report | Nguyễn Đức Nguyên | Trịnh Tấn Phát | Throughout / 6 Nov | Actual minutes, attendance, decisions, Jira screenshots, report in required format |
| Export, cross-check, and package submission | Trịnh Tấn Phát | Nguyễn Đức Nguyên | 6 Nov | Markdown/PDF pair checks, Git log, package review, and ZIP |

This is a short remaining execution window, not a claim that the course's intended sprint was only one week. Do not mark a writing task Done solely because a file exists; the named reviewer must check it. Every document section needs its actual performer, reviewer, and editor line.

## 5. Meeting and evidence cadence

- **1 November Planning, proposed 20:00 ICT:** decide goal and assignments before work. Capture issue keys, owners, reviewers, dates, and decisions.
- **2 November Scrum 1, proposed 20:00 ICT:** each member gives done/next/blockers. Update Jira from actual progress; save a snapshot.
- **4 November Scrum 2, proposed 20:00 ICT:** review draft gaps, training, Spec Kit, and remaining time; save a snapshot.
- **5 November Review, proposed 20:00 ICT:** demonstrate completed outputs, record feedback and unfinished items. Use 6 November for final corrections, report and package before the 7 November cutoff.

Use `PA2-Sprint-2-Working-Schedule.md` only after its times are checked against team availability. A meeting invitation is a plan; attendance, minutes, Jira activity, and deliverable links are evidence of execution.

## 6. Risks and explicit mitigations

| Risk | Signal | Mitigation |
| --- | --- | --- |
| PAW history does not support PA1 meeting claims | PAW-10–13 are Done; the descriptions of PAW-10–12 say to record meetings only *if* they actually occurred | Verify what actually happened, record a dated correction where needed, and keep PA2 evidence separate. |
| 7 November cutoff time is unknown | Moodle shows a specific submission hour | Check the hour now; finish package by 6 November and submit with a buffer. |
| Scope exceeds four members' capacity | Drafts or Spec Kit slip by Scrum 1 | Prioritize the four graded PA2 parts; keep any PA2 scaffold small and optional; defer optional product refinements and log the change. |
| Spec Kit stalls | Setup cannot be reproduced or tutorials are unavailable | Run setup early, pair-review generated files, gather the official tutorial links, and record actual training completion. Defer the AI feasibility spike to early PA3. |
| Reports are written from memory | Missing attendance, status transitions, or evidence | Take notes during each real meeting and update Jira on the same day; capture screenshots at both Scrum meetings. |
| PA3 specification workload explodes | The PA2 Vision commits many detailed functions without enough time for one specification and prototype per use case | Agree the smallest truthful functional scope for each group in PA2, make a traceability table from Vision features to use cases, and begin use-case sketches during PA2 if graded deliverables are on track. |
| PA5 becomes an integration sprint for too much unfinished work | The PA3/PA4 builds contain only the minimum three groups while six remain | Build shared infrastructure with groups 1/4/2, target additional groups 5/7/6/3 by B2, prove AI integration before PA5, and reserve PA5 time for testing and fixes. |

## 7. Boundary for PA1

Treat PA1 as a historical submission with specific records to audit, not as a wholly invalid project. The proposal, survey, contract, repository commits, and screenshots are separate facts from whether each ceremony occurred.

| PA1 Jira items | Treatment after team verification |
| --- | --- |
| PAW-1–9 and PAW-14–21: setup, documents, reviews and evidence | Keep `Done` where the described output really exists; add links or a dated clarification if the Jira description or completion claim overstates what was finished. Do not bulk-reopen or delete the 21 issues. |
| PAW-10–13: Planning, two Scrum meetings and Review records | `Done` does not establish that a meeting happened. The descriptions of PAW-10–12 are conditional. If a meeting did not occur, add a dated correction and use a truthful issue state or resolution with Hien (for example Cancelled/Won't Do if available, or reopened and clearly labeled if the workflow has no cancellation state). Do not create a replacement meeting with an old date. |
| `PA1 - Final Review` sprint and the old four-sprint calendar | Preserve the historical dates in Jira unless they are factual entry errors. Explain the mismatch in the PA2 Project Plan and use a new PA2 Sprint with real dates. |

Confirm factual claims with the team and correct inaccurate records with a dated note. The PA2 Plan can state that tracking improves from Sprint 2 onward without presenting retroactive activity as evidence.
