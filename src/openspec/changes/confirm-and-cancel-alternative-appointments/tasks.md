## 1. Requirements and review

- [x] 1.1 PAW-56 records D9-A, BR15, AC17 and the separate AC18 regression in the working specification.
- [ ] 1.2 Have the team review the proposal, both deltas, design and tasks against PR #35. Record review evidence and ensure implementation and verification work each have a Jira issue with one assignee before starting.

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
- [ ] 4.2 Obtain another member's code review. After implementation and checks, sync the accepted deltas, archive the change and record AI use. Carry the rule change and regression evidence into the PA5 working documents without rewriting earlier submissions.
