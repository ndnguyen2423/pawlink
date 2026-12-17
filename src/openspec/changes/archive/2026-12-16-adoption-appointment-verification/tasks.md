## 1. Setup

- [x] 1.1 Review of this plan by Nguyên; create the branch from the latest `dev`; record the tested commit
  - Exception: no record shows a review of this plan before the work started. The first review of the work is Nguyên's on PR #39 (comment 2026-12-16 18:22 UTC, then changes requested). The tick covers the branch, the commit and the logs only.
- [x] 1.2 Reset the local database, migrate and seed; record the real output

## 2. Cross-context tests

- [x] 2.1 Two Users apply for one pet; one hold, one Waitlisted; concurrent approvals over repeated rounds
- [x] 2.2 Policy changes while a form is open: refused as changed, new text shown, earlier snapshot unchanged, fresh submission accepted
- [x] 2.3 Choose one of several times: others of the same request and type cancelled, other types and requests unchanged, one combined notice per party
- [x] 2.4 Stale visit after approval for handover cannot be confirmed or countered; cancel and decline still work
- [x] 2.5 Reschedule and cancel keep the request status; no-show changes only the appointment
- [x] 2.6 Further review: request stays Approved for Visit, handover is blocked, the conclusion cites the visit, then handover works (UC22-A2)
- [x] 2.7 Real handover: Completed and Adopted only after Staff confirmation; repeated and concurrent confirmation have one effect

## 3. Defects

- [x] 3.1 For each failure: record steps, expected and actual result; fix it with a regression test when the rule is already approved; otherwise raise it for review
- [x] 3.2 Re-run and keep the first failed result alongside the passing one

## 4. Evidence and handover

- [x] 4.1 Run the full web tests, soak (`SOAK_ROUNDS=50`), access probe, lint, typecheck, format check and build; save logs under `docs/PA submission/PA5-2026/evidence/`
- [x] 4.2 Give Nguyên the test data and regression results for PAW-79 and PAW-83; open the PR with role, three manual steps and results
  - Exception: the PR was opened on 2026-12-16 03:26 UTC with an empty description; role, steps and results were added to it after Nguyên's review on 2026-12-17 (see the PR). The test data and results are in the evidence folder `docs/PA submission/PA5-2026/evidence/adoption-appointment-verification/`; no record shows that PAW-79 or PAW-83 received them.
- [x] 4.3 After review: archive the change and append the AI-LOG record
  - Exception: the change was archived on 2026-12-16 at about 10:24 ICT, before the PR was opened (10:26 ICT) and before any review, so the "after review" condition was not met. The PR was still at "changes requested" when this note was written.
