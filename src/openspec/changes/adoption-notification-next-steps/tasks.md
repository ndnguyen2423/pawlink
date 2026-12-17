## 1. Review and planning

- [ ] 1.1 Team review (Nguyên) of the proposal, delta spec, design and tasks before any code
- [ ] 1.2 Create `feature/PAW-94-adoption-notification-next-steps` from the latest `dev`; record the tested commit

## 2. Descriptions

- [ ] 2.1 Reproduce first: render the list from real adoption rows and record the missing next step for the three pairs
- [ ] 2.2 Add `information_requested` (user), `information_provided` (shelter) and `application_rejected` (user) with Vietnamese status, actor and next step; check the links by role

## 3. Guard from real events

- [ ] 3.1 Integration test over the real adoption, appointment and intake flows: every stored `(type, recipient kind)` has a description; an orphan description is reported
- [ ] 3.2 Render `NotificationList` from the stored rows for each role and assert heading, actor, next step, link and recipient
- [ ] 3.3 Test question, answer, rejection for both roles: privacy for another User, another shelter and revoked Staff, and no duplicate or extra notice; remove the source-scan test

## 4. Verification and handover

- [ ] 4.1 Run the full web tests, soak (`SOAK_ROUNDS=50`), access probe, lint, typecheck, format check and build; save logs under `docs/PA submission/PA5-2026/evidence/`
- [ ] 4.2 Open the PR to `dev` with the role, three manual steps, test results and shared files changed
- [ ] 4.3 After review: sync the delta, archive the change and append the AI-LOG record
