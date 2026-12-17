## 1. Review and planning

- [x] 1.1 Team review (Nguyên) of the proposal, delta spec, design and tasks before any code
  - Exception: not performed. No record shows a review of the proposal, delta spec, design and tasks before code; Nguyên's Jira comment described the symptoms and preceded the proposal. His first review is on PR #50 at `8779feb` (2026-12-17 14:46 UTC), after the implementation and the archive.
- [x] 1.2 Create `feature/PAW-94-adoption-notification-next-steps` from the latest `dev`; record the tested commit

## 2. Descriptions

- [x] 2.1 Reproduce first: render the list from real adoption rows and record the missing next step for the three pairs
- [x] 2.2 Add `information_requested` (user), `information_provided` (shelter) and `application_rejected` (user) with Vietnamese status, actor and next step; check the links by role

## 3. Guard from real events

- [x] 3.1 Integration test over the real adoption, appointment and intake flows: every stored `(type, recipient kind)` has a description; an orphan description is reported
- [x] 3.2 Render `NotificationList` from the stored rows for each role and assert heading, actor, next step, link and recipient
- [x] 3.3 Test question, answer, rejection for both roles: privacy for another User, another shelter and revoked Staff, and no duplicate or extra notice; remove the source-scan test

## 4. Verification and handover

- [x] 4.1 Run the full web tests, soak (`SOAK_ROUNDS=50`), access probe, lint, typecheck, format check and build; save logs under `docs/PA submission/PA5-2026/evidence/`
- [x] 4.2 Open the PR to `dev` with the role, three manual steps, test results and shared files changed
  - Evidence: the PR was opened on 2026-12-17 12:57 UTC; the three manual steps (UC27: Staff ask for more information; the applicant answers and Staff see "Đang xem xét"; Staff reject and the applicant sees the reason) were added to its description after Nguyên's review at `afcd55c`. The assistant did not run them in a browser.
- [x] 4.3 After review: sync the delta, archive the change and append the AI-LOG record
  - Exception: the archive commit `8779feb` (2026-12-17 13:02 UTC) came after the PR was opened (12:57 UTC) and before Nguyên's first review (14:46 UTC), so the "after review" condition was not met. The PR was still at "changes requested" when this note was written.
