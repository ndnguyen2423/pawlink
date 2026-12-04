## Why

PAW-52 (E2) is the second functional group of PA4 Part E: F7 Visit and Handover Coordination. Adoption and intake both need appointments, and the specification makes appointments independent of the request they belong to: cancelling or missing an appointment never ends a request, the adoption visit is mandatory before an adoption handover, and a handover is a real event that Staff must confirm. Nothing of this exists today. It builds directly on `adoption-applications` (PAW-51), which provides accounts, applications, the single-holder rule, notifications, and the adoption-side outcome contracts.

## What Changes

- **Scheduling (UC14-UC17).** Propose, confirm, decline, counter-propose, reschedule a Confirmed appointment with the approved replace-and-link rule (D1-B), and cancel, for the three types: Adoption Visit, Adoption Handover, Intake Handover. Each appointment belongs to exactly one request and keeps a full history.
- **Outcome recording (UC22, appointment side).** Staff record the visit outcomes (Suitable, Not suitable, Further review needed), No-show, and the confirmation of a physical handover. Completion is never automatic; effects on the adoption go through the contracts defined in `adoption-applications`.
- **Intake handover (UC14 A3, UC23, UC25).** A minimal intake request, seeded as simulated data in `Accepted for Handover`, so the Intake Handover appointment, the confirmation that the animal was received (creating exactly one internal pet record, Not Ready and Draft), and the User's withdrawal before receipt can run end to end. F6 itself is not delivered or claimed.
- **Persistence and interface.** Migration for appointments and their history, a minimal intake table, shelter time zone; appointment panels on the request pages of Users and Staff; Staff outcome and receipt screens; notifications through the existing inbox.
- **Automated tests** for spec cases 08-10, 11 and 12 (appointment side), 13, 14 (replace failure), and 15 (appointment events).

Non-goals: the full intake workflow (UC12 submit, UC21 review) and its screens; calendar synchronization; notice periods and shelter-wide capacity limits (OP05 gives no basis); email; reminders; and any change to an approved rule.

## Capabilities

### New Capabilities
- `appointment-scheduling`: Proposing, confirming, declining, countering, rescheduling, and cancelling appointments with history, ownership, time handling, and conflict rules (UC14-UC17, D1-B, BR07, AC10, AC11).
- `appointment-outcomes`: Recording completion, visit outcomes, No-show, and confirmed handover without automatic completion (UC22, BR08, AC09, NFR-04, NFR-09).
- `intake-handover`: The Intake Handover appointment, confirming the animal was received with exactly one pet record, and withdrawing before receipt, on a minimal and clearly simulated intake request (UC23, UC25, D3-A, BR06, AC12, AC13).

### Modified Capabilities

None. Nothing already in the main specs changes. The pet created on receipt is Not Ready and Draft, so the public gate in `pet-discovery` and `pet-detail` keeps hiding it.

## Impact

- **Bounded contexts**: `appointment` (new), `intake` (minimal table and the receipt and withdrawal operations, seeded data only), `adoption` and `pet` through the contracts of `adoption-applications` (design D6 there), `identity` for notifications, `shelter` for the time zone.
- **Code**: `apps/web` modules, entry points, migration `0004`, seed additions, tests.
- **Dependencies**: none new.
- **Requirement and permission impact**: none. The change implements the approved appointment rules and D1-B, D4-A, D3-A. The open item OP05 (time zone, validation, notice, conflicts) receives a concrete proposal in `design.md` for PM confirmation: store UTC instants, show the shelter's time zone, require a future time, no notice period, one Confirmed per request and type.
- **Dependency on PAW-51**: needs accounts, sessions, the adoption contracts, and the notification port. The contracts are defined once in `adoption-applications/design.md` D6 and used unchanged here.
- **Open dependency (intake data)**: the intake source is a seeded simulated request in `Accepted for Handover`, owned by U1 and shelter S1, as the specification proposes. The PM must confirm this before the demo is recorded; until then it is a proposal.
- **Jira**: PAW-52 (assignee Phat-Trinh, proposed reviewer Trung Hien).
