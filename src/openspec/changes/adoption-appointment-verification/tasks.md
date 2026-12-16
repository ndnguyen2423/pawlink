## 1. Setup

- [ ] 1.1 Review of this plan by Nguyên; create the branch from the latest `dev`; record the tested commit
- [ ] 1.2 Reset the local database, migrate and seed; record the real output

## 2. Cross-context tests

- [ ] 2.1 Two Users apply for one pet; one hold, one Waitlisted; concurrent approvals over repeated rounds
- [ ] 2.2 Policy changes while a form is open: refused as changed, new text shown, earlier snapshot unchanged, fresh submission accepted
- [ ] 2.3 Choose one of several times: others of the same request and type cancelled, other types and requests unchanged, one combined notice per party
- [ ] 2.4 Stale visit after approval for handover cannot be confirmed or countered; cancel and decline still work
- [ ] 2.5 Reschedule and cancel keep the request status; no-show changes only the appointment
- [ ] 2.6 Further review: request stays Approved for Visit, handover is blocked, the conclusion cites the visit, then handover works (UC22-A2)
- [ ] 2.7 Real handover: Completed and Adopted only after Staff confirmation; repeated and concurrent confirmation have one effect

## 3. Defects

- [ ] 3.1 For each failure: record steps, expected and actual result; fix it with a regression test when the rule is already approved; otherwise raise it for review
- [ ] 3.2 Re-run and keep the first failed result alongside the passing one

## 4. Evidence and handover

- [ ] 4.1 Run the full web tests, soak (`SOAK_ROUNDS=50`), access probe, lint, typecheck, format check and build; save logs under `docs/PA submission/PA5-2026/evidence/`
- [ ] 4.2 Give Nguyên the test data and regression results for PAW-79 and PAW-83; open the PR with role, three manual steps and results
- [ ] 4.3 After review: archive the change and append the AI-LOG record
