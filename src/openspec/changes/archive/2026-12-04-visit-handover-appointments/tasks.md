## 1. Review gate and setup

- [x] 1.1 Team reviews this proposal, the three delta specs, the design, and these tasks; record approval before code. Proposed reviewer: Trung Hien
- [x] 1.2 Confirm the PAW-51 contracts (design D6 of `adoption-applications`) are reviewed; list any change and apply it to both changes
- [x] 1.3 PM confirms the seeded intake source (design D7) and the OP05 proposal (design D5), or records a different choice
- [x] 1.4 Create branch `feature/PAW-52-visit-handover-appointments` from `dev` (after PAW-51 is merged or from its branch if agreed); confirm Jira PAW-52 is assigned to Phat-Trinh
- [x] 1.5 Baseline: `pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm test` pass before changes

## 2. Schema and seed

- [x] 2.1 Write migration `0005_appointments.sql` (`0004` is PAW-51's adoption outcomes): `appointments` (exactly-one-request CHECK, generated `request_key`, unique partial index on Confirmed), `appointment_events`, `intake_requests`, `pets.intake_request_id` unique, `shelters.timezone`
- [x] 2.2 Extend the seed: shelter time zones, simulated intake requests in Accepted for Handover for U1 in S1 (and a second for independent cases), appointment fixtures for tests
- [x] 2.3 Run migrate and seed against local PostgreSQL and record the real output

## 3. Domain and time

- [x] 3.1 Appointment domain: types, statuses, one transition function for the allowed next statuses; exhaustive unit tests
- [x] 3.2 `Clock` port and the time helper (shelter-zone date and time to an absolute instant, display with the zone); tests including a zone with daylight saving and the past-time rule
- [x] 3.3 Validators for proposals (future time, location length, known type, forced shelter location for intake)

## 4. Scheduling use cases

- [x] 4.1 `proposeAppointment` with eligibility per type through the adoption and intake gateways, one-Confirmed check, notifications
- [x] 4.2 `confirmAppointment` and `declineAppointment` (recipient only, stale and competing checks, unique-violation mapping)
- [x] 4.3 `counterPropose` and `rescheduleConfirmed` in one transaction with the expected-status guard; failure rolls back
- [x] 4.4 `cancelAppointment` with optional reason; request status unchanged
- [x] 4.5 `cancelActiveAppointments` for the adoption and intake endings; append-only history events. Adoption keeps visit outcomes itself, so no completed-visit read is provided
- [x] 4.6 Tests for cases 08, 09, 10 including parallel confirms repeated many times and failure injection for case 14

## 5. Outcome use cases

- [x] 5.1 `recordVisitOutcome` (three outcomes, reason for Not suitable) calling the adoption contract in one transaction
- [x] 5.2 `recordNoShow` with the absent party when known
- [x] 5.3 `confirmAdoptionHandover` with the premature, wrong-type, not-Confirmed, and repeat checks
- [x] 5.4 Test that passing time never completes anything, using the `Clock`; tests for case 11 appointment side, case 12, and case 10 no-show

## 6. Intake handover

- [x] 6.1 `intake` module: domain statuses, `viewIntake` (owner and shelter only), `confirmReceived` (one transaction: Received, appointment Completed, `pet.createFromIntake`, notification), `withdrawIntake`
- [x] 6.2 `pet.createFromIntake(tx, input)`: Not Ready and Draft, no photos, unique link to the intake; repeat returns the existing pet
- [x] 6.3 Tests for case 13 (withdraw vs receive twice, exactly one pet, not visible in Discover) and ownership and shelter probes

## 7. Interface

- [x] 7.1 User appointment panel on `/me/requests/[id]` and the intake pages `/me/intake` and `/me/intake/[id]` showing the simulated label
- [x] 7.2 Staff appointment panel with outcome and no-show actions on `/staff/applications/[id]`; `/staff/intake` and `/staff/intake/[id]` with the receipt action
- [x] 7.3 Show only the actions allowed by the transition function; display times with the shelter zone; Vietnamese copy; keep form input on errors
- [x] 7.4 Component tests for the panels and states; keyboard check of the forms

## 8. Cross-cutting verification

- [x] 8.1 Notification checks for case 15 (appointment events): right recipients, no other applicant's data, link access re-checked
- [x] 8.2 Probe tests: another user, another shelter, guest, guessed ids, client-supplied scope on every appointment action
- [x] 8.3 Run `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test`; record real results and any gap
- [x] 8.4 Write `coverage.md` mapping each delta scenario to a test or manual check, listing gaps

## 9. Delivery

- [x] 9.1 Update README for the new commands and demo data
- [x] 9.2 Hand the code paths to the C author and the tech-stack changes to the B author; hand the repeatable demo script and seed data to the PM
- [x] 9.3 Open a PR to `dev`; a different member (Trung Hien) reviews; sync accepted delta specs; archive
- [x] 9.4 After archive, append the AI usage record for this change to `docs/AI-LOG.md` with tool, model, version, local date and time with timezone, prompts, affected content, student edits, validation, and evidence (`Unknown` where not available)
