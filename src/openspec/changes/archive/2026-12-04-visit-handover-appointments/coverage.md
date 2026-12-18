# Scenario coverage: visit-handover-appointments

Task 8.4. Each delta-spec scenario is mapped to the check that covers it. "Auto" is an automated Vitest test that was run and passed (`pnpm test`: 40 files, 496 tests, PostgreSQL integration tests included). "HTTP" is `pnpm --filter web probe:access` against the production build (34 checks, all passed, 12 of them new for this change). Test files are named without the `src/modules` prefix: `appointment.test` (domain and time unit tests), `appointment-scheduling.integration`, `appointment-outcomes.integration`, `appointment-probes.integration`, `intake-handover.integration`, and `appointment-panel.test` (component). Nothing was observed in a browser for this change (see gaps). Gaps are listed at the end; nothing here claims more than was run.

## appointment-scheduling

| Scenario | Coverage |
| --- | --- |
| Visible to both parties only | Auto: `appointment-scheduling` "shows the same instant ... only to them"; HTTP: U1 and Staff of S1 see the appointment |
| Hidden from others | Auto: same test (empty list for U2 and S2 Staff) and `appointment-probes` "another user ... refused on every action"; HTTP: no appointment data for U2 and S2 Staff |
| Visit proposed by Staff | Auto: `appointment-scheduling` "Staff proposes a visit: Pending, proposer Staff, request unchanged, user notified" |
| Wrong request state for the type | Auto: "refuses a wrong request state for the type and a handover without a Suitable decision"; `appointment.test` eligibility |
| Further review unresolved | Auto: "refuses a handover while Further review is unresolved"; `appointment-outcomes` "Further review needed keeps application and hold and blocks handover scheduling" |
| Request ended or not accessible | Auto: "refuses ended requests" (Rejected, Withdrawn, Closed, Completed); "refuses another user, another shelter's Staff, a guest, and a malformed id identically"; intake: "is refused for Withdrawn, Declined, Closed, Submitted" (Received is covered by the repeat test) |
| Confirmed appointment already in effect | Auto: "refuses while a Confirmed one of the same type is in effect, pointing to rescheduling" |
| Invalid data | Auto: "names invalid fields: past time, empty location, unknown type" and the 200 versus 201 character boundary in `appointment.test` |
| Location forced | Auto: "forces the shelter as the intake handover location"; `appointment.test`; `appointment-panel.test` (no place field) |
| Same moment for both parties | Auto: `appointment.test` time conversion (Ho Chi Minh, New York summer and winter, skipped and repeated hour) and the identical display text for both parties |
| Recipient confirms | Auto: "only the recipient confirms or declines ..." and "a proposal by the User is answered by Staff of the shelter" |
| Proposer cannot answer their own proposal | Auto: same test (`not_allowed`, status unchanged) |
| Recipient declines | Auto: "declining keeps the request unchanged and notifies the proposer" |
| Second confirmation for the same request and type | Auto: "a second confirmation ... is refused, and the index backs it" (direct SQL update is refused with 23505); 15 rounds of two parallel confirms leave exactly one Confirmed |
| Stale or ended | Auto: "a stale answer (already cancelled) is a conflict"; parallel confirm and cancel rounds end in one consistent state |
| Counter a pending proposal | Auto: "counter: old Declined, new linked Pending with the other party as proposer" |
| Reschedule a Confirmed appointment | Auto: "reschedule a Confirmed one by either party ..." |
| Replacement declined | Auto: "a declined replacement does not restore the old appointment; the chain stays traceable" |
| Failure while replacing | Auto (case 14): "a failure while creating the replacement rolls back the old status change" (old stays Confirmed, no replacement, no event, no notification) |
| Invalid replacement slot | Auto: "an invalid new slot is refused and the current appointment is kept" |
| Cancel | Auto: "either party cancels with an optional reason; the application keeps its status; the other party is notified" |
| Keep the appointment | By design: dismissing the confirmation sends nothing (the `details` form is not submitted). Not run as a browser step (gap) |
| Already terminal or out of scope | Auto: "refuses an already terminal appointment and keeps history intact"; probes for scope |
| Withdrawal cancels open appointments | Auto: "withdrawal cancels Confirmed and Pending appointments and keeps final ones" |
| Successful handover keeps its own appointment completed | Auto: `appointment-outcomes` "valid handover ... stale proposal Cancelled" |
| History and notifications | Auto: `appointment-probes` "each change notifies once per event, to the right side" and "go to the other party only, name only the recipient's own pet"; history events asserted in the scheduling tests |

## appointment-outcomes

| Scenario | Coverage |
| --- | --- |
| Time passes | Auto: `appointment-outcomes` "a passed time leaves the appointment Confirmed and the request unchanged" (injected clock after the visit time; there is no timer in the code) |
| Only Staff of the shelter | Auto: "the owning User, another shelter's Staff and a guest cannot record anything"; `appointment-probes` on every action |
| Each outcome | Auto: Suitable, Not suitable (reason required, visit Completed not Cancelled, application Rejected, pet released), Further review needed |
| Visit not Confirmed or wrong application | Auto: "refuses a Pending, Cancelled or wrong-type appointment, and one of a non-holder" (the refusal also rolls the appointment back) |
| Handover while review is open | Auto: Further review test and `appointment-scheduling` (`further_review_unresolved`) |
| Repeated recording | Auto: "a repeated recording returns the saved result with no second event or notification"; 12 rounds of two Staff recording different outcomes at once leave one outcome |
| No-show | Auto: "records No-show with the absent party; the request is unchanged and a new visit can be proposed" |
| Too early | Auto: "too early: a handover on a holder without a Suitable decision is refused" |
| Valid handover | Auto: "valid handover: appointment and application Completed, pet Adopted, waitlist Closed, stale proposal Cancelled, notifications once" |
| Confirmation sent twice | Auto: "a repeated confirmation (also two Staff at once) takes effect once" |
| Valid actions only | Auto: `appointment-panel.test` (Staff see outcome and no-show on a Confirmed visit, nothing on a Pending or final one; the User sees neither) |
| User view | Partly: the User panel shows the final status and the history entry with the recorded outcome; covered by the component rendering of history only indirectly (gap) |

## intake-handover

| Scenario | Coverage |
| --- | --- |
| Simulated source is visible | Auto: `intake-handover` "owner and shelter Staff see it, simulated flag included"; HTTP: page shows the label |
| No submission screen | By construction: no route, action, or form creates an intake request (only list, detail, receipt, withdraw) |
| Owner and shelter Staff | Auto and HTTP |
| Others denied | Auto: U2, S2 Staff, malformed id; HTTP: 404 and identical to a missing record |
| Received after the real handover | Auto: "Staff confirms: Received with actor and time, appointment Completed, one Not Ready Draft pet, user notified, not public" |
| Confirmed appointment alone is not receipt | Auto: arranged Confirmed appointment leaves the request Accepted and no pet |
| Repeated or concurrent confirmation | Auto: 12 rounds of two Staff at once give one pet, one notification, the same pet id |
| Request not eligible | Auto: Withdrawn, Declined, Closed, Submitted refused; another shelter and a User get not-found |
| New pet is not public | Auto: absent from the public search and `getPublicPet` is not-found; SQL check that it is not Published and Available; no photos |
| Withdraw before receipt | Auto: Withdrawn, appointment Cancelled, no pet, shelter notified |
| After receipt | Auto: "after receipt it is refused; only the owner can withdraw" |
| Shelter sees the event | Auto: "propose by Staff, confirm by the owner; the shelter workspace is notified, no other shelter" |

## Other checks

- Case 13 (withdraw versus receive): 15 rounds of parallel withdraw and receive; exactly one wins and a pet exists only after receipt.
- Case 14 (rollback): replacement failure (appointments) and pet-creation failure (intake) leave the earlier writes undone.
- Lock order: adoption's `getRequestForAppointment` now locks the pet row before the application row; the parallel outcome and handover rounds ran without a deadlock.
- Database guards: unique Confirmed per request and type, one pet per intake, exactly-one-request check; the first two are exercised by direct SQL.
- Architecture: `boundaries.test` passes with the two new contexts.

## Gaps

- No browser walk-through of the new pages and Server Actions. The Chrome session could not carry a test sign-in, so the forms were checked by component rendering, the production build, HTTP probes of the pages, and use-case tests, not by clicking. A manual pass before the demo is needed.
- Keyboard-only use of the forms was not tested by hand. The forms use native inputs, `details` and `summary`, and labelled fields, which are keyboard operable by default, but this is unverified.
- Server Action wrappers (redirect and message mapping in `app/appointments/actions.ts` and `app/intake/actions.ts`) have no direct test; the use cases they call are tested.
- The "User view" of a recorded outcome relies on the history list; no test asserts the text for the User.
- Receipt without any Confirmed appointment is allowed (Staff can confirm a walk-in handover); the specification does not forbid it, and the appointment is completed only when one exists. The PM should confirm this choice.
- The "time passes" test proves there is no automatic effect with an injected clock; it cannot prove that no future job is added.
