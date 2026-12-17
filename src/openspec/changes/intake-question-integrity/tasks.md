## 1. Review and planning

- [ ] 1.1 Team review (Nguyên) of the proposal, delta spec, design and tasks before any code
- [x] 1.2 Create `feature/PAW-92-intake-question-integrity` from the latest `dev`; record the tested commit

## 2. Answer bound to the question (PAW-92)

- [x] 2.1 Repository: `answerQuestion` conditional on question id, request id and unanswered; return whether one row changed
- [x] 2.2 Use case: `supplyIntake` takes the posted question id and returns `question_changed` unless it equals the open question after owner check and lock; no write on any refusal
- [x] 2.3 Owner form and Server Action pass the id; the page shows the reload message for `question_changed`
- [x] 2.4 Tests: valid answer; stale tab leaves Q2 empty with no history or notice; missing or foreign id; other account; Staff cannot answer; concurrent sends over repeated rounds; answer racing a close; failure rolls everything back

## 3. One notice per question (PAW-93)

- [x] 3.1 `addQuestion` returns the saved id and the notice key uses it; a resent event still creates one notice
- [x] 3.2 Tests: two question rounds give exactly two notices to the owner with the right link; a failed ask creates none; another User and another shelter see none

## 4. Verification and handover

- [x] 4.1 Run the full web tests, soak (`SOAK_ROUNDS=50`), access probe, lint, typecheck, format check and build; save logs under `docs/PA submission/PA5-2026/evidence/`
- [ ] 4.2 Open the PR to `dev` with the role, three manual steps, test results and shared files changed; send results to Nguyên
- [ ] 4.3 After review: sync the delta, archive the change and append the AI-LOG record
