# E - Development Tools and Process Setup
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

**Project:** PawLink  
**Group:** Apocalypse  
**Team size:** 4 members

## 1. Scrum Process
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

The team will follow Scrum throughout the project. Each Project Assignment (PA) corresponds to one Sprint of approximately two to three weeks. Each Sprint includes one Sprint Planning meeting, two Scrum meetings spread across the Sprint, and one Sprint Review meeting.

During Sprint Planning, the team defines the Sprint goal, selects the work to be completed, and assigns each task to one member before work begins. In the Scrum meetings, members share completed work, next steps, and blockers. During the Sprint Review, the team reviews the completed deliverables and records feedback.

Following the instructor's latest announcement, **PA1 does not require Weekly Reports**. Weekly Reports will apply from the following PAs. The team will still follow the Scrum meeting schedule stated above for PA1.

## 2. Required Tools and Their Use
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

| Tool | Team use | PA1 setup |
|---|---|---|
| Moodle | Receive course announcements and submit assignments. | Confirmed. |
| Course Facebook group or equivalent | Follow general notifications, class discussions, and questions and answers. | Confirmed. |
| Zalo and Discord | Support team discussions, progress updates, and blocker reporting. Members aim to respond within 24 hours as agreed in the Team Contract. | Confirmed. |
| Google Meet | Hold online Sprint and project meetings. | Confirmed. |
| Jira | Manage project work using a Scrum board, Sprint, task assignments, and workflow statuses. | Confirmed — Figure E1 shows the Jira task records and assignments. |
| GitHub and Git | Store source code and Markdown documentation and maintain project history. | Confirmed — Figure E2 and the Git log are shown in Section 4. |
| Spec Kit | Support specification-driven development from requirements to implementation. | Setup begins from PA2. |
| AI coding platforms | Support learning and implementation through educational AI coding accounts. | Confirmed — all four members have educational accounts. |

Jira is the main task-management tool, while GitHub stores the project's code and documentation. Team communication tools support coordination but do not replace task records or version-controlled decisions.

## 3. Jira Task Management
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

The Jira project is named **PawLink** with project key **PAW**. The Scrum Sprint is named **PA1 - Final Review** and currently contains **21 tasks**. The board uses the workflow `To Do` → `In Progress` → `Done`.

Every project activity, including documentation, coding, testing, setup, and self-training, must be recorded in Jira. Each task must have exactly one assignee and must record its creation date, assignment date, and actual completion date. A task must be created and assigned before work begins, then moved to `Done` only when the work is actually completed.

Task assignments are distributed according to the members' actual responsibilities. Figure E1 shows the final Jira task list, including assignees, priorities, and completion status.

![PawLink Scrum backlog](./assets/jira-pa1-final-board.png)

*Figure E1. PawLink Jira task list showing 21 recorded PA1 tasks, their assignees, priorities, and completion status.*

## 4. Git and Repository Workflow
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

The repository follows the course structure and keeps PA1 sources and assets together:

```text
src/                         # application source code
docs/
  PA1-2026/                  # PA1 Markdown files and assets
  management/                # plans, meeting records, and Git log export
  requirements/              # requirements and use cases
  analysis-and-design/       # architecture, diagrams, and UI design
test/                        # test plans, cases, and reports
```

The agreed workflow uses `main` for stable reviewed work and `dev` for integration. Work is developed on `feature/<JIRA-KEY>-<short-name>` branches, while documentation or repository maintenance can use `chore/<JIRA-KEY>-<short-name>` branches. Changes are merged into `dev` through pull requests, and integrated work is later merged into `main` after review.

The GitHub repository is **Private**, as shown in Figure E2. The screenshot also shows the `docs/`, `src/`, and `test/` folders on `main`. API keys, passwords, credentials, and access tokens must never be committed; local secrets must be stored in ignored environment files or an appropriate secret store.

![PawLink private GitHub repository](./assets/github-pa1-repository.png)

*Figure E2. PawLink's private GitHub repository on `main`, showing the top-level folders and commit history entry point.*

The repository's current Git log is:

```text
ba24dac  2026-10-23  Merge pull request #2 from ndnguyen2423/dev
b29d2a4  2026-10-23  Merge pull request #1 from ndnguyen2423/chore/SCRUM-5-organize-docs
d3ecc86  2026-10-23  SCRUM-5 reorganize project documentation
3e532fa  2026-10-23  docs: add PA1 documents and project skeleton
add2171  2026-10-23  docs: add PawLink project overview
2eb4387  2026-10-23  Initial commit
```

## 5. Specification and AI Coding Setup
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

We will set up Spec Kit from **PA2** after receiving the detailed instructions from the instructor.

All four members have registered for free educational AI coding accounts, such as GitHub Copilot for Students. We use these tools to support self-learning and development. Before adding AI-generated code to PawLink, we review and test it to make sure it works correctly and follows the team's standards.

## 6. PA1 Evidence and Completion Check
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

| Evidence item | Status | Evidence |
|---|---|---|
| Jira task records and assignments | Completed | Figure E1 shows the final task list, assignees, priorities, and completion status. |
| GitHub repository structure, Private setting, and Git history | Completed | Figure E2 shows the Private repository and top-level folders; the Git log is listed below it. |

The required PA1 setup and evidence listed above are complete. Spec Kit setup begins from PA2.
