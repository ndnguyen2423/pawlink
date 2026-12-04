## Context

See `proposal.md` for motivation and scope. This change builds on `adoption-applications` (PAW-51): accounts and sessions (`Actor`), the notification port, `withTransaction`, the adoption and pet contracts of its design D6, and the pet row locking order. Without those, only the pure domain rules here can be written.

Rules fixed by the specification: appointment statuses and transitions, the replace-and-link rule for Confirmed appointments (D1-B), at most one Confirmed appointment per request and type, appointments independent of their request (BR07), the mandatory visit before an adoption handover (BR08, D4-A), and receipt creating exactly one pet record in Not Ready and Draft (D3-A).

## Goals / Non-Goals

**Goals:**
- Appointments that are correct under concurrency (one Confirmed per request and type, atomic replacement) and never change a request by themselves.
- A single transaction whenever an appointment change and a request or pet change belong together.
- A repeatable demo of all three appointment types from seed data.

**Non-Goals:**
- Intake submission and review screens (F6), calendar sync, reminders, notice periods, shelter-wide capacity, recurring appointments.
- Editing shelter time zones through a screen (seeded value only).

## Decisions

### D1. Modules
```
modules/appointment/ domain: Appointment, AppointmentType, status transitions · application: propose,
                     respond (confirm/decline), counterPropose, reschedule, cancel, recordVisitOutcome,
                     recordNoShow, confirmAdoptionHandover, queries, ports · infrastructure: pg repos
modules/intake/      domain: IntakeRequest (status, kind) · application: viewIntake, confirmReceived,
                     withdrawIntake, ports · infrastructure: pg repos (seeded data only for creation)
```
Cross-context access uses the ports of `adoption-applications` D6: from `adoption` the request read (`getRequestForAppointment`), `applyVisitOutcome`, and `completeHandover`; to `adoption` this change provides `cancelActiveAppointments`. Adoption records visit outcomes itself, so no completed-visit read is needed. `pet` provides `createFromIntake(tx, input)`. Wiring stays in `app/_composition`. Intake handover uses an `IntakeRequestGateway` port in `appointment`, implemented by `intake`.

### D2. Data model (migration `0005_appointments.sql`, after `0004_adoption_outcomes.sql` of PAW-51)
```mermaid
erDiagram
  adoption_applications ||--o{ appointments : "has"
  intake_requests ||--o{ appointments : "has"
  appointments ||--o{ appointment_events : "history"
  appointments ||--o| appointments : "replaces"
  intake_requests ||--o| pets : "creates on receipt"
  shelters ||--o{ intake_requests : manages
```
- `appointments(id, adoption_application_id, intake_request_id, type, status, proposed_by_user_id, starts_at timestamptz, location, replaces_appointment_id, reason, absent_party, created_at, updated_at)`. CHECK that exactly one of the two request ids is set. A generated column `request_key` (the set id as text) supports the unique partial index on `(request_key, type)` where status = 'Confirmed': the database guarantees at most one Confirmed appointment per request and type even under concurrent confirms.
- `appointment_events(id, appointment_id, actor_user_id, event_type, from_status, to_status, reason, created_at)`, append-only.
- `intake_requests(id, user_id, shelter_id, kind, status, animal_name, species, description, simulated boolean, received_at, received_by, created_at)`; `pets.intake_request_id` (nullable, unique) links the single pet created on receipt.
- `shelters.timezone text NOT NULL DEFAULT 'Asia/Ho_Chi_Minh'`.

### D3. Appointment transitions
Pending Confirmation to Confirmed (recipient), Declined (recipient or counter-proposal), Cancelled (either party); Confirmed to Cancelled (either party or reschedule), Completed or No-show (Staff only); Completed, No-show, Declined, Cancelled are final. Exactly the transition table of the specification; the domain exposes one function that returns the allowed next statuses so the UI and the use cases cannot disagree.

### D4. Locking order and atomic replacement
Lock order across contexts is fixed to avoid deadlocks: the pet row (adoption requests only), then the request row, then the appointment rows by id. Replace and counter-propose run in one transaction: `UPDATE appointments SET status = $new WHERE id = $id AND status = $expected` (zero rows means Conflict), then insert the linked replacement; any error rolls both back. Confirm uses the same guard plus the unique index; a unique violation maps to Conflict. Ending a request calls `cancelActiveAppointments` inside the request's transaction.

### D5. Times and validation (OP05 proposal)
The form takes a date and a time in the shelter's time zone; the server converts to an absolute instant and stores `timestamptz`. Display always names the shelter's zone (`Intl.DateTimeFormat` with the zone). Validation at save: strictly in the future, location 1-200 characters, type known. No notice period and no capacity limit because the specification gives no basis. A `Clock` port supplies "now" so tests can move time without waiting. Alternative: store local time strings (rejected: ambiguous across zones).

### D6. Outcome recording
`recordVisitOutcome` and `confirmAdoptionHandover` check scope, that the appointment is Confirmed and of the right type, then, in one transaction, change the appointment and call the adoption contract. A repeated call finds the appointment already Completed with the same outcome and returns the saved result. Nothing runs on a timer.

### D7. Intake receipt (UC23) and withdrawal (UC25)
`confirmReceived` locks the intake row, verifies status Accepted for Handover and shelter scope, sets Received with actor and time, completes the Confirmed Intake Handover, creates the pet through `pet.createFromIntake` (availability Not Ready, listing Draft, species and name from the intake, no photos), and publishes notifications. The unique `pets.intake_request_id` makes a second creation impossible, and a repeat returns the existing pet. `withdrawIntake` sets Withdrawn, cancels open appointments, creates nothing. Seed rows are marked `simulated` and shown as such.

### D8. Pages and actions
User: appointment panel on `/me/requests/[id]` (propose, answer, counter, change time, cancel); `/me/intake` and `/me/intake/[id]`. Staff: the same panel plus outcome and no-show actions on `/staff/applications/[id]`; `/staff/intake` and `/staff/intake/[id]` with the receipt action. Server Actions return the shared typed result (design D11 of `adoption-applications`). The panel shows only actions allowed by the domain function of D3. Vietnamese, claymorphism components.

### D9. Notifications
Through the inbox port of PAW-51, one event per appointment change and recipient, with the same dedupe key rule; shelter recipients for Staff, the User for the owner; text never names another applicant.

### D10. Testing
Unit: transition function, time conversion, validation. Integration against PostgreSQL with the seed: cases 08 (right party, one Confirmed, concurrent confirms), 09 (counter, reschedule, replacement declined, failure injected so the old stays), 10 (cancel and no-show keep the request), 11 and 12 appointment side (outcomes, repeats, premature handover), 13 (intake: withdraw vs receive twice, exactly one pet), 14 (rollback), 15 (appointment notifications), the "time passes" test with the `Clock`, and privacy probes for another user and another shelter. Only observed results are reported.

## Risks / Trade-offs

- [Depends on PAW-51 contracts] → The contracts are fixed in its design D6; E2 starts coding after they are reviewed; domain tests can start earlier.
- [Time zone conversion without a library] → A small, tested helper using `Intl`; the seeded zone has no daylight saving, and the tests include a zone with it.
- [Seeded intake could be mistaken for a finished F6] → Marked simulated in the UI and the documentation; no submission or review screens; the PM confirms before the demo.
- [Multiple Pending proposals for one request and type are allowed] → Confirming is blocked while another is Confirmed and the database index backs it; stale pending proposals can be cancelled by either party.
- [Larger surface for the integration step] → PAW-53 verifies both changes together on one database.

## Migration Plan

1. Add migration `0005`; run `pnpm db:migrate`; extend the seed (intake requests in Accepted for Handover for U1/S1, shelter time zone) and run `pnpm db:seed`.
2. Rollback for development: drop the volume or run a down script that drops the new tables and columns in reverse order.

## Open Questions

- OP05 limits (notice, capacity) stay unset until the PM provides a basis.
- The PM confirms the seeded intake source; if F6 becomes available first, the seed is replaced by real requests without changing the specs.
