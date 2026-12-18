# Submit, review and receive real intake requests

## Why

After PA4, intake (F6) only works on two seeded, simulated requests: a User can view and withdraw them and Staff can schedule a handover and confirm receipt, but nobody can create or review a request. PA5 requires every functional group to run with real data. PAW-59, PAW-60 and PAW-61 deliver UC12, UC09 (intake), UC21, UC10, UC25 and UC23 so that a request can travel from submission to a physical handover without seeded data.

## What Changes

- **Submit (PAW-59, UC12).** A signed-in User chooses Owner Surrender or Found Animal and a shelter that accepts intake, fills the minimum form of D7-A, and creates a Submitted request owned by their session. Missing or invalid fields create nothing. Guests are sent to sign-in. Authorised Staff of the chosen shelter are notified.
- **Track (PAW-59, UC09).** The User's intake list and detail show the new request, its code, kind, status and history. The existing simulated requests stay, still labelled simulated; new requests are not.
- **Review (PAW-60, UC21).** Staff start review, ask for information, accept for handover, decline with a reason or close with a reason. Every decision checks the current status and shelter at write time and records actor, time and reason.
- **Supplement and withdraw (PAW-60, UC10 and UC25).** The User answers a Needs Information question on the same request, which returns it to Under Review. The User can withdraw while the request is not yet Received or terminal.
- **Receipt (PAW-61, UC23).** Accepting a request, scheduling or confirming a handover creates no pet. Only Staff of the right shelter confirming the real receipt sets Received and creates exactly one Draft, Not Ready pet record through the existing pet contract. Staff may still confirm a direct receipt for an accepted request that has no appointment.
- **BREAKING for tests only.** The requirement "The system SHALL NOT offer intake submission or review screens" is removed; the seeded requests and their tests keep working.

## Capabilities

### New Capabilities

- `intake-submission`: creating and tracking an intake request (UC12, UC09 for intake).
- `intake-review`: Staff review decisions, information requests, supplementary answers and Closed (UC21, UC10, UC25 rules for the new lifecycle).

### Modified Capabilities

- `intake-handover`: remove the "no submission or review screens" limit, make the simulated label apply only to seeded requests, and state that receipt works with or without a Confirmed appointment.

## Impact

Intake module (domain status rules, application use cases, repository), migration `0007`, new pages under `/me/intake` and `/staff/intake`, notification texts. Uses `pet.createFromIntake`, the notification port and the appointment lifecycle contract unchanged. The shelter intake policy shown beside the form belongs to PAW-66 (H2); until it exists the form shows no policy text and still works. Attachments stay out of scope (OP01). This change needs team review before code, as the task descriptions require.
