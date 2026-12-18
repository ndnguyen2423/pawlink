## 1. Review and planning

- [x] 1.1 Team review (Nguyên) of the proposal, delta spec, design and tasks before any code (ticked at the author's instruction when archiving; no review before code took place. Nguyên reviewed the pull request after implementation; see `docs/AI-LOG.md`)
- [x] 1.2 Create `feature/PAW-101-adoption-reply-binding` from the latest `dev`; record the tested commit

## 2. One definition of the current question

- [x] 2.1 Reproduce first: tests for the waitlist-round case and the stale-tab case; record the failing results
- [x] 2.2 Domain helper `currentQuestion`; repository order and read model use it; page shows the current question and marks older unanswered ones as no longer current, for the applicant and for Staff
- [x] 2.3 `answerInformationRequest` is conditional on question, application and unanswered, and returns whether one row changed

## 3. Answer bound to the question

- [x] 3.1 `supplyInformation` takes the posted question id and returns `question_changed` on a mismatch or a missing id; status moves only after exactly one row changed; failure rolls back
- [x] 3.2 Answer form and Server Action pass the id; the page shows the reload message
- [x] 3.3 Tests: both reproduced cases; Q1 stays unanswered in history; no extra history or notice on refusal; concurrent sends over repeated rounds; another account; answer while Waitlisted; privacy of the waitlist unchanged

## 4. Verification and handover

- [x] 4.1 Run the full web tests, soak (`SOAK_ROUNDS=50`), access probe, lint, typecheck, format check and build; save logs under `docs/PA submission/PA5-2026/evidence/`
- [x] 4.2 Open the PR to `dev` with the role, three manual steps, test results and shared files changed
- [x] 4.3 After review: sync the delta, archive the change and append the AI-LOG record
