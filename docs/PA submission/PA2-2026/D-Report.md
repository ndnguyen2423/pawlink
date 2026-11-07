# D - AI Usage Report and Weekly Report
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Nguyễn Đức Nguyên

- **Project:** PawLink
- **Team:** Apocalypse (Group 11)
- **Course:** Introduction to Software Engineering - PA2-2026
- **Sprint:** Sprint 2, planned for 2-6 November 2026

During Sprint 2, we updated our Project Plan, wrote the Vision Document, completed the training evidence, and prepared the specification workflow for later development. Several Jira tasks were closed on 7 November, after the planned Sprint end. The PawLink features and builds described in Parts A and B are plans for PA3-PA5.

## 1. AI Usage Report
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Nguyễn Đức Nguyên

### 1.1 AI Usage Declaration
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Nguyễn Đức Nguyên

We used ChatGPT to help interpret the PA2 brief and improve the English and structure of our documents. We also used OpenAI Codex for specification-tool setup and Part D editing. We checked suggestions against the PA2 brief, our [Project Plan](A-Project-Plan.md), [Vision Document](B-Vision-Document.md), [Part C](C-Spec-Kit-Evidence.md), Jira, and PawLink's approved business rules. We revised the wording and kept the final scope and decisions with our team. AI pet matching was a planned PawLink feature, not a feature implemented in PA2.

### 1.2 Detailed Usage Log
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Nguyễn Đức Nguyên

| When and tool (ICT) | What we used it for | What we changed or checked |
| --- | --- | --- |
| 2 Nov 2026 - ChatGPT | Broke down the PA2 requirements and suggested work for Parts A-D. | We used the [PA2 brief](../../PA%20requirements/PA2-2026/PA2-2026.pdf) to set the scope and organize the [Project Plan](A-Project-Plan.md) and Jira work. |
| 2 Nov 2026 - OpenAI Codex, GPT-6 | Helped set up the original Spec Kit files under src and started our [AI usage log](../../AI-LOG.md). | We checked the setup with Spec Kit CLI commands and reviewed the changed files. The [AI log](../../AI-LOG.md) has the command results. |
| 4 Nov 2026 - ChatGPT | Suggested clearer wording for the [Vision Document](B-Vision-Document.md) introduction, positioning, stakeholder needs, and product overview. | We kept the problem statement and user needs aligned with the PawLink proposal, including public Guest access and the User and Shelter Staff roles. |
| 4 Nov 2026 - ChatGPT | Helped describe the nine planned product features in [Part B](B-Vision-Document.md). | We checked each description against the agreed MVP scope and kept AI matching as discovery support rather than an adoption decision. |
| 4-5 Nov 2026 - ChatGPT | Reviewed the Adoption Mermaid workflow in [Part B](B-Vision-Document.md). | We kept the Published and Available eligibility rule, the required visit, and staff confirmation of the final handover, as set out in the [business baseline](../../requirements/Lu%E1%BB%93ng%20%C4%90%E1%BB%93%20%C3%81n.md). |
| 4-5 Nov 2026 - ChatGPT | Reviewed the Animal Intake Mermaid workflow in [Part B](B-Vision-Document.md). | We kept Owner Surrender and Found Animal as separate request types and made Received depend on staff confirmation of physical handover. |
| 4-5 Nov 2026 - ChatGPT | Suggested clearer non-functional requirements for security, performance, and AI matching in [Part B](B-Vision-Document.md). | We kept privacy and shelter-access rules and stated response-time and matching figures as targets for later tests. |
| 5 Nov 2026 - ChatGPT | Helped refine Part B wording, section transitions, and status terminology. | We shortened repeated explanations and checked that the edit did not add features outside the agreed scope. |
| 6 Nov 2026, 19:03 and 20:11 - OpenAI Codex, GPT-6 | Helped move our specification setup from Spec Kit to instructor-approved OpenSpec and update the constitution. | We checked OpenSpec initialization and validation. [Part C](C-Spec-Kit-Evidence.md), the [AI log](../../AI-LOG.md), and [PR #23](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/pull/23) record the change. |
| 7 Nov 2026 - ChatGPT | Helped organize the AI Usage and Weekly Report using Parts A-C and Jira. | We aligned task names, Sprint dates, and the OpenSpec change with the project documents. |
| 7 Nov 2026, 22:33 - OpenAI Codex, GPT-6-sol | Helped edit Part D and add the Jira images and Git history links. | We checked the Markdown links, compared the Jira dates with the planned Sprint window, and kept the product features as future work. |

## 2. Weekly Report
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Nguyễn Đức Nguyên

### 2.1 Sprint Planning
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

We held Sprint Planning on **2 November 2026, 22:00-23:45 ICT**, through Google Meet. Nguyễn Đức Nguyên, Phạm Thái Minh, Đàng Trung Hiện, and Trịnh Tấn Phát attended. We planned Sprint 2 for **2-6 November** and aimed to prepare the Project Plan, Vision Document, specification setup and training evidence, AI Usage Report, and Weekly Report. The [Sprint working schedule](../../management/PA2-Sprint-2-Working-Schedule.md) records the meeting.

We added and checked the following Jira issues after Planning:

| Work | Assignee | Review or follow-up |
| --- | --- | --- |
| Project Plan | Phạm Thái Minh - [PAW-25](https://hanggio2105.atlassian.net/browse/PAW-25) | Nguyễn Đức Nguyên - [PAW-27](https://hanggio2105.atlassian.net/browse/PAW-27) |
| Vision Document | Đàng Trung Hiện - [PAW-28](https://hanggio2105.atlassian.net/browse/PAW-28) | Nguyễn Đức Nguyên - [PAW-33](https://hanggio2105.atlassian.net/browse/PAW-33) |
| Spec Kit tutorial | Nguyên - [PAW-34](https://hanggio2105.atlassian.net/browse/PAW-34); Minh - [PAW-35](https://hanggio2105.atlassian.net/browse/PAW-35); Phát - [PAW-36](https://hanggio2105.atlassian.net/browse/PAW-36); Hiện - [PAW-37](https://hanggio2105.atlassian.net/browse/PAW-37) | Individual screenshots and learning summaries in [Part C](C-Spec-Kit-Evidence.md) |
| Specification setup and Part C | Trịnh Tấn Phát - [PAW-39](https://hanggio2105.atlassian.net/browse/PAW-39) | Nguyễn Đức Nguyên |
| Part D reports | Trịnh Tấn Phát - [PAW-40](https://hanggio2105.atlassian.net/browse/PAW-40) and [PAW-41](https://hanggio2105.atlassian.net/browse/PAW-41) | Nguyễn Đức Nguyên |
| Final review and package | Nguyễn Đức Nguyên - [PAW-42](https://hanggio2105.atlassian.net/browse/PAW-42) | Đàng Trung Hiện and Trịnh Tấn Phát |

### 2.2 Scrum Meeting 1
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Nguyễn Đức Nguyên

We tracked our early Sprint progress in Jira and Git:

| Member | Work during the early Sprint |
| --- | --- |
| Nguyễn Đức Nguyên | Coordinated PA2 work and took the Project Plan and Vision Document review tasks. |
| Phạm Thái Minh | Prepared the Project Plan, merged through [PR #18](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/pull/18) on 5 November. |
| Đàng Trung Hiện | Prepared the Vision Document, merged through [PR #19](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/pull/19) on 5 November. |
| Trịnh Tấn Phát | Took the specification setup, training-evidence compilation, and Part D tasks. |

### 2.3 Scrum Meeting 2
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Nguyễn Đức Nguyên

Our later Sprint work centered on the specification workflow and PA2 package. We ran into difficulty with the original Spec Kit setup and moved to OpenSpec with instructor approval.

Trịnh Tấn Phát initialized **OpenSpec 1.7.0** under src on **6 November 2026**. [Part C](C-Spec-Kit-Evidence.md) includes the configuration, constitution version 1.1.0, and all four members' Spec Kit tutorial evidence. The setup commit [d698d51](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/commit/d698d51) was authored on 6 November, and [PR #23](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/pull/23) was merged into dev on **7 November**. This prepared our process for later feature work.

### 2.4 Sprint Review
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Nguyễn Đức Nguyên

By 7 November, our PA2 deliverables and Jira tasks stood as follows:

| Deliverable | Result | Jira |
| --- | --- | --- |
| Project Plan | Five-Sprint roadmap, roles, risks, and future build targets 0.2, 0.3, 0.9, and 1.0. | PAW-25 and PAW-27 - Done |
| Vision Document | Nine planned feature groups, two Mermaid workflows, and measurable non-functional requirements. | PAW-28 and PAW-33 - Done |
| Setup and training | OpenSpec configuration and constitution; four tutorial screenshots and learning summaries. | PAW-34-37 and PAW-39 - Done |
| AI Usage and Weekly Reports | Both Part D reports prepared. | PAW-40 and PAW-41 - Done |
| Final package | PA2 review and packaging issue closed. | PAW-42 - Done |

### 2.5 Sprint Retrospective
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Nguyễn Đức Nguyên

The work in A-C and Jira gives us three useful lessons for PA3:

| What we observed | What we can do in PA3 |
| --- | --- |
| Parts A and B share the same MVP scope and keep adoption and intake decisions with shelter staff. | Carry these rules into use cases, OpenSpec changes, and acceptance criteria. |
| The specification setup changed near the PA2 deadline. | Set up and check the tools earlier while keeping the tutorial evidence. |
| Ten of the twelve PA2 issues below were closed after our planned Sprint end. | Leave more time between drafting, review, and packaging. |

Part A estimates Sprint 3 for **8-21 November 2026**, subject to the course schedule. Pet Discovery and Build 0.2 belong to that planned Sprint.

### 2.6 Jira Assignment and Progress Evidence
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Nguyễn Đức Nguyên

Our [PA2 Jira issue list](https://hanggio2105.atlassian.net/issues/?jql=key%20in%20(PAW-25%2CPAW-27%2CPAW-28%2CPAW-33%2CPAW-34%2CPAW-35%2CPAW-36%2CPAW-37%2CPAW-39%2CPAW-40%2CPAW-41%2CPAW-42)) showed all twelve tasks as **Done** on 7 November. Two were closed on 6 November and ten on 7 November, after the planned **2-6 November** Sprint window.

| Closed in Jira (ICT) | Issues |
| --- | --- |
| 6 Nov | [PAW-28](https://hanggio2105.atlassian.net/browse/PAW-28), [PAW-37](https://hanggio2105.atlassian.net/browse/PAW-37) |
| 7 Nov, about 17:43 | [PAW-34](https://hanggio2105.atlassian.net/browse/PAW-34), [PAW-35](https://hanggio2105.atlassian.net/browse/PAW-35), [PAW-36](https://hanggio2105.atlassian.net/browse/PAW-36) |
| 7 Nov, about 19:18-19:19 | [PAW-25](https://hanggio2105.atlassian.net/browse/PAW-25), [PAW-27](https://hanggio2105.atlassian.net/browse/PAW-27), [PAW-33](https://hanggio2105.atlassian.net/browse/PAW-33), [PAW-39](https://hanggio2105.atlassian.net/browse/PAW-39), [PAW-40](https://hanggio2105.atlassian.net/browse/PAW-40), [PAW-41](https://hanggio2105.atlassian.net/browse/PAW-41), [PAW-42](https://hanggio2105.atlassian.net/browse/PAW-42) |

**Figure 1.** Our PA2 Jira issue list shows task assignments, reviewers, statuses, update times, and due dates.

![PA2 Jira issue list and task assignments](evidence/jira/pa2-jira-issue-list.png)

**Figure 2.** The PawLink Jira Summary shows the project status and recent activity.

![PawLink Jira Summary and recent activity](evidence/jira/pa2-jira-summary.png)

### 2.7 Git History
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Nguyễn Đức Nguyên

Our [main-branch Git log](evidence/git/pa2-git-history.txt) shows the Project Plan and Vision Document commits from 5 November:

| Commit | Work |
| --- | --- |
| [cb1fb49](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/commit/cb1fb49) and [c0af8ca](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/commit/c0af8ca) | Project Plan draft and [PR #18](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/pull/18) merge. |
| [d6ba4d8](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/commit/d6ba4d8) and [044eef4](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/commit/044eef4) | Vision Document draft and [PR #19](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/pull/19) merge. |

Later PA2 work is in our [dev-branch Git log](evidence/git/pa2-dev-git-history.txt): [a00b53b](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/commit/a00b53b) synchronized the submission files on 6 November, [4330a42](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/commit/4330a42) merged OpenSpec on 7 November, and [d8ead45](https://github.com/ndnguyen2423/PawLink_IntroToSE_FIT_HCMUS/commit/d8ead45) updated PA2 planning and evidence later that day.
