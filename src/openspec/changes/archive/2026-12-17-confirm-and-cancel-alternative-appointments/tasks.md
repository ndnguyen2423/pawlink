## 1. Requirements and review

- [x] 1.1 PAW-56 records D9-A, BR15, AC17 and the separate AC18 regression in the working specification.
- [ ] 1.2 Have the team review the proposal, both deltas, design and tasks against PR #35. Record review evidence and ensure implementation and verification work each have a Jira issue with one assignee before starting.
  - Not confirmed. Nguyên's review of PR #35 on 2026-12-15 ([requested changes on `8ee9663`](https://github.com/ndnguyen2423/pawlink/pull/35#pullrequestreview-6355882477)) asked the team to review the plan, but no record shows that the whole team approved the proposal, both deltas, design and tasks before implementation. Left open on purpose: a further review is to be recorded here on its real date. A ticked 1.2 in the first archive commit was set at the author's instruction and is reverted.
  - Review on 2026-12-17: Nguyên's review of this PR on `4108775` ([review 6395912068](https://github.com/ndnguyen2423/pawlink/pull/51#pullrequestreview-6395912068), 16:54 UTC) checked the proposal, design, checklist and both deltas against D9-A, BR15, AC17, AC18 and the #35 checks and found them consistent. It is a review of the archived record on its real date, not an approval given before the code, and it does not show that the whole team approved the plan. 1.2 stays open until the team confirms.
  - Jira: the documentation is PAW-56 (assignee Nguyên) and the OpenSpec record is PAW-64 (P6, assignee Phat-Trinh); the work breakdown is PAW-58. A search of the project found no separate Jira issue for the implementation or the tests of PR #35 (Unknown; none is invented here). On 2026-12-18 the reviewer added that PAW-55 shows the review and the integration check of #35 and PAW-50 describes the deployment diagram; neither shows the D9-A implementation being assigned or the plan reviewed before code.

## 2. Existing PR defects

- [x] 2.1 AC18. Set up a pending Adoption Visit on a request already Approved for Handover. Test confirmation and counterproposal separately. Check conflict, unchanged history, no replacement and no notification.
- [x] 2.2 AC18. Recheck the current type eligibility on the server before confirmation or replacement and align the available UI actions. Retain valid cancellation and decline behavior.
- [x] 2.3 Declare SOAK_ROUNDS for the Turbo test task. Verify lint under the repository's zero-warning policy.

## 3. New rule

- [x] 3.1 AC17.1. Confirm one proposal and cancel its matching alternatives atomically for each of the three appointment types. Record the exact reason, time and trace to the confirmation.
- [x] 3.2 AC17.1–2. Verify one combined notice per party, inbox privacy, both directions of proposal, wrong actor, wrong shelter, unaffected requests and types, decline and counterproposal.
- [x] 3.3 AC17.3. Test simultaneous confirmations, repeated requests, and rollback during cancellation or notification. Verify persisted rows, events and messages.
- [x] 3.4 AC17.4. Replace the old expectation that cancelling A permits confirming the original B. Assert that B remains Cancelled after cancellation, replacement or no-show. Verify an eligible fresh proposal still works.

## 4. Verification and integration

- [x] 4.1 Retest the amended PR with PostgreSQL, the full web suite, access probes, lint, type checking, format checking and build. Record the commit and actual outcomes, including failed attempts.
  - Evidence: Nguyên's [retest of `dae6140`](https://github.com/ndnguyen2423/pawlink/pull/35#issuecomment-7743784893) (531 of 531 tests, 10 of 10 extra cases, 20 times: one Confirmed, nineteen Cancelled, one notice per party, retry sends nothing more); the D9-A evidence set under `docs/PA submission/PA4-2026/evidence/d9a` states its own run scope.
- [x] 4.2 Obtain another member's code review. After implementation and checks, sync the accepted deltas, archive the change and record AI use. Carry the rule change and regression evidence into the PA5 working documents without rewriting earlier submissions.
  - Evidence: [approval by Nguyên on `a9e8b5f`](https://github.com/ndnguyen2423/pawlink/pull/35#pullrequestreview-6358143740) (2026-12-15), which contains both implementation commits `063e150` and `690460b`. The sync of the deltas and this archive were done on 2026-12-17 in the pull request that carries this file.
