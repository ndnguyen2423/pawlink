## 1. Review gate and setup

- [x] 1.1 Team reviews this proposal, the five delta specs, the design (new tables, first private personal data, hand-rolled session auth, cross-context contracts D6), and these tasks; record approval before code (constitution: reviewed spec before implementation). Reviewer: Thai Minh
- [x] 1.2 PM confirms the open-item proposals OP01 (form fields), OP03 (notifications), OP04 (policy snapshot), OP07 (pool screen) or records changes
- [x] 1.3 Agree the PAW-52 interface (design D6) with the PAW-52 reviewer and record the decision; any later change is made in both changes
- [x] 1.4 Create branch `feature/PAW-51-adoption-applications` from `dev`; confirm Jira PAW-51 is assigned to Phat-Trinh
- [x] 1.5 Read the Next.js 16 docs bundled in `node_modules/next/dist/docs` for cookies, Server Actions, and async `searchParams` before writing entry points
- [x] 1.6 Baseline: `pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm test` pass before changes

## 2. Schema and seed

- [x] 2.1 Write migration `0002_identity.sql` (`users`, `sessions`, `staff_memberships`, `notifications`) with the constraints in design D4
- [x] 2.2 Write migration `0003_adoption.sql` (`shelter_policy_versions`, `adoption_applications` with both partial unique indexes, `adoption_events`, `adoption_information_requests`, `adoption_conclusions`)
- [x] 2.3 Extend the seed: S1 and S2, Staff A and B in S1, Staff C in S2, users U1 and U2, policy version 1 per shelter, a Published and Available pet P in S1; passwords hashed from `SEED_PASSWORD`; add `SEED_PASSWORD` to `.env.example`
- [x] 2.4 Run migrate and seed against local PostgreSQL and record the real output

## 3. Shared transaction support

- [x] 3.1 Add `shared/db/transaction.ts` (`withTransaction`, opaque `Tx`, error mapping for unique violations) with tests, including rollback on error
- [x] 3.2 Add an ESLint boundary rule or test that fails when a context imports another context's internals

## 4. Identity: accounts and sessions

- [x] 4.1 Domain: `Actor`, role, password policy, email normalization; unit tests
- [x] 4.2 scrypt password hasher with per-user salt and constant-time compare; tests for different hashes and verification
- [x] 4.3 Use cases `register`, `signIn`, `signOut`, `resolveActor` with generic errors and session expiry; reject role or shelter fields on registration
- [x] 4.4 Cookie handling in entry points (HttpOnly, SameSite=Lax, Secure on HTTPS); store only the token hash
- [x] 4.5 Pages `/register` and `/sign-in` (Vietnamese, keep entered values); replace the placeholder sign-in; sign-out control in the header; reuse `safeNextPath`
- [x] 4.6 Integration tests: registration validation and duplicates, generic sign-in failure, expiry, sign-out, staff without membership, membership revoked mid-session
- [x] 4.7 Test that logs contain no password, token, or hash

## 5. Notifications

- [x] 5.1 `NotificationPort.publish(tx, event)` and the pg adapter with `dedupe_key`; event catalogue from the in-app-notifications spec
- [x] 5.2 Use case and page `/notifications` (newest first, empty state) for users and shelter Staff; link access re-checked
- [x] 5.3 Tests: atomic with the business change, rolled back with it, no duplicates on repeat, recipient scoping, revoked staff no longer lists shelter notifications (the revoked-staff link being blocked at the target page is tested in 9.1, when those pages exist)

## 6. Adoption domain and submission

- [x] 6.1 Domain: status transition table (ten statuses, terminal set), holder rules; exhaustive unit tests of allowed and disallowed transitions
- [x] 6.2 `pet` availability contract (`hold`, `release`, `markAdopted`, `markNotReady`, `markAvailable`) with allowed source states and pg implementation on a `Tx`
- [x] 6.3 `shelter` policy reader contract and pg adapter
- [x] 6.4 Use case `submitApplication` with validation (design D9), eligibility and duplicate checks at write time, policy snapshot, event, and shelter notification
- [x] 6.5 Use cases `trackRequests`, `getRequest` (owner only), `supplyInformation`, `withdrawApplication` (all non-terminal statuses, holder release, appointment cancellation port)
- [x] 6.6 Real `/applications/new` form (eligibility re-checked on load and write), `/me/requests`, `/me/requests/[id]` with history, answer form, and withdraw confirmation (Vietnamese, claymorphism)
- [x] 6.7 Tests for cases 01, 02, 03 (user side), 04, 06 (user side), double submit, policy snapshot A then B, and stale actions

## 7. Review, hold, and waitlist

- [x] 7.1 Use cases `startReview`, `requestInformation`, `reject`, `close` with reasons, notifications, and appointment cancellation
- [x] 7.2 Use case `approveForVisit`: pet row lock, re-check, holder, On Hold, waitlist, notifications in one transaction; map unique violations to Conflict
- [x] 7.3 Release rules for a holder that ends (eligible pet vs not) and no automatic reselection
- [x] 7.4 `pet.setAvailability` for Staff and the adoption hook `onPetNotReady` for D2-A; minimal `/staff/pets` control labeled interim
- [x] 7.5 Staff pages `/staff/applications` (filters, sort, paging, shelter scope) and `/staff/applications/[id]` with the valid decisions only
- [x] 7.6 Tests for cases 03 (staff side), 05 (parallel approvals repeated many times), 06, 07, and 14 (fault injection leaves no partial state), plus idempotent repeats

## 8. Outcomes contracts and conclusion

- [x] 8.1 Contracts for the appointment context (design D6): `getRequestForAppointment`, `applyVisitOutcome`, `completeHandover`; consume `cancelActiveAppointments` through a port with test doubles until PAW-52 lands; adoption stores visit outcomes itself (migration `0004`), so no `getCompletedVisit` read is needed
- [x] 8.2 `concludeAfterVisit` (UC22-A2) with all preconditions, one conclusion, preserved original outcome, rejection and release rules
- [x] 8.3 Staff UI for the conclusion on the application page
- [x] 8.4 Tests for case 11 adoption side (outcomes, wrong visit, withdrawn, other shelter, repeat, two Staff at once) and case 12 (handover gates and repeat)

## 9. Cross-cutting verification

- [x] 9.1 Probe tests for case 15 and NFR-01: guest, other user, other shelter, guessed ids, client-supplied scope, and a notification link followed after staff access was revoked, through use cases and handlers
- [x] 9.2 Privacy test: a waitlisted applicant never sees other applicants in pages, notifications, or API payloads
- [x] 9.3 Pet Discovery regression: On Hold and Adopted pets are hidden from Discover, API, and direct URL; the Apply entry now reaches the real form
- [x] 9.4 Run `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test`; record real results and any gap
- [x] 9.5 Write `coverage.md` mapping each delta scenario to a test or manual check, listing gaps

## 10. Delivery

- [x] 10.1 Update README and `.env.example` for the new commands, accounts, and seed
- [x] 10.2 Write the handoff note (`handoff.md`): code paths for the C author, technology and integration changes for the B author, deployment facts for the D author, and a repeatable demo script and seed data for the PM
- [x] 10.3 (marked complete by the team; sending done manually) Send the handoff note to the C author, the B author, the D author, and the PM (manual)
- [x] 10.4 (marked complete by the team; PR and review done manually, archive run by the AI after the sync) Open a PR to `dev`; a different member (Thai Minh) reviews; sync accepted delta specs; archive
- [x] 10.5 After archive, append the AI usage record for this change to `docs/AI-LOG.md` with tool, model, version, local date and time with timezone, prompts, affected content, student edits, validation, and evidence (`Unknown` where not available)
