# E - Development Tools and Process Setup
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

**Project:** PawLink  
**Group:** Apocalypse  
**Team size:** 4 members

## 1. Scrum Process
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

The team will follow Scrum throughout the project. Each Project Assignment (PA) corresponds to one Sprint of approximately two to three weeks. Each Sprint includes one Sprint Planning meeting, two Scrum meetings spread across the Sprint, and one Sprint Review meeting.

During Sprint Planning, the team defines the Sprint goal, selects the work to be completed, and assigns each task to one member before work begins. In the Scrum meetings, members share completed work, next steps, and blockers. During the Sprint Review, the team reviews the completed deliverables and records feedback.

Following the instructor's latest announcement, **Weekly Reports are waived for the entire PA1 sprint**. The team will still hold the one Sprint Planning meeting, two Scrum meetings, and one Sprint Review meeting stated above. Weekly Reports will apply from PA2 onward. The PA1 exemption does not remove Jira task-recording requirements, including one assignee and creation, assignment, and actual completion dates for each task.

## 2. Required Tools and Their Use
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

| Tool | Team use | PA1 setup |
|---|---|---|
| Moodle | Follow course announcements and submit assignments. | Used as the course platform for PA1 announcements and submission. |
| Course Facebook group or equivalent | Follow general notifications, class discussions, and questions and answers. | Used as the course channel for announcements and class discussion. |
| Zalo and Discord | Support team discussions, progress updates, and blocker reporting. Members aim to respond within 24 hours as agreed in the Team Contract. | Used for team coordination, progress updates, and blocker reporting. |
| Google Meet | Hold online Sprint and project meetings. | Used for online project meetings. |
| Jira | Manage project work using a Scrum board, Sprint, task assignments, and workflow statuses. | Configured for PawLink — Figure E1 shows the `PAW` issue list and task-management fields; the configured Sprint is recorded below. |
| GitHub and Git | Store source code and Markdown documentation and maintain project history. | A private repository, branch workflow, and project history are documented in Figure E2 and the Git log below. |
| Spec Kit | Support specification-driven development from requirements to implementation. | Setup begins from PA2. |
| AI coding platforms | Support learning and implementation through educational AI coding accounts. | All four members have registered for free educational AI coding accounts. |

Jira is the main task-management tool, while GitHub stores the project's code and documentation. Team communication tools support coordination but do not replace task records or version-controlled decisions.

## 3. Jira Task Management
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

The Jira project is **PawLink** with project key **PAW**. Its configured Scrum Sprint is named **PA1 - Final Review**. Figure E1 documents the workspace's issue-list view, including the assignee, reporter, priority, and status fields. The board workflow is `To Do` → `In Progress` → `Done`.

Every project activity, including documentation, coding, testing, setup, and self-training, must be recorded in Jira. Each task must have exactly one assignee and must record its creation date, assignment date, and actual completion date. A task must be created and assigned before work begins, then moved to `Done` only when the work is actually completed.

![PawLink Scrum backlog](./assets/jira-pa1-final-board.png)

*Figure E1. PawLink Jira workspace in list view, showing the project key, 21-entry list, and task-management fields.*

## 4. Git and Repository Workflow
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

The repository groups shared documents by purpose and keeps assignment deliverables together. The current repository folder layout is:

```text
src/                         # application source code
docs/
  PA submission/
    PA1-2026/                # PA1 submission files A-E, figures, and evidence
  management/                # team records, plans, and reports
  requirements/              # shared business specification and use cases
  analysis-and-design/       # shared architecture, diagrams, and UI design
  test/                      # test plans, cases, and reports
```

The agreed workflow uses `main` for stable reviewed work and `dev` for integration. Work is developed on `feature/<JIRA-KEY>-<short-name>` branches, while documentation or repository maintenance can use `chore/<JIRA-KEY>-<short-name>` branches. Changes are merged into `dev` through pull requests, and integrated work is later merged into `main` after review.

The GitHub repository is **Private**, as shown in Figure E2. The current repository folder layout is shown above, and the Git history is recorded below. API keys, passwords, credentials, and access tokens must never be committed; local secrets must be stored in ignored environment files or an appropriate secret store.

![PawLink private GitHub repository](./assets/github-pa1-repository.png)

*Figure E2. PawLink's private GitHub repository at commit `ba24dac`; the screenshot documents the repository visibility setting as of that snapshot.*

As checked on 24 October 2026, the GitHub `dev` branch points to `ec0f2b7`, and `main` points to `f071ca8` after PR #7. These values are the GitHub history at the time of capture; pull requests merged afterwards, including the one that published this document update, are not listed here. Recent commits on these branches are:

```text
f071ca8  2026-10-24  docs: add GitHub merge screenshots to PA1 evidence (#6) (#7)
e121b38  2026-10-24  Merge pull request #5 from ndnguyen2423/dev
ec0f2b7  2026-10-24  docs: add GitHub merge screenshots to PA1 evidence (#6)
dc4b4f3  2026-10-24  Merge pull request #4 from ndnguyen2423/Nguyen
a0f61f6  2026-10-24  docs: organize PA1 submission package
c2dcb44  2026-10-24  Merge pull request #3 from ndnguyen2423/pa1-part-e
02eb338  2026-10-24  docs: complete PA1 Part E setup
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

All four members have registered for free educational AI coding accounts. The team uses these tools to support self-learning and development. Before adding AI-assisted code to PawLink, the team reviews and tests it against the project requirements and coding standards.

## 6. PA1 Evidence and Completion Check
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

| Evidence item | Status | Evidence |
|---|---|---|
| Jira Scrum workspace | Configured | Figure E1 shows the PawLink project, `PAW` issue list, and task-management fields. The configured Sprint is named `PA1 - Final Review`. |
| Repository configuration and folder layout | Documented | Figure E2 records the Private setting; [the repository tree](./evidence/Repository-Tree.txt) shows the current layout, and branch tips and recent commits are recorded below. |
| Four educational AI coding accounts | Registered | All four members have registered for free educational accounts and use AI tools to support learning and development. |

Figure E1 documents the Jira workspace configured for PawLink. The PA1 Weekly Reports exemption was confirmed by the instructor; Scrum meetings and Jira task tracking still apply. Spec Kit setup begins from PA2.
