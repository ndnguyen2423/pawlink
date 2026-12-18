# Scenario coverage: adoption-applications

Task 9.5. Each delta-spec scenario is mapped to the check that covers it. "Auto" is an automated Vitest test that was run and passed (`pnpm test`: 34 files, 404 tests, PostgreSQL integration tests included). "HTTP" is `pnpm --filter web probe:access` against the production build (22 checks, all passed). "Manual" means observed in Chrome on the production build. Test files are named without the `src/modules` prefix where unambiguous: `identity.integration`, `pg-notifications.integration`, `adoption-submission.integration`, `adoption-review.integration`, `adoption-outcomes.integration`, `access-probes.integration`. Gaps are listed at the end; nothing here claims more than was run.

## account-access

| Scenario | Coverage |
| --- | --- |
| Successful registration | Auto: `identity.integration` "creates exactly one User account" |
| Missing or invalid fields | Auto: validation tests and `identity.integration`; Manual: field errors shown, email and name kept, password cleared |
| Email already registered | Auto: duplicate in another letter case; three concurrent registrations create one account |
| Staff role is not registrable | Auto: `role`, `shelterId`, `isStaff` rejected and no account created |
| Stored password is not recoverable | Auto: hash differs from the password and between accounts; `password-hash.test` (salt, verify, malformed values) |
| Logs carry no secrets | Auto: console spy over register and sign-in finds no password, token, or hash |
| Successful sign-in as User | Auto: session created, only a SHA-256 of the token stored; Manual: sign-in lands on the requested page, header shows the name |
| Generic failure | Auto: unknown email, wrong password, and disabled account all give the same result and no session |
| Session expires | Auto: expiry using an injected clock |
| Staff reaches their shelter workspace | Auto: scope from memberships; Manual: Staff A lands on the pool |
| Staff without membership | Auto: `no_workspace`; HTTP: pool redirects to `/staff/no-access` |
| Membership revoked during a session | Auto: scope drops at once; HTTP: neutral 404 and redirect with the same cookie |
| Sign out | Auto: old token resolves to nobody; Manual: session row removed (count 0) |
| Already expired session | Auto: sign-out with an unknown or expired token is clean |
| Guest is rejected | Auto: `access-probes` every operation returns `unauthenticated`; HTTP: protected pages redirect to sign-in |
| Another user's record | Auto: every operation gives `not_found` and leaves data unchanged; HTTP: 404 |
| Another shelter's record | Auto and HTTP: same as above for Staff of S2 |
| Client-supplied scope is ignored | Auto: form `userId`/`shelterId`/`status` ignored on submit; forged or empty token resolves to nobody |
| Guest applies, signs in, and returns | Manual: guest on a pet, Apply, sign-in, lands on the form; Auto: `safeNextPath` unit tests |
| Pet lost eligibility while signing in | Auto: submit refuses an ineligible pet; HTTP: Apply form for an On Hold pet is the neutral 404 |
| External destination | Auto: `safeNextPath` rejects absolute, protocol-relative, backslash, and control-character values |

## in-app-notifications

| Scenario | Coverage |
| --- | --- |
| Notification committed with the change | Auto: `pg-notifications.integration`; hold, submit, and withdraw tests count the notifications |
| Failed operation leaves nothing behind | Auto: publish then throw rolls back; injected failure at the last step of a hold, a rejection, and a handover leaves no notification |
| Competing applicant learns only their own status | Auto: `adoption-review` and `access-probes` (no other applicant's name, phone, address, email, or id appears for a waitlisted user) |
| Staff sees only their shelter's events | Auto: S1 Staff see S1 events, S2 Staff see none |
| Repeated confirmation | Auto: concurrent and repeated publishes create one row; repeated approval, withdrawal, conclusion, and handover create one notification |
| Empty inbox | Auto: empty list for a user with none; page-level empty state not checked in a browser (gap) |
| Viewing changes nothing | Auto: listing leaves counts unchanged |
| Staff access revoked after the notification | Auto: revoked Staff list nothing and the target answers not found; HTTP: revoked cookie gets 404 |
| Target unavailable | HTTP: a foreign or missing target gives the identical neutral page |
| No read state | By construction: the table has no read column |

## adoption-submission

| Scenario | Coverage |
| --- | --- |
| Valid submission | Auto: Submitted for the right user, pet, and shelter, pet stays Available; Manual: submitted through the form |
| Guest cannot submit | Auto: `unauthenticated`, nothing created |
| Two users apply | Auto: two Submitted, no holder, pet Available |
| Pet lost eligibility | Auto: On Hold, Not Ready, Adopted, Draft, Hidden, and an unknown pet refuse and create nothing |
| Duplicate active application | Auto: second submit refused with the existing id; six concurrent identical submits create one |
| Missing group or acknowledgement | Auto: each missing group and the acknowledgement are named, nothing created; Manual: errors shown and values kept |
| Policy changes between two applications | Auto: v1 stored for U1, v2 for U2; a stale acknowledgement is refused |
| My requests | Auto: only the user's own; the list page itself was not opened in a browser (the detail page was) |
| No requests | Auto: empty list; page empty state not checked in a browser (gap) |
| Pet no longer public | Auto: private request kept, public link flag false |
| Someone else's request or an invalid link | Auto: other user, missing, and malformed id give the identical `not_found`; HTTP: identical pages |
| Answer accepted | Auto: stored on the same application, status Under Review, shelter notified |
| Incomplete answer | Auto: validation, status unchanged |
| Application became waitlisted or terminal | Auto: Waitlisted, Rejected, and repeated answers are refused |
| Withdraw a waitlisted application | Auto: holder and pet untouched |
| Withdraw the holder of an eligible pet | Auto: pet Available, waitlist Under Review, nobody chosen, appointments cancelled through the port |
| Keep the application | Not covered by a test or a browser run: the confirmation page writes nothing by construction and the keep action is a plain link |
| Already terminal or not the owner | Auto: terminal gives `already_terminal`; other user gives `not_found` |
| Repeated withdrawal | Auto: one event, one notification; concurrent withdrawals take effect once |
| One field wrong | Manual: only invalid fields flagged, other values kept; no component test of `ApplicationForm` (gap) |

## adoption-review

| Scenario | Coverage |
| --- | --- |
| Own shelter only | Auto: pool lists S1 applications to S1 Staff and S2 ones to S2 Staff; HTTP: S2 pool does not contain S1 data |
| Filter by status | Auto: status filter, stable order, paging at 20, repeated query gives the same order; filter and sort parameters validated (unit) |
| Other shelter's application by link | Auto and HTTP: identical to a missing record |
| Start review | Auto: status, event, notification; repeat is safe |
| Ask for information | Auto: question stored, Needs Information, applicant notified |
| Reject requires a reason | Auto: refused without a reason |
| Disallowed transition | Auto: Waitlisted to Rejected refused; the transition table and the decisions offered are unit-tested |
| Successful hold | Auto: holder, pet On Hold, competitors Waitlisted, private notifications; Manual: Staff A approved, public page and API 404 and Discover hides the pet |
| Two Staff approve at once | Auto: 25 rounds of two simultaneous approvals and a three-way race, always exactly one holder |
| Stale pool view | Auto: second approval refused, nothing changed |
| Ineligible pet | Auto: Not Ready, Adopted, and On Hold refuse |
| Holder rejected, pet eligible | Auto: pet Available, waitlist Under Review, no holder, a new holder can be chosen |
| Pet no longer eligible | Auto (withdrawal and handover paths): waitlist Closed with a reason, pet keeps its real state |
| Not Ready during hold | Auto: all active applications Closed with a reason, appointments cancelled through the port, each applicant notified |
| Pet comes back | Auto: closed applications stay closed and a new application is accepted |
| Other shelter's pet | Auto: other shelter, a User, and a guest cannot change availability; an Adopted pet cannot be changed |
| Waitlisted user view | Auto: no other applicant's data in lists, details, or notifications |
| Failure injected between steps | Auto: failures at the pet hold, the waitlist step, notification publishing, and appointment cancellation each leave the database as it was |
| Repeated approval | Auto: one holder, one event, one notification |

## adoption-outcomes

| Scenario | Coverage |
| --- | --- |
| Suitable | Auto: Approved for Handover, pet On Hold, waitlist unchanged |
| Not suitable | Auto: reason required, then Rejected, release rules applied |
| Further review needed | Auto: application, hold, and waitlist unchanged; facts report it unresolved |
| No-show changes nothing | Not covered here: adoption is never called for a no-show; it is verified when PAW-52 records a no-show (gap) |
| Conclusion suitable | Auto: both the original outcome and the conclusion kept, events in order |
| Conclusion not suitable | Auto: reason required, rejection, release, waitlist returns to review |
| Wrong visit, withdrawn application, or other shelter | Auto: another application's visit, unknown visit, withdrawn application, other shelter, User, and guest are refused |
| Pet already Not Ready | Auto: refused as not concludable |
| Two Staff conclude differently | Auto: 20 rounds, one conclusion, one event |
| Repeated conclusion | Auto: saved result, one event, one notification |
| A cancelled or no-show visit is not evidence | Auto: a holder with no recorded further-review visit is refused (such a visit never gets an outcome row) |
| Handover before the visit is blocked | Auto: refused for Approved for Visit and for Under Review |
| Successful handover | Auto: Completed, pet Adopted, waitlist Closed with a reason, parties notified |
| Repeated confirmation | Auto: repeated and concurrent confirmation take effect once |
| Time passes without confirmation | Auto: nothing changes as time passes (no timer exists) |
| Outcome and appointment change together | Adoption side only: a failure after the adoption update leaves it unchanged; atomicity with a real appointment is verified in PAW-52 (gap) |
| Ending a request cancels appointments | Auto: the canceller port is called for ended applications; real appointment records arrive with PAW-52 |

## Cross-cutting

- Pet Discovery regression (`access-probes`): the pet leaves the catalogue and the detail gate while On Hold and after adoption, returns after a release, and takes no new application while held. The existing pet suites still pass.
- Architecture: `boundaries.test` checks that no context imports another's internals and that domain and application code stay free of Next.js, React, and `pg`.

## Gaps (not covered by a run check)

- The appointment context does not exist yet. Outcomes, cancellation, and handover contracts are exercised with a test double for the canceller and direct contract calls; no-show handling and cross-context atomicity are PAW-52's to verify.
- No component tests for the new forms (registration, sign-in, application, answer, decision, conclusion). The first five were exercised in Chrome; the conclusion form was not exercised in a browser, only its use case.
- Page-level empty states of My Requests, the pool, and the notification center were not checked in a browser.
- Keyboard use, 375px layout, and contrast of the new screens were not checked; the contrast test covers design tokens only.
- Cookie `Secure` behavior behind HTTPS and the `SameSite` attribute were not observed; the cookie is HttpOnly (JavaScript could not read it) and the app runs over HTTP locally.
- No login rate limiting beyond a short delay after a failure (non-goal of this change).
- Concurrency tests are repeated many times but are probabilistic.
- The form's "pet lost eligibility during sign-in" was checked at the use case and the Apply page, not through an end-to-end sign-in race.
