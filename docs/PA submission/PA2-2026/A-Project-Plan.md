# A - Project Plan
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Project:** PawLink · **Team:** Apocalypse (Group 11) · **Version:** 0.2, PA2 baseline update

> Revision basis: PA1 and PA2 are treated as complete. The PA2 submission date was 2026-11-07. This version records planning changes since PA1 and the remaining plan from Sprint 3 (PA3). The Sprint 3 dates and all later dates remain subject to Jira and course schedule confirmation.

## 1. Introduction
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

This document records the project-planning updates introduced for PA2 and schedules the remaining work from PA3 through PA5. The product purpose and scope continue to follow the PA1 Project Proposal. Team roles continue to follow the PA1 Team Contract.

## 2. Project Overview and Updates Since PA1
**Performed by:** Phạm Thái Minh | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

PawLink's goals, target users, MVP scope, and product environment have not changed since PA1. They remain documented in the PA1 Project Proposal, Sections 1–3. The proposed technology stack remains as stated in the PA1 Team Contract, Section 4. These details are referenced here without repeating them.

| Planning item | PA1 baseline | PA2 update |
| --- | --- | --- |
| Sprint structure | The PA1 Team Contract proposed four approximately two-week Sprints. | Use five Sprints, one for each PA, as recommended in the PA2 brief. Sprints are expected to last about two to three weeks. |
| Completed work | Sprint 1 covered PA1 and project setup. | Sprints 1 and 2, corresponding to PA1 and PA2, are treated as complete. The remaining schedule begins with Sprint 3. |
| Remaining milestones | The PA1 roadmap did not detail a fifth Sprint. | Plan PA3 use-case deliverables and one end-to-end functional group in Sprint 3, two more functional groups and architecture deliverables in Sprint 4, then complete the product, test it, and demo it in Sprint 5. The detailed plan appears in Section 4. |

## 3. Project Organization
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

The team structure and role definitions have not changed since PA1. Refer to the PA1 Team Contract, Section 1, for member and role assignments. The PA2 plan adds the following project risks.

### 3.1 Risk Management
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Member unavailability | A late handoff can block a build or submission. | Flag expected delays in Zalo or Discord, link current work in Jira, and agree on reassignment and a revised due date with Nguyên if needed. Keep the reviewer involved so they have context for the handoff. |
| Environment and Spec Kit setup issues | Different local setups can block integration. | Keep setup instructions current. When the environment changes, verify initialization and database startup on a second machine and log setup failures with reproduction steps. |
| Scope creep | Extra features or late changes to workflow rules can crowd out MVP work. | Track requests in the backlog and assess their impact on Sprint capacity and the PA5 demo. Prioritize the nine agreed groups and update specifications and acceptance criteria before implementing approved rule changes. |
| Permission or workflow defects | A cross-shelter data leak or incorrect status transition can expose private data or make an unavailable pet appear adoptable. | Test public visibility, request ownership, staff boundaries, competing applications, cancellation, and physical handover rules before promoting builds. Assign defects in Jira and retest fixes. |
| LLM service or output problems | Rate limits or unsupported explanations can undermine matching. | Enforce eligibility in the application, test with fixed inputs and recorded attributes, and handle service failures and missing attributes explicitly. Verify live matching on the demo environment ahead of PA5. |

## 4. Project Plan
**Performed by:** Phạm Thái Minh | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

### 4.1 Sprint 3 — PA3 and the first full-stack functional group
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Provisional window:** 2026-11-08 to 2026-11-21. **Goal:** Incorporate available TA feedback into the revised PA1 documents, prepare the use-case deliverables, and implement Pet Discovery end to end. Confirm the dates and assignments against Jira at Sprint Planning.

| Task | Assignee | Reviewer | Due date | Jira |
| --- | --- | --- | --- | --- |
| Review TA feedback, revise the Project Plan, and record changes in the PA3 `Changes.md`. | Nguyên | Minh | 2026-11-11 | — |
| Revise the Vision Document and record changes in the PA3 `Changes.md`. | Minh | Nguyên | 2026-11-11 | — |
| Draft Mermaid use-case diagrams for the agreed functional groups and check coverage against the Vision Document. | Phát | Minh | 2026-11-12 | — |
| Prepare the Pet Discovery Spec Kit specification, implementation plan, and tasks for browsing, filtering, and viewing eligible pets. | Hiện | Minh | 2026-11-14 | — |
| Specify adoption, intake, and appointment use cases. Attach UI prototypes for their main and alternative flows. | Minh | Phát | 2026-11-16 | — |
| Specify authentication, shelter profiles and policies, and listing management. Attach UI prototypes. | Phát | Nguyên | 2026-11-16 | — |
| Specify pet discovery, AI matching, and adoption guidance and FAQs. Attach UI prototypes. | Nguyên | Hiện | 2026-11-16 | — |
| Implement and integrate Pet Discovery across UI, API, and PostgreSQL using the Spec Kit tasks. | Hiện | Phát | 2026-11-18 | — |
| Verify Build 0.2 with sample pets that cover published, unpublished, available, on-hold, and adopted states. Check search, filters, and direct detail URLs. | Nguyên | Minh | 2026-11-19 | — |
| Record the narrated Pet Discovery demo and verify the video link for submission. | Hiện | Nguyên | 2026-11-20 | — |
| Prepare the PA3 Weekly Report with meeting minutes and Jira screenshots. | Phát | Minh | 2026-11-20 | — |
| Prepare the PA3 AI Usage Report from each member's records. | Minh | Hiện | 2026-11-20 | — |
| Check the PA3 package and submit the reports, source code, Spec Kit artifacts, demo link, and Git evidence. | Phát | Nguyên | 2026-11-21 | — |

### 4.2 Sprint 4 — PA4, architecture, and two more functional groups
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**Window:** To be confirmed in Jira. Planned work:

| Workstream | Planned work |
| --- | --- |
| Revised use-case deliverables | Update the use-case model and specifications from TA feedback. Record changes in the PA4 `Changes.md`. |
| Architecture | Produce C4 System Context, Container, and representative frontend and backend Component diagrams, plus the deployment diagram. Check them against the implementation before submission. |
| Implementation | Implement Adoption Applications and Visit and Handover Coordination end to end with Spec Kit. Prioritize authentication, staff permissions, and the shelter and listing data those workflows need. Submit generated tests and narrated feature demos. |
| Intake and matching preparation | Start the Intake and AI Matching work in parallel where capacity permits. Validate the intake state model and handover dependencies, and test matching against a small set of recorded pet attributes. |
| Integration and reporting | Integrate and test Build 0.3, prepare the PA4 package, and submit the Weekly and AI Usage Reports. |

### 4.3 Sprint 5 — PA5, system testing, and final demo
**Performed by:** Phạm Thái Minh | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

**Window:** To be confirmed in Jira. Planned work:

| Workstream | Planned work |
| --- | --- |
| MVP completion | Complete remaining work across all nine functional groups early in the Sprint using Spec Kit. Integrate both intake types, shelter profiles and policies, staff listing management, AI matching, and adoption guidance and FAQs into the release candidate. |
| Functional testing | Review and refine Spec Kit tests. Select at least five use cases and write at least 10 functional test cases for each, including AI matching tests. Execute the cases, link failures to bug reports, and retest fixes. |
| Demo rehearsal | Rehearse with fictional data and both user roles. Demonstrate complete journeys for adoption, animal intake through physical receipt, and AI matching. Each member presents part of the demo. |
| Final submission | Update the final documentation, prepare the reflective and AI Usage Reports, and package the source code, Spec Kit artifacts, test evidence, and PA1–PA5 documents. |

### 4.4 Build plan
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

The team plans **four remaining builds for testing**. Tag each build and record its commit, test environment, and verification outcome in Jira or the test log.

| Build | Sprint | Target | Scope and verification |
| --- | --- | --- | --- |
| 0.2 | 3 | 2026-11-19 | Pet Discovery build. Verify catalogue, filters, detail pages, and public eligibility using persisted sample data. |
| 0.3 | 4 | Late in the Sprint | Integrated adoption and appointment workflows. Verify staff and user permissions, application state changes, appointment handling, and regression coverage for Pet Discovery. |
| 0.9 | 5 | Early in the Sprint, before formal testing | Release candidate covering all nine functional groups. Run the formal functional tests with both roles and log defects. |
| 1.0 | 5 | Late in the Sprint, before the demo rehearsal | Final candidate after fixes. Re-run failed cases and affected regressions, then use the verified build for the PA5 demo. |

### 4.5 Scrum and Jira Tracking
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

Continue the Scrum, Jira, and GitHub processes documented in the PA1 Development Tools and Process Setup. Confirm the remaining Sprint dates and assignments on Jira before each Sprint. Use the agreed Jira schedule when preparing the Weekly Reports.

**References:** PA1 Project Proposal, Sections 1–3, and PA1 Team Contract, Sections 1, 3, and 4. PA2–PA5 assignment briefs and the course Weekly Reports instructions.
