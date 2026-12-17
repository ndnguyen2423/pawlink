# Implementation and verification checklist

**Owner** Phạm Thái Minh · **Reviewer** Nguyên · **Approval pending**

Local implementation requested by Minh on 17 December without another GitHub approval request. No team sign-off has been recorded. All times below are UTC+7 on 16 December 2026 unless stated otherwise. Unchecked items do not imply a test result.

## 1. Review before coding

- [ ] 1.1 Obtain Nguyên's approval of the proposal, both delta specs, design and tasks. Record the decision and any amendments.
- [ ] 1.2 Confirm provider, model, quota, safe server configuration and privacy checks for M1. If access is blocked, record the blocker and notify Nguyên. Keep M2 fixtures independent.
- [ ] 1.3 Confirm the 1,000-character bound, proposed ranking, top-three limit, unsupported fields, evidence-based explanations and shared 20-second budget.

## 2. PAW-72 · M1 · Live extraction · 12:00

- [x] 2.1 Connect the existing preview and sign-in path to the protected entry point. Test guest, expired session, Staff and forged role submissions before any matching work (M1-01–02).
- [x] 2.2 Implement server input screening, outbound minimization, secret handling and safe logging. Inspect requests and browser responses with synthetic sensitive data (M1-03–04).
- [x] 2.3 Implement the local Qwen adapter and closed response validator. Test separate hard and soft conditions, unsupported requirements and correction of ambiguous input (M1-05–07).
- [x] 2.4 Enforce safe failure and timeout outcomes, with a working Discover link. Coordinate the five dedicated error simulations with PAW-74 (M1-07–08).
- [x] 2.5 Capture a real signed-in request with redacted input, validated criteria, model, time, duration and outcome. Keep M1 unconfirmed if only a fixture succeeds (M1-05).
- [ ] 2.6 Confirm the fixed 20-case set with Nguyên. Local results are available separately. Record the actual numerator out of 20 against the 18/20 target, failures and separate ambiguous cases (M1-09).

## 3. PAW-73 · M2 · Ranking and explanations · 20:30

- [x] 3.1 Use PR #41's MatchingCandidateReader.eligibleCandidates() for the full pool and test the visibility matrix and every mandatory condition using isolated PA4 fixtures (M2-01–02).
- [x] 3.2 Implement and unit-test preference scoring, duplicates, unknowns, ties, global ranking and the result cap (M2-04–06).
- [x] 3.3 Validate model explanation references and render reasons, unknowns and UC05 links. Reject invented facts, invalid outputs and adoption claims (M2-07–08).
- [x] 3.4 Recheck eligibility and facts after provider latency. Test hide, hold, fresh searches, old URLs, empty results and unchanged business state (M2-03, M2-07, M2-09).
- [ ] 3.5 Repeat the seed cases with H4 after integration. Give Nguyên the input, actual result, pet IDs, test environment and clear live or simulated labels for N4.

## 4. Review and handoff

- [x] 4.1 Run focused tests, database integration tests, UI checks, lint, typecheck and build against the implementation. Record commands, actual results and any remaining failures.
- [ ] 4.2 Send each working increment to Nguyên for review with the Jira key, actor, three reproduction steps, test outcomes and shared files touched. Mask secrets and personal data.
- [ ] 4.3 Rehearse the combined flow before the 21:00 integration check. Demonstrate manual discovery if the provider fails. Keep M3, M4 and CN3 separate.
- [ ] 4.4 After acceptance, sync the two capabilities, archive this change and append the full verified AI usage record to `docs/AI-LOG.md`. Do not fabricate dates, approvals or outcomes.

## 5. Follow-up from Jira on 17 December

- [x] 5.1 PAW-98 · Document local inference cost, limits, retention and readiness. Run a real model separately from simulated dropped and weakened size responses (M1-10).
- [x] 5.2 PAW-98 · Test fictional contact information with provider and logging spies (M1-11).
- [x] 5.3 PAW-99 · Test four contenders, a new explanation for the fourth, old URLs and a fresh search using the matching reader contract (M2-10).
- [x] 5.4 PAW-99 · Simulate the shared deadline, repeated change and full-pool recheck before declaring an empty result (M2-11).
- [ ] 5.5 Team confirmation of the tie-break, three-item cap and provider plan. No review request sent in this session.

## 6. UC13 regression checks (PAW-98)

- [x] 6.1 PAW-72 · Block contact details, inspect the minimized provider request and verify zero outbound calls or logs for rejected inputs (M1-12).
- [x] 6.2 PAW-73 · Verify trailing requirements against small and large cats with simulated and live model output (M1-13).
