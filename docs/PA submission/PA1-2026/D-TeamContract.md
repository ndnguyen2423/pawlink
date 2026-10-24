# D - Team Contract 
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Nguyễn Đức Nguyên

**Date created:** 22/10/2026  
**Effective period:** From 22 October 2026 until the project is completed and submitted  
**Project name:** PawLink

## 1. Team Roles and Responsibilities
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

Each member is a full-stack engineer and is responsible for collaborating, reviewing work, and contributing to the product. The roles below identify each member’s primary coordination responsibilities; they do not exempt anyone from contributing to design, implementation, testing, and documentation.

| Member | Coordination Role | Main Responsibilities |
|---|---|---|
| **Nguyễn Đức Nguyên** | Project Manager and Tester | Coordinate the project schedule, organize meetings, track tasks and milestones, communicate project updates, plan and perform testing, report bugs, and verify that fixes work as expected. |
| **Đàng Trung Hiện** | Developer | Design, implement, and maintain PawLink features; review code; help resolve bugs; and contribute to testing and documentation. |
| **Phạm Thái Minh** | Developer | Design, implement, and maintain PawLink features; review code; help resolve bugs; and contribute to testing and documentation. |
| **Trịnh Tấn Phát** | Developer | Design, implement, and maintain PawLink features; review code; help resolve bugs; and contribute to testing and documentation. |

All four members will contribute to full-stack development and collaborate on the application’s frontend, backend, data handling, and AI-powered pet matching. Role assignments define primary coordination responsibilities and do not restrict other members from contributing to those areas.

## 2. Communication Plan
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Nguyễn Đức Nguyên

- **Primary channels:** The team will use **Zalo and Discord** for quick communication, **Jira** for task and bug tracking, and **GitHub** for source control and code reviews. The team will use **Google Meet** for online meetings.
- **Meetings:** The team will hold a progress meeting at least **once a week** and arrange additional working sessions when integration or urgent issues require them. Members will notify the team in advance if they cannot attend.
- **Work updates:** Each member will report completed work, next steps, and blockers before or during the weekly meeting.
- **Response time:** Members should respond to project-related messages within **24 hours**. If a member is unavailable, they should share when they expect to respond. Decisions or issues that could affect the schedule should be clearly raised in the team channel.
- **Decisions and records:** Decisions that affect project scope, architecture, or workflows must be recorded in GitHub or the project documentation so that everyone can follow them.

## 3. Work Schedule and Deadlines
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

The project is expected to take approximately eight weeks, from October 24 to December 18, 2026. This team roadmap is divided into four two-week sprints. PA1 is the first two-week sprint; the dates and deliverables for later course assignments will follow the instructor's announcements. The business specification must be reviewed and agreed upon before implementation begins. Each sprint will include one Sprint Planning meeting, two Scrum meetings spread across the sprint, and one Sprint Review meeting, using the format in the course WeeklyReports document. The two Scrum meetings are the regular weekly progress meetings for that sprint; additional work sessions may be scheduled when needed.

| Sprint | Expected Outcome | Proposed Target Dates |
|---|---|---|
| 1 — PA1 and project setup | Complete A–E documents and required setup evidence; agree on business rules and acceptance criteria; create the private repository, initial branch structure, Jira board, repository skeleton, and AI coding accounts. No product feature implementation is required by PA1. | October 24–November 6, 2026 |
| 2 — Application foundation and pet discovery | Set up the application and database; implement the first vertical slice for authentication, roles, shelter and pet records, the availability/publication rules, and public discovery. | November 7–20, 2026 |
| 3 — Adoption and appointment workflows | Implement application submission and review, information requests, withdrawal, competing applications and waitlist, the mandatory visit, handover, and appointment lifecycle. | November 21–December 4, 2026 |
| 4 — Intake, AI matching, and integration | Implement Owner Surrender and Found Animal intake, physical receipt, AI matching MVP, integration, quality checks, documentation, and demo preparation. Reprioritize within the sprint if integration reveals a critical gap. | December 5–18, 2026 |

The instructor has confirmed that **Weekly Reports are waived for the entire PA1 sprint**. The team will still hold the one Sprint Planning meeting, two Scrum meetings, and one Sprint Review meeting required for PA1. From PA2 onward, the team will prepare Weekly Reports according to the course reporting schedule and include screenshots of Jira tasks. The exemption from PA1 Weekly Reports does not remove the requirement to track project tasks in Jira or to maintain each task's creation, assignment, and actual completion dates. The team will test features throughout development. If work falls behind, the team will reassess priorities and focus on the agreed MVP requirements before optional enhancements.

## 4. Code, Documentation, and Testing Standards
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Nguyễn Đức Nguyên

- **Technology stack:** React for the frontend, with Next.js providing the web application and backend server/API layer; TypeScript; and PostgreSQL configured in Docker Compose. The team will use a modular-monolith structure informed by Domain-Driven Design (DDD). Next.js route handlers will remain thin; business rules and use cases will live in their domain/application modules.
- **Repository and branches:** The GitHub repository will be **private**, as required by the course, and instructors/TAs will be granted access when requested. The Project Manager will prepare an initial repository skeleton on `main` and create a `dev` integration branch. Each member will create a feature branch from `dev` for assigned work and merge through a reviewed pull request. After integration checks pass, the team will merge `dev` into `main`. Jira is the canonical tool for tasks and bugs; GitHub is used for source control and code review.
- **Proposed repository structure:**
  ```text
  docs/
    PA submission/
      PA1-2026/                # PA1 submission files and supporting assets
      PA2-2026/                # future PA2 submission
    management/
    requirements/
    analysis-and-design/
    test/                       # test plans, cases, and reports
  src/
    app/                         # Next.js pages, route entry points, and presentation
    modules/
      pet/{domain,application,infrastructure}
      adoption/{domain,application,infrastructure}
      intake/{domain,application,infrastructure}
      appointment/{domain,application,infrastructure}
      matching/{domain,application,infrastructure}
    shared/                      # genuinely cross-domain utilities
  docker-compose.yml             # PostgreSQL service
  ```
  The folders are a starting modular-monolith proposal; the team will confirm module boundaries and keep domain rules independent of Next.js and database implementation details before feature work.
- **Coding conventions:** The team will use TypeScript consistently, follow the agreed domain boundaries when organizing code, and document naming, formatting, linting, folder structure, and run instructions in the repository before implementation begins.
- **Task management:** The team will use Jira following Scrum. Every project task, including report writing, coding, and self-training, must be logged and assigned to exactly one member before work begins. Each task must record its creation date, assignment date, and actual completion date. From PA2 onward, screenshots of all Jira tasks will be included in each required Weekly Report. PA1 is exempt from Weekly Reports, but the Jira task-recording rules still apply.
- Each code change must be pushed to the appropriate branch with a clear description. At least one other team member should review a change before it is merged into `dev`; integrated changes must be checked before `dev` is merged into `main`.
- The team will test features against the approved business specification and acceptance criteria. Testing must cover user and shelter staff permissions, valid workflow and status transitions, adoption and intake processes, appointment handling, notifications, and AI matching behavior.
- Tests must verify key business rules, including that only `Published` and `Available` pets are publicly visible; `On Hold`/`Adopted` pets and other applicants' request data remain private; users can withdraw an adoption application from every non-terminal status; cancelling an appointment does not by itself complete, reject, or close a request; and an animal is recorded as received only after physical handover is confirmed.
- The AI matching feature must use recorded pet information, identify important unknowns, and must not invent pet characteristics or approve or reject adoption applications.
- Bugs must be recorded, prioritized, and tracked. High-priority issues involving permissions, private data, pet availability, workflow status, or handover confirmation must be addressed before submission.
- Each member must register for a free educational account on an AI coding platform as required by the course. The team will record setup evidence in the E document without including API keys, passwords, or tokens.
- Project documentation must include setup and run instructions, feature descriptions, test account details using fictional data, MVP limitations, adoption guidance and FAQs, and demo instructions.

## 5. Accountability and Performance
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

The team will evaluate contributions based on completion of agreed tasks, work quality, participation in communication and reviews, and support for the team. Work will be assessed against the agreed task assignments and relevant acceptance criteria. Contributions such as documentation, design, testing, and coordination will also be considered.

If a member cannot complete a task or is not participating, they should inform the team as early as possible. The team will discuss the situation directly, understand the reason, agree on support or task reassignment, and record a revised target date.

If the issue continues after the team has agreed on a support plan, the team will document relevant discussions and the affected work, then contact the instructor for guidance under the course rules. The team will not remove a member or impose penalties outside the course rules.

## 6. Decision-Making Process
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Nguyễn Đức Nguyên

- The team will first discuss decisions with the goal of reaching consensus.
- If consensus cannot be reached after everyone has shared their views, the team will decide by majority vote. Each member has one vote.
- For reversible technical decisions that do not conflict with the approved business specification, the team may choose the simplest option that meets the MVP requirements and revisit it when more information is available.
- Any decision that changes an approved workflow, permission, status, transition rule, privacy requirement, handover rule, or AI limitation must be documented with its reason and impact. The related business specification and acceptance criteria must be updated before the change is implemented.
- If the team cannot agree on a change that affects a major business rule or course requirement, the team will ask the teaching assistant or instructor for guidance before proceeding.

## 7. Conflict Resolution
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

- Team members should raise conflicts promptly and discuss them respectfully, focusing on the issue and its impact rather than making personal criticisms.
- Each person involved should have an opportunity to explain their perspective. The team should then agree on a practical resolution, including any actions, responsible members, and target dates.
- If the people involved cannot resolve the conflict directly, the Project Manager will facilitate a discussion with the team.
- If the conflict remains unresolved or affects project progress, responsibilities, or participation, the team will document the issue and seek guidance from the teaching assistant or instructor.
- The team will not retaliate against a member for raising a concern in good faith.

## 8. Review and Update Process
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Nguyễn Đức Nguyên

The team will review this contract and the business specification:

- Before implementation begins, to confirm that the workflows, permissions, statuses, transition rules, MVP scope, and acceptance criteria are understood and agreed upon.
- At major project milestones or when the scope, schedule, task assignments, or business rules change significantly.
- When a member requests an update and explains the reason.

Any proposed change to the business specification must identify the affected workflow, rule, feature, or acceptance criterion and explain the impact on existing work. The team must review and agree on the change before updating the shared specification and implementing it.

All agreed updates to this contract must be added to the shared version. Team members will confirm the final version by signing it or using another method accepted by the team and the course.

## Team Acknowledgment
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

Each member confirms that they have read, understood, and agreed to this contract by updating their own row.

| Full Name | Role | Confirmation | Date |
|---|---|---|---|
| Nguyễn Đức Nguyên | Project Manager and Tester | Agreed | 22/10/2026 |
| Đàng Trung Hiện | Developer | Agreed | 22/10/2026 |
| Phạm Thái Minh | Developer | Agreed | 22/10/2026 |
| Trịnh Tấn Phát | Developer | Agreed | 22/10/2026 |
