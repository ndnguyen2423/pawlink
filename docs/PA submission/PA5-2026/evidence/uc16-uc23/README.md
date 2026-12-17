# PAW-70 · Rescheduling and physical receipt

[H6 assignment](https://hanggio2105.atlassian.net/browse/PAW-70) · [N7 consolidation](https://hanggio2105.atlassian.net/browse/PAW-83) · [UC16](https://github.com/ndnguyen2423/pawlink/blob/0027a2b/docs/requirements/current/PawLink-Project-Specification.md#uc16) · [UC23](https://github.com/ndnguyen2423/pawlink/blob/0027a2b/docs/requirements/current/PawLink-Project-Specification.md#uc23)

## Integrated run 4 · 17 December 2026, 21:31:57 ICT (UTC+07)

**20/20 passed for N7.** UC16 and UC23 each passed all ten cases with no skips. [Run 4 log](run-4.txt) · [Test revision d1906ba](https://github.com/ndnguyen2423/pawlink/commit/d1906bad5776c8d240449a1c6b6051b0e1b3c653) · [Integrated dev ef64982](https://github.com/ndnguyen2423/pawlink/commit/ef6498255e42a9cf01390bd8abc7b67342490775) · [Nguyên's review](https://github.com/ndnguyen2423/pawlink/pull/44#pullrequestreview-6390655101)

| H6 cases | Runs 1 and 2 (each) | Run 3 | Run 4 | Observed on run 4 |
| --- | --- | --- | --- | --- |
| UC16-01 to 06 | 6/6 | 6/6 | 6/6 | Valid counter and reschedules preserved the required links and history. Past times, foreign staff and self-countering produced the expected refusals without writes. |
| UC16-07 | 1/1 | 1/1 | 1/1 | The first counter left two slots. The retry returned conflict with `schedule_changed` instead of the earlier `stale`. The snapshot stayed unchanged. |
| UC16-08 | 1/1 | 1/1 | 1/1 | Both obsolete visits returned `request_not_active` with their respective valid intent and status pairs. No writes occurred. |
| UC16-09 and 10 | 0/2 | 0/2 | 2/2 | Both stale counters returned conflict with `schedule_changed`. The intake handover and adoption visit each remained Confirmed. No extra slots, events or notifications were recorded ([PAW-102](https://hanggio2105.atlassian.net/browse/PAW-102)). |
| UC23-01 to 09 | 9/9 | 9/9 | 9/9 | Permission and receipt checks held. Concurrent confirmations and a retry returned the same pet. |
| UC23-10 | 0/1 | 1/1 | 1/1 | Both attempts returned `not_found`. The mismatched handover left no partial receipt or pet ([PAW-103](https://hanggio2105.atlassian.net/browse/PAW-103)). |
| **Total** | **17/20** | **18/20** | **20/20** | **20 unique cases.** |

**Contract check before the rerun.** The [old four-argument tests](preflight-paw102.txt) on [b3bfea2](https://github.com/ndnguyen2423/pawlink/commit/b3bfea261da93bb5b6ad67c2c7003b5e29d9d639) yielded 13/20. Seven UC16 cases failed because the calls lacked the original intent and status. UC16-09 and 10 passed for the wrong reason because missing arguments also trigger a conflict. This diagnostic run is excluded from the H6 totals.

**Reproduction.** Use the acceptance command and synthetic fixture setup below. All ten UC16 call sites now pass `intent` and `expectedStatus`. Use `counter` with `Pending Confirmation` for pending proposals and `reschedule` with `Confirmed` for confirmed appointments. For UC16-09 and 10, capture the pending counter form **before** confirming A, then replay it after confirmation. Compare the appointment rows and event and notification counts on both sides of the replay. The tests simulate tab ordering at the application boundary. UC23 and application code are unchanged from their respective previous test and integrated application revisions.

**Checks.** The same 20 IDs were present exactly once in both logs. The isolated PostgreSQL 16.11 run exited 0 in 15.90 s with Vitest 5.1.1, Node 24.15.0 and pnpm 10.32.1 on Windows. [Targeted regressions and workspace checks](checks-4.txt) cover 42 additional tests, lint, typecheck and formatting of the edited test. The earlier full regression and build results below belong to their original revisions.

**AI usage and review.** Đàng Trung Hiện owns H6. Nguyên reviewed run 3. OpenAI Codex desktop on Windows, GPT-6 (exact build unknown), accessed 17 December 2026 from 21:27 ICT (UTC+07). The assistant updated the UC16 tests, verified the logs and prepared the evidence. No student edits were reported. Human review of run 4 is pending.

> Sửa theo review, chạy lại 20 ca, lưu minh chứng, cập nhật Jira, commit/push nhánh #44 rồi soạn comment để m tự đăng

## Integrated run 3 · 17 December 2026, 18:21:56 ICT (UTC+07)

**18 of 20 passed.** UC23-10 now passes. UC16-09 and UC16-10 still reproduce [PAW-102](https://hanggio2105.atlassian.net/browse/PAW-102). No case was blocked or skipped.

| Scope | Runs 1 and 2, each | Run 3 | Change |
| --- | --- | --- | --- |
| F7 · UC16 | 8 pass, 2 fail | 8 pass, 2 fail | Both stale counterproposals still cancel the confirmed slot. |
| F6 · UC23 | 9 pass, 1 fail | 10 pass, 0 fail | The inconsistent shelter link is now rejected without a partial receipt. |
| Total | 17 pass, 3 fail | 18 pass, 2 fail | 20 unique cases, one recovery and no new failures. |

**Revisions and evidence.** [PR #44 review](https://github.com/ndnguyen2423/pawlink/pull/44#pullrequestreview-6389756511) · [Integrated dev aa847c2](https://github.com/ndnguyen2423/pawlink/commit/aa847c2d472aabe8fee5ec334ec218f3c78ecb3d) · [Test checkout e664bd9](https://github.com/ndnguyen2423/pawlink/commit/e664bd92d84d7e38f5f6a8e7fa5b2c26063cbf5f) · [Run 3 output for all 20 IDs](run-3.txt)

Run 3 used the same inputs, expected outcomes and assertions as the two baseline runs below. The application and migrations match the integrated dev revision. Vitest 5.1.1 ran on Windows with Node 24.15.0, pnpm 10.32.1 and isolated PostgreSQL 16.11 using synthetic PA4 fixtures. The acceptance command below exited 1 after 20.06 seconds of Vitest execution. The server-side tests simulate transaction ordering without opening browser tabs.

| Case IDs | Run 3 observation | Result |
| --- | --- | --- |
| UC16-01 through UC16-08 | The original assertions for valid replacements, history, access, invalid times, duplicates and obsolete visits all held. | 8 pass |
| UC16-09 · Intake Handover | The stale counter returned `ok` and cancelled A. It added one slot, two events and one notice. | Fail · PAW-102 |
| UC16-10 · Adoption Visit | The same stale action cancelled A and added one slot, two events and one notice. | Fail · PAW-102 |
| UC23-01 through UC23-09 | All original receipt, access, scheduling and replay assertions held. | 9 pass |
| UC23-10 · Mismatched shelter | Both attempts returned `not_found`. The S1 request remained Accepted for Handover, the S2 slot remained Confirmed and the receiving actor and time remained unset. No receipt event, linked pet or receipt notice was created. | Pass · [PAW-103](https://hanggio2105.atlassian.net/browse/PAW-103) |

**What changed.** [The PAW-103 fix](https://github.com/ndnguyen2423/pawlink/commit/7046e3c) checks appointment scope before writing the receipt and aborts the transaction on a failed completion. The [separate intake handover suite](intake-regression-aa847c2.txt) passed 20/20, including rollback and retry checks. Those results are excluded from H6 totals.

**Remaining work.** At this SHA, [proposeNewTime](https://github.com/ndnguyen2423/pawlink/blob/aa847c2d472aabe8fee5ec334ec218f3c78ecb3d/apps/web/src/modules/appointment/application/scheduling.ts#L423) still accepts the appointment ID and proposed slot, then infers the action from the locked row. Once the API accepts original intent, expected status or version, capture it while A is pending and send it on the stale submission. Keep the conflict and zero-write assertions. Rerun all 20 after integration and retain the earlier logs.

**Run 3 provenance.** Đàng Trung Hiện requested the rerun. Nguyên reviewed the earlier results. The assistant executed and recorded this run. Human review of this update remains pending. OpenAI Codex desktop on Windows, GPT-6 (exact build unknown), accessed 17 December 2026 from 18:20 ICT (UTC+07). Same conversation as the AI usage record below. No student edits were reported.

> Ok quay lại PAW-70 cho t đi, đọc kỹ review của Nguyên trên PR #44, cập nhật dev mới nhất rồi chạy lại đủ 20 ca. Giữ minh chứng cũ, bổ sung kết quả mới, cập nhật Jira rồi commit push nhánh cũ nha, ko tạo PR mới.

## Historical baseline · Runs 1 and 2

**Preliminary results for N7, 17 December 2026.** Both runs tested [dev at 0027a2b](https://github.com/ndnguyen2423/pawlink/commit/0027a2b18a4682de8bff9d36ceb3d7361edc2577) using the [H6 tests](https://github.com/ndnguyen2423/pawlink/commit/2713fa600eb5c8f3b3d71027496a3fbe6dce850e). The final integrated demo revision still needs its own run. Each ID counts once, even when repeated.

| Feature | Cases | Pass | Fail | Blocked | Unrun | Defect |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| F7 · UC16 | 10 | 8 | 2 | 0 | 0 | [PAW-102](https://hanggio2105.atlassian.net/browse/PAW-102) |
| F6 · UC23 | 10 | 9 | 1 | 0 | 0 | [PAW-103](https://hanggio2105.atlassian.net/browse/PAW-103) |
| **Both** | **20** | **17** | **3** | **0** | **0** | **2 distinct defects** |

**Evidence for every row.** Search the case ID in [run 1 at 15:38:05](run-1.txt) and [run 2 at 15:39:05](run-2.txt), both ICT (UTC+07). The results and observed effects below apply to both. The separate [regression and workspace output](checks.txt) is excluded from the totals.

**Scope and data.** The tests call the application use cases with real PostgreSQL repositories and inspect committed rows. They model physical receipt through an explicit staff action. They do not exercise a browser or verify real-world handover. Two disposable schemas use the PA4 acceptance fixtures. Staff A and B belong to S1, Staff C to S2. U1 owns the requests. Each case resets the data. The scheduling clock is 1 January 2030 00:00 UTC. Times below are local to S1 (Asia/Ho_Chi_Minh).

## UC16 · Propose a different time

[Executable cases](../../../../../apps/web/acceptance/uc16.test.ts). Unless specified, A is Staff A's visit proposal for U1 and pet P at S1 on 1 February 2030 at 10:00, with the application Approved for Visit. B is 5 February at 10:00. “Unchanged” includes appointment IDs, versions, times, statuses, reasons, predecessor links and the numbers of events and notices.

| ID | Setup and action | Expected | Observed on both runs | Result |
| --- | --- | --- | --- | --- |
| UC16-01 | U1 counters pending A with B at Gate B. | Decline A with a counter reason. Add a linked pending slot, history and notice. | A declined with reason. U1's B linked to A at 03:00 UTC. Both event actors were U1. One replacement notice. Application stayed Approved for Visit. | Pass |
| UC16-02 | Staff A moves confirmed A to B. U1 declines B. | Cancel A, leave B pending until declined. Never restore A. | B went from Pending Confirmation to Declined. A stayed Cancelled and the application stayed Approved for Visit. | Pass |
| UC16-03 | For an accepted intake, U1 moves confirmed handover A to B. Staff A confirms B. | Link B to A on the same request and use the shelter location. | A cancelled. One linked B confirmed at Trạm S1. | Pass |
| UC16-04 | U1 moves confirmed A to 31 December 2029 at 10:00. | Reject the past time without writes. | Validation error. Unchanged. | Pass |
| UC16-05 | Staff C tries to move confirmed A at S1. | Hide the out-of-scope appointment and preserve A. | `not_found`. Unchanged. | Pass |
| UC16-06 | Staff A counters their own pending proposal. | Only the recipient can counter. | Conflict with `not_allowed`. Unchanged. | Pass |
| UC16-07 | U1 submits the same counter twice against A. | Save just one replacement. Reject the stale repeat. | Two total slots after success. The retry returned `stale` and left the snapshot unchanged. | Pass |
| UC16-08 | Seed a suitable visit decision, Approved for Handover and two obsolete visits, one pending and one confirmed. U1 tries to change each. | Reject both changes before closing any visit. | Both returned `request_not_active`. Unchanged. Application stayed Approved for Handover. | Pass |
| UC16-09 | Accepted intake. Save the pending handover counter action, confirm A as U1, then submit that old action for B. | Return conflict. Preserve confirmed A with no new rows. | Returned `ok`, cancelled A and added one replacement, two events and one notice. | **Fail · PAW-102** |
| UC16-10 | Repeat the stale counter sequence on a pending adoption visit. | Keep confirmed A and reject the stale action without writes. | Same cancellation, one replacement, two events and one notice. | **Fail · PAW-102** |

## UC23 · Confirm animal received

[Executable cases](../../../../../apps/web/acceptance/uc23.test.ts). Unless specified, use an Accepted for Handover owner surrender at S1. “No receipt” means no receiving staff or time, receipt event, linked pet or receipt notice. “One draft” includes the returned S1 pet ID, Not Ready availability, Draft listing, a recorded receiver and time, one receipt event and one receipt notice for U1.

| ID | Setup and action | Expected | Observed on both runs | Result |
| --- | --- | --- | --- | --- |
| UC23-01 | U1 submits an Owner Surrender. Staff A starts review and accepts. Stop before handover. | Acceptance alone must leave receipt pending. | Accepted for Handover, no receipt. | Pass |
| UC23-02 | Staff A attempts receipt just after submission. | Reject before approval with no side effects. | `not_receivable`. Still Submitted, no receipt. | Pass |
| UC23-03 | Staff C and then U1 try to receive the S1 animal. | Neither may confirm or learn request details. | Both returned only `not_found`. Still accepted, no receipt. | Pass |
| UC23-04 | Staff A proposes an intake handover. U1 confirms the slot only. | Confirm the time without receiving the animal. | Appointment Confirmed. Request still accepted, no receipt. | Pass |
| UC23-05 | For a confirmed 30 December 2029 handover, Staff A records a User no-show. | Keep intake open without receipt. | Appointment No-show. Still accepted, no receipt. | Pass |
| UC23-06 | U1 submits a Found Animal cat. Staff A reviews, accepts and confirms physical receipt without a booking. | Receive once and create one internal draft without scheduling. | Received, one draft, no appointments. | Pass |
| UC23-07 | Accept an Owner Surrender. Seed a confirmed handover and a remaining pending alternative. Staff A confirms physical receipt. | Complete the confirmed slot, cancel the open alternative and create one draft. | Received, one draft. Slots Completed and Cancelled respectively. | Pass |
| UC23-08 | U1 withdraws before receipt. Staff A later tries to receive. | Reject and keep the request withdrawn. | `not_receivable`. Still Withdrawn, no receipt. | Pass |
| UC23-09 | Staff A and B confirm concurrently. A retries after both settle. | One first receipt. Other calls return the same pet without duplicate effects. | One winner, two repeated results with the same ID. One draft credited to the winner. | Pass |
| UC23-10 | Inject a confirmed S2 slot under an S1 intake. Staff A confirms, then retries. | Refuse and roll back everything. Keep Accepted for Handover and the slot Confirmed. | `not_found` but Received with actor, time and one event. Zero pets or notices. Slot still Confirmed. Retry returned `receipt_without_pet`. | **Fail · PAW-103** |

## Defect history and retest

Both defects were already assigned to Phát and marked High, To Do in Jira on 17 December. Both reproduced in both runs on the same code. No fixed revision was tested.

- [PAW-102](https://hanggio2105.atlassian.net/browse/PAW-102) affects UC16-09 and UC16-10. Reproduce with two tabs on the same pending appointment. Open the counter form in one, confirm A in the other, then submit the original form. At this revision the server receives the ID and slot without the original intent. The tests reproduce this order at the application boundary. The old action silently cancels the user's confirmed slot. This differs from the intended cancellation of alternative pending proposals when selecting one time. After the fix, preserve the original counter intent or version when replaying the stale request.
- [PAW-103](https://hanggio2105.atlassian.net/browse/PAW-103) affects UC23-10. Use the fixture helper to link an S2 appointment to an S1 request, then follow the row above. This deliberate data inconsistency demonstrates a partial commit. No evidence here establishes that ordinary scheduling can create the inconsistent link. Check the first refusal and subsequent retry against the same request.

### Reproduction

Windows, Node 24.15.0, pnpm 10.32.1, Vitest 5.1.1 and PostgreSQL 16.11. Use an isolated disposable database with schema creation rights in `DATABASE_URL`. The tests recreate and drop `pawlink_h6_uc16` and `pawlink_h6_uc23` in that database. Run from the repository root.

```sh
pnpm --filter web test --config acceptance/vitest.config.ts --reporter=verbose --testTimeout=30000 --hookTimeout=30000
```

The acceptance command exits 1 on this revision and retains the required behavior in its assertions. Append `-t "PAW-102|PAW-103"` to rerun just the three failures. Run all 20 again on the integrated revision and retain a separate dated result with its SHA and any updated test contract. Preserve the original logs. The existing suite runs separately with `pnpm --filter web test --testTimeout=30000 --hookTimeout=30000`.

**Provenance for all sections.** Đàng Trung Hiện owns H6 and requested the work. The AI assistant prepared the tests, executed the checks and edited this evidence. Nguyên is the assigned reviewer. Human review, student edits and the final integrated run remain unconfirmed.

## AI usage record

- **Access** — OpenAI Codex desktop on Windows, GPT-6, exact build unknown. The test design and evidence work ran on 17 December 2026 from 15:33 to 15:41 ICT (UTC+07). Conversation `01a27e20-a99c-7d00-ad1a-7932fb0bbc63`.
- **Prompt** — “Ok làm PAW-70 cho t đi, tách nhánh mới từ dev mới nhất, đọc kỹ Jira rồi chuẩn bị đủ 20 test case UC16 với UC23. Ca nào chạy được thì chạy trước, lưu minh chứng, cập nhật Jira rồi commit push như cũ nha, ko tạo PR.”
- **Scope** — The assistant read the Jira criteria, the UC16 and UC23 specifications, existing tests and PA4 fixtures. It wrote the separate acceptance suite in `apps/web/acceptance` and the English evidence here. The defects are tracked in Phát's existing tickets. Application code and product rules are unchanged.
- **Validation** — Both complete runs used fresh schemas. The assistant matched all 20 case IDs and their statuses against both logs. The existing 592 tests passed separately. Typecheck, lint, formatting and build passed. The logs preserve a Vite warning about future native config loading and the existing pg client deprecation warning. The student should verify the two transaction outcomes against the logs before using these results in the report.
