# Implementation and verification checklist

**Owner** Phạm Thái Minh · **Reviewer** Nguyên

[Nguyên’s review of `888f057`](https://github.com/ndnguyen2423/pawlink/pull/46#pullrequestreview-6393567074) requested changes on 17 December 2026. [The subsequent review of `d1352f7`](https://github.com/ndnguyen2423/pawlink/pull/46#pullrequestreview-6394481132) confirmed M1-14 and M2-11 and identified the closing-phrase issue in M1-15. The recorded review covers defects and does not establish team sign-off on the open decisions. The original milestones below use UTC+7 on 16 December 2026 unless stated otherwise.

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
- [x] 4.2 Submit [PR #46](https://github.com/ndnguyen2423/pawlink/pull/46) to Nguyên with Jira references, reproduction steps, test outcomes and shared files.
- [ ] 4.3 Rehearse the combined flow before the 21:00 integration check. Demonstrate manual discovery if the provider fails. Keep M3, M4 and CN3 separate.
- [ ] 4.4 After acceptance, sync the two capabilities, archive this change and append the full verified AI usage record to `docs/AI-LOG.md`. Do not fabricate dates, approvals or outcomes.

## 5. Follow-up from Jira on 17 December

- [x] 5.1 PAW-98 · Document local inference cost, limits, retention and readiness. Run a real model separately from simulated dropped and weakened size responses (M1-10).
- [x] 5.2 PAW-98 · Test fictional contact information with provider and logging spies (M1-11).
- [x] 5.3 PAW-99 · Test four contenders, a new explanation for the fourth, old URLs and a fresh search using the matching reader contract (M2-10).
- [x] 5.4 PAW-99 · Simulate the shared deadline, repeated change and full-pool recheck before declaring an empty result (M2-11).
- [ ] 5.5 Team confirmation of the tie-break, three-item cap and provider plan.

## 6. UC13 regression checks

- [x] 6.1 PAW-72 · Block contact details, inspect the minimized provider request and verify zero outbound calls or logs for rejected inputs (M1-12).
- [x] 6.2 PAW-73 · Verify trailing requirements against small and large cats with simulated and live model output (M1-13).
- [x] 6.3 PAW-98 · Check local mandatory and optional suffixes, ambiguous input and preservation of the minimized model request (M1-14).
- [x] 6.4 PAW-99 · Verify a second change from a replacement to an empty list and distinguish an initially stable empty list (M2-11, M2-09).
- [x] 6.5 PAW-98 · Check closing phrases with both model labels, genuinely introductory cues, unresolved requirements, outgoing hints and a live model (M1-15).
- [x] 6.6 PAW-99 · Discard late reads after the shared deadline and preserve the timely empty recheck (M2-12, M2-09).
- [x] 6.7 PAW-73 · Reject unissued explanation codes per candidate and check the manual route in Chrome with simulated responses (M2-13, M2-08).

## 7. PAW-111 · UC13 regression follow-up for PAW-80

**Assignee** Nguyễn Đức Nguyên · **Implementation and testing** Codex-assisted · **Independent review and student edits** Pending

- [x] 7.1 Reproduce QA-13A, QA-13B and QA-13C with the unchanged independent cases. Preserve explicit conditions, distinguish a repeated noun from a contradictory preference and recognize a complete statement of no size requirement (M1-05, M1-07, M1-10, M1-13–15).
- [x] 7.2 Test contradictory input, unrecognized words and contact data before ranking. Verify that no private text reaches the provider (M1-04, M1-11–12).
- [x] 7.3 Repeat the 25 N4 cases and 34 controls on isolated seed data with a simulated model. All passed after the fix. This does not complete live evaluation under M1-09.

**AI usage** · Codex desktop on Windows, GPT-6, exact build unknown, 18 December 2026 from 10:05 UTC+07. Prompt “Sát giờ nộp rồi, Bạn sửa cho tôi luôn.” The repair covers the matching screen, cue binding, application handoff and Vietnamese regression tests. The commit and PA5 test register retain the implementation and results. Human validation and the team archive record remain pending.

## 8. PAW-111 · Follow-up on the PAW-112 integration

**Assignee** Nguyễn Đức Nguyên · **Implementation and testing** Codex-assisted · **Reviewer and student edits** Pending

- [x] 8.1 Reproduce the four failing examples on #69. Test the unchanged inputs after narrowing breed evidence. Preserve the requirement and privacy checks in M1-04, M1-10 and M1-16.
- [x] 8.2 Test kind-specific filtering, preferences, missing data and a changed breed after explanation under M2-02, M2-04, M2-10 and M2-14.
- [x] 8.3 Reject conflicting Bedrock tool results and keep provider-controlled error text out of logs under M1-08.

**AI usage** · Codex desktop on Windows, GPT-6, exact build unknown, 18 December 2026 from 10:19 UTC+07. Prompt “Bạn chuyển #70 sang ready rồi review luôn #69 của Phát đi. Cái nào ok thì merge vào dev, đồng bộ lên main rồi đóng gói lại bản cuối cho tôi.” Follow-up “Đừng để có lỗi logic backend nào nữa.” See the [review evidence](https://github.com/ndnguyen2423/pawlink/pull/69#issuecomment-7829182220) and the PA5 test register. The correction affects criterion extraction, ranking, Bedrock handling and their regression tests. The 11 controlled examples went from 7 to 11 passing. Live provider evaluation remains separate.
