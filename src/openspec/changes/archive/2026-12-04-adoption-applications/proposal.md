## Why

PA4 Part E requires two more functional groups implemented end to end. PAW-51 (E1) is F5 Adoption Application Management together with the authentication it needs. Today `/sign-in` and `/applications/new` are placeholders: a button navigates but nothing authenticates, validates, persists, reviews, holds a pet, or notifies anyone. F5 is the heart of the adoption journey and the first feature where server-side ownership, shelter scope, and consistency under concurrency (one holder per pet) decide correctness. The project specification (`docs/requirements/current/PawLink-Project-Specification.md`, section PA4) fixes the rules, states, and acceptance cases; the UC22 follow-up (UC22-A2) was approved by the PM and the author on 2026-12-02.

## What Changes

- **Accounts and access (slice of F1).** Register a User (UC01), sign in (UC02), sign out (UC03), server-side sessions, roles, and staff-to-shelter membership. Staff are provisioned, never self-registered. Every protected operation resolves the actor and shelter scope on the server.
- **Adoption applications (UC08-UC11).** Submit an application with the minimum form (D7-A) and a policy snapshot, track personal requests with history, supply requested information, withdraw at any non-terminal status.
- **Review, hold, and waitlist (UC20).** A shelter-scoped pool with deterministic filters, review, request-information, reject or close with reason, and "Approve for Visit" as one atomic operation: one holder, pet On Hold, competitors Waitlisted. Release rules, and the Not Ready exception while on hold (D2-A).
- **Adoption-side outcomes (UC22).** Effects of visit outcomes (Suitable, Not suitable, Further review, No-show), the approved post-visit conclusion (UC22-A2), and handover completion (application Completed, pet Adopted, waitlist Closed). Recording these on an appointment is done by the sibling change `visit-handover-appointments` (PAW-52) through contracts defined here.
- **In-app notifications (UC27, D6-A).** A private inbox for each User and each shelter, owned by the `identity` context, written in the same transaction as the business event.
- **Persistence.** New SQL migrations for users, sessions, staff memberships, shelter policy versions, applications and their history, conclusions, and notifications; seed data for the acceptance set (shelters S1/S2, two Staff in S1, one Staff in S2, users U1/U2, pet P).
- **Interface.** Pages for register, sign-in, My Requests, request detail, the real application form, the staff pool and application review, and the notification center, in the existing claymorphism style and Vietnamese UI text.
- **Automated tests** derived from the acceptance cases (spec cases 01-07, the adoption side of 11-12, 14, 15) including concurrency and privacy checks.

Non-goals: UC24 personal profile editing; shelter policy editing UI (UC26) and listing management UI (UC18/UC19), except one minimal staff control to set a pet Not Ready or Available that D2-A needs; intake requests (F6); appointment scheduling screens and outcome recording screens (PAW-52); email delivery; read/unread marking and retention of notifications (OP03 is open); AI matching; any change to an approved business rule.

## Capabilities

### New Capabilities
- `account-access`: Registration, sign-in and sign-out, sessions, roles, staff scope, and the server-side authorization rules every protected operation obeys (UC01-UC03, BR01, NFR-01, NFR-05).
- `in-app-notifications`: Private in-app notifications for Users and shelters, recipient scoping, duplicate protection, and re-checked links (UC27, D6-A, BR12).
- `adoption-submission`: Applying, policy snapshot, tracking, supplying requested information, and withdrawing (UC08-UC11, BR03, BR05, BR13).
- `adoption-review`: Shelter pool, review decisions, the atomic hold and waitlist, release, and the Not Ready exception (UC20, BR04, BR10, BR14, D2-A).
- `adoption-outcomes`: Application and pet effects of visit outcomes, the post-visit conclusion, and handover completion (UC22, UC22-A2, BR07, BR08, D4-A).

### Modified Capabilities

None. Existing main specs (`pet-discovery`, `pet-detail`, `public-ui-design-system`) keep their requirements; the hold only changes data, and the public gate already hides On Hold and Adopted pets. `pet-detail` Apply entry now leads to the real form.

## Impact

- **Bounded contexts**: `identity` (users, sessions, memberships, notification inbox), `adoption` (applications, review, outcomes), `pet` (a small contract to hold, release, mark Adopted, and mark Not Ready or Available inside a caller's transaction), `shelter` (policy version and membership read contracts). `appointment` is touched only through the cancellation and outcome contracts agreed with PAW-52.
- **Code**: `apps/web` modules, route entry points (Server Actions and pages), migrations `0002+`, seed script, tests.
- **Dependencies**: none new. Passwords use Node's built-in `crypto.scrypt`; sessions are rows in PostgreSQL. No ORM, no auth library, no external provider.
- **Schema review**: this adds the project's second set of tables and the first private personal data. The constitution requires reviewed specs before such schema work; this proposal is that review request.
- **Requirement and permission impact**: no workflow, permission, status transition, privacy rule, handover rule, or AI limit changes. This change implements the approved baseline. The open items OP01 (form fields), OP02 (API and concurrency), OP03 (notifications), OP04 (policy snapshot), and OP07 (pool screen) receive concrete proposals in `design.md` for the PM to confirm; nothing here is presented as approved that is not.
- **Cross-change interface with PAW-52**: identifiers, eligible states, and the handover and outcome contracts are defined once in this change's design and referenced by `visit-handover-appointments`.
- **Jira**: PAW-51 (assignee Phat-Trinh, reviewer Thai Minh).
