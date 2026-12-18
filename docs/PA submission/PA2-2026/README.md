# PA2 Submission Workspace

This folder is the shared location for the group's authored PA2 deliverables. A file is not complete or approved just because it exists. Fill it with work and evidence that actually occurred, then have the named reviewer check it before marking the Jira task Done.

## Deliverables and ownership

| Part | Shared file | Owner / Jira task | Reviewer | Required evidence |
| --- | --- | --- | --- | --- |
| A — Project Plan (25 points) | `A-Project-Plan.md` | Phạm Thái Minh / [PAW-25](https://hanggio2105.atlassian.net/browse/PAW-25) | Nguyễn Đức Nguyên / [PAW-27](https://hanggio2105.atlassian.net/browse/PAW-27) | Matching PDF; schedule aligned with Jira. Draft history: [PR #18](https://github.com/ndnguyen2423/pawlink/pull/18). |
| B — Vision Document (25 points) | `B-Vision-Document.md` | Đàng Trung Hiện / [PAW-28](https://hanggio2105.atlassian.net/browse/PAW-28) | Nguyễn Đức Nguyên / [PAW-33](https://hanggio2105.atlassian.net/browse/PAW-33) | Matching PDF and Mermaid workflows. Draft history: [PR #19](https://github.com/ndnguyen2423/pawlink/pull/19); the shared copy uses the canonical filename above. |
| C — OpenSpec and training evidence (5 points) | `C-Spec-Kit-Evidence.md` | Trịnh Tấn Phát / [PAW-39](https://hanggio2105.atlassian.net/browse/PAW-39) | Nguyễn Đức Nguyên | Instructor-approved OpenSpec initialization record, `config.yaml`, ratified `constitution.md`, and individual Spec Kit tutorial training evidence for all four members. Package copies are under `src/openspec/`. |
| D — AI Usage Report (part of 5 points) | `D-AI-Usage-Report.md` | Trịnh Tấn Phát / [PAW-40](https://hanggio2105.atlassian.net/browse/PAW-40) | Nguyễn Đức Nguyên | Actual AI tools, prompts or transcript references, affected content, student edits, and validation. |
| D — Weekly Report (part of 5 points) | `D-Weekly-Report.md` | Trịnh Tấn Phát / [PAW-41](https://hanggio2105.atlassian.net/browse/PAW-41) | Nguyễn Đức Nguyên | Actual Planning, two Scrum meetings, Review, and Jira assignment/progress evidence. |
| Final review and packaging | This folder and submission archive | Nguyễn Đức Nguyên / [PAW-42](https://hanggio2105.atlassian.net/browse/PAW-42) | Đàng Trung Hiện and Trịnh Tấn Phát | Reviewed A–D Markdown/PDF, Git log, correct group ID, ZIP, and actual submission confirmation. |

PAW-39–42 have 6 November 2026 target due dates entered on 5 November. Do not treat those dates as decisions made in the 2 November Planning meeting. Jira is the current task/status source.

## Team workflow

1. Pull the latest `dev` before starting from the shared copy. A and B were merged into `main` through PRs #18 and #19; the PA2 integration PR brings their shared copies and the C/D scaffolds into `dev`.
2. Work only on the file assigned to you in Jira. Use a branch from `dev`, commit the Markdown/PDF or evidence for that task, and open a PR back to `dev`.
3. Keep `Performed by`, `Reviewed by`, and `Edited by` names truthful immediately below every section heading. Do not fill these in for people who have not done that work.
4. Keep the two Scrum meetings in the same Weekly Report. Record attendance, times, blockers, decisions, and progress only after the events happen.
5. Do not mark a task Done until its output is linked and reviewed. Keep the PA requirement PDFs and templates in `docs/PA requirements/`; do not put them in the submission ZIP.

## Packaging checklist

- [ ] Replace each `TBD` with a verified fact, or remove the placeholder if it does not apply.
- [ ] Review English, references, tables, and rendered Mermaid diagrams.
- [ ] Export readable PDF versions beside the Markdown files.
- [ ] Include required evidence and the actual Git log.
- [ ] Include the OpenSpec configuration and ratified constitution under `src/openspec/` in the package.
- [ ] Confirm the real group ID and package name `PA2-Group[GroupId].zip`.
- [ ] Submit before the exact 7 November cutoff time and retain the submission confirmation.
