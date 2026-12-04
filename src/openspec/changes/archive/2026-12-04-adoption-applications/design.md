## Context

See `proposal.md` for motivation and scope. Current state (dev at `0f69359`):

- One Next.js 16 app (`apps/web`), PostgreSQL 18 via Docker Compose, `pg` with plain SQL migrations (`0001_pet_discovery.sql`: `shelters`, `pets`, `pet_photos`). There are no users, sessions, or private data. `/sign-in` and `/applications/new` are placeholders; `pet` already exposes a gated read path.
- The constitution requires domain code free of Next.js, React, and database libraries, thin routes and Server Actions, and no direct imports between contexts. No ORM or auth library may be added without review.
- The specification fixes the states and transitions (adoption application, appointment), the single-holder and unique-active rules, and acceptance cases 01-15. This change covers cases 01-07, the adoption side of 11-12, 14, and 15; the appointment side is `visit-handover-appointments`.

## Goals / Non-Goals

**Goals:**
- Server-authorized, persisted F5 from UI to database, including accounts, with correctness under concurrent actions.
- One contract surface between `adoption`, `pet`, `appointment`, and `identity` that PAW-52 builds on without redesign.
- Behavior that can be checked by tests derived from the acceptance cases.

**Non-Goals:**
- Profile editing, password reset, email verification, multi-factor sign-in, rate limiting beyond a basic delay, and social sign-in.
- Notification read state, retention, and email (OP03 is open).
- A full listing-management or shelter-policy editor.

## Decisions

### D1. Modules and layering
```
modules/identity/   domain: Actor, Role, password policy · application: register, signIn, signOut,
                    resolveActor, notification use cases, ports · infrastructure: pg repos, scrypt hasher
modules/adoption/   domain: Application, status transitions, holder rules · application: submit, track,
                    supplyInformation, withdraw, review, approveForVisit, releaseHold, conclude,
                    outcome contract, ports · infrastructure: pg repos
modules/pet/        application: PetAvailabilityContract (hold, release, markAdopted, markNotReady,
                    markAvailable) · infrastructure: pg implementation on a caller transaction
modules/shelter/    application: ShelterPolicyReader · infrastructure: pg
app/_composition/   wires ports to adapters; the only place that imports several contexts
app/**/actions.ts   Server Actions: parse input, resolve actor, call one use case, map the result
```
Ports that need another context's data live in the consumer's `application` layer and take an opaque `Tx` from `shared/db/transaction.ts`. Contexts reach each other only through these ports, wired in `_composition`, so `adoption` never imports `pet` internals and vice versa (the `pet` Not Ready hook calls an adoption port, `adoption` holds through a pet port).

### D2. Authentication without a new dependency
Passwords: `node:crypto` `scrypt` with a per-user random salt, parameters stored in the hash string, `timingSafeEqual` for comparison. Sessions: a random 32-byte token in an HttpOnly, SameSite=Lax cookie (`Secure` when the request is HTTPS); the database stores `sha256(token)`, creation and expiry (7 days), so a leaked table cannot be replayed. `resolveActor(token)` reads the session, the user (status Active), and active staff memberships, and returns `Actor { userId, role, shelterIds }` per request (React `cache` per request). Sign-in errors are generic; a fixed small delay on failure reduces guessing. Alternatives: Auth.js or Better Auth (rejected for now: new dependency and schema, review needed).

### D3. Authorization model
Every use case takes an `Actor` (or `null` for a guest) and enforces: authenticated; owner or same-shelter; allowed state. Repositories filter by owner or shelter in SQL (`WHERE user_id = $actor`) so a mistake cannot return foreign rows. Not-owner, other-shelter, and missing records all produce the same `NotFound` result (OP02: the three outcomes are indistinguishable to the caller). Role, user id, and shelter id from the client are ignored.

### D4. Data model (migrations `0002_identity.sql`, `0003_adoption.sql`, `0004_adoption_outcomes.sql`)
```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ staff_memberships : "staff of"
  shelters ||--o{ staff_memberships : employs
  shelters ||--o{ shelter_policy_versions : publishes
  users ||--o{ adoption_applications : submits
  pets ||--o{ adoption_applications : receives
  shelter_policy_versions ||--o{ adoption_applications : "snapshot of"
  adoption_applications ||--o{ adoption_events : "history"
  adoption_applications ||--o{ adoption_information_requests : asks
  adoption_applications ||--o| adoption_conclusions : "concluded by"
  users ||--o{ notifications : "inbox (user)"
  shelters ||--o{ notifications : "inbox (shelter)"
```
Key columns and constraints:
- `users(id, email unique on lower(email), display_name, password_hash, role CHECK in ('User','Staff'), status)`; `sessions(token_hash pk, user_id, expires_at)`; `staff_memberships(user_id, shelter_id, revoked_at)` active when `revoked_at IS NULL`.
- `shelter_policy_versions(id, shelter_id, version, content, published_at)`, unique on `(shelter_id, version)`.
- `adoption_applications(id, user_id, pet_id, shelter_id, status CHECK in the ten statuses, contact_*, housing_*, experience, care_plan, policy_version_id, policy_snapshot, acknowledged_at, status_reason, version, created_at, updated_at)`.
  - Unique partial index on `(user_id, pet_id)` where status is not terminal: BR03.
  - Unique partial index on `(pet_id)` where status in ('Approved for Visit','Approved for Handover'): BR04, one holder per pet even if application code has a bug.
- `adoption_events(id, application_id, actor_user_id, event_type, from_status, to_status, reason, created_at)`: audit and history, append-only.
- `adoption_information_requests(id, application_id, question, asked_by, asked_at, answer, answered_at)`.
- `adoption_conclusions(id, application_id UNIQUE, visit_appointment_id, result, reason, decided_by, decided_at)`: at most one conclusion (UC22-A2).
- `notifications(id, recipient_user_id, recipient_shelter_id, type, summary, target_type, target_id, dedupe_key, created_at)`; a CHECK requires exactly one recipient; unique on `(dedupe_key, coalesce(recipient_user_id, recipient_shelter_id))` gives one notification per event and recipient.
- `adoption_visit_outcomes(id, application_id, appointment_id UNIQUE, outcome, reason, decided_by, decided_at)` (migration `0004`): written by `applyVisitOutcome`, so a repeated recording is safe and a conclusion cites a recorded visit through a foreign key. A cancelled or no-show visit never gets a row, so it is never evidence.
Terminal statuses: Rejected, Withdrawn, Closed, Completed.

### D5. Transactions and concurrency (OP02)
Each command runs in one transaction under READ COMMITTED with explicit locks, always in this order to avoid deadlocks: the `pets` row (`SELECT ... FOR UPDATE`), then the application rows involved by id. After locking, the command re-reads the states and applies the transition table; a failed precondition returns `Conflict` with the current state, and the UI reloads. The two partial unique indexes are the backstop: a violation is mapped to `Conflict` (duplicate application or second holder). Two Staff approving at once serialize on the pet lock, so one wins. Idempotency: a command that finds the record already in the target state produced by the same decision returns the saved result without new events or notifications; notifications additionally carry a `dedupe_key` derived from the event id. Alternative: optimistic version checks only (rejected: the hold touches several rows; the row lock is simpler and proven).

### D6. Interface with PAW-52 (agreed once, used by both changes)
Identifiers: application id and appointment id are UUIDs; a request reference is `{ kind: 'adoption' | 'intake', id }`. Eligible states per appointment type: Adoption Visit needs the application in Approved for Visit; Adoption Handover needs the holder in Approved for Handover (Suitable decision from the visit or a conclusion); Intake Handover needs an intake request in Accepted for Handover.
Contracts (all take the caller's `Tx`):
- Exposed by `adoption`: `getRequestForAppointment(tx, actor, applicationId)` returning owner, shelter, status, holder flag, and whether a Suitable decision exists or a Further review is unresolved; `applyVisitOutcome(...)`; `completeHandover(...)`.
- Consumed by `adoption` from `appointment`: `cancelActiveAppointments(ref, reason, actor)`. Adoption keeps its own record of visit outcomes (table above), so it does not need to read a completed visit from `appointment`. Call order: the appointment context calls the adoption contract before it locks any appointment row (pet row, then application, then appointments) and sets the visit or handover appointment to Completed before the call, so ending the application does not cancel the appointment being recorded.
- Exposed by `pet`: `hold`, `release`, `markAdopted`, `markNotReady`, `markAvailable`, each failing if the pet is not in an allowed source state.
Handover updates: `completeHandover` sets the application Completed, the pet Adopted, closes the waitlist with a reason, and emits notifications in one transaction.

### D7. In-app notifications (OP03 proposal)
Stored in `notifications` inside the business transaction through `NotificationPort.publish(tx, event)` implemented by `identity`. A shelter recipient is the shelter id and is shown to Staff with an active membership. Summaries use generic wording and never name other applicants. No read state, retention, retries, or email. Because writing is in the same transaction, there is no delivery failure to retry; the only retry case is a repeated request, handled by `dedupe_key`.

### D8. Policy snapshot (OP04 proposal)
`shelter_policy_versions` holds the published text per version (seeded here; a later shelter feature edits it). Submitting stores `policy_version_id`, a copy of the text, and the acknowledgement time. The form displays the current version and submits its id. If that version is no longer current when the form is submitted, the server refuses the write and shows the new text so the user can re-read and acknowledge it again.

### D9. Form fields (OP01 proposal)
Contact name (1-100), phone (digits, plus and spaces, 8-15 digits), address (5-200); housing type (House, Apartment, Other) and optional housing notes (up to 500); experience (1-1000) and care plan (1-1000); policy acknowledgement (required). No attachments. Validation runs on the server; errors are keyed by field and the form returns the entered values.

### D10. Pool screen (OP07 proposal)
`/staff/applications`: shelter-scoped list, page size 20, filters by status and submission period, sort by submission time (oldest first by default) or last update, stable tie-break on id. A "completeness" sort is omitted because every core group is mandatory at submission, so all applications are equally complete; it can be added if optional fields are introduced. Nothing ranks applicants.

### D11. Error semantics (OP02)
Use cases return a typed result: `ok`, `ValidationFailed(fields)`, `NotFound` (unauthorized, foreign, or missing), `Conflict(current)`, `Unauthenticated`. Pages redirect `Unauthenticated` to `/sign-in?next=...`. HTTP read endpoints map `NotFound` to 404, `Conflict` to 409, validation to 422, and failures to a generic 503. Server Actions return the same result type to the form.

### D12. Pages and actions
Public: `/register`, `/sign-in`. User: `/me/requests`, `/me/requests/[id]`, `/applications/new?petId=`, `/notifications`. Staff: `/staff/applications`, `/staff/applications/[id]`, `/staff/pets` (minimal Not Ready or Available control), `/notifications`. Forms work without JavaScript through Server Actions. Pages are in Vietnamese and use the claymorphism components. Next.js 16 conventions (async `cookies()`, async `searchParams`) are checked against the docs bundled in `node_modules/next/dist/docs` before coding.

### D13. Not Ready control (D2-A)
`pet.setAvailability(actor, petId, 'Not Ready' | 'Available')` for Staff of the pet's shelter; Adopted pets cannot be changed. Moving an On Hold pet to Not Ready calls the adoption port `onPetNotReady(tx, petId, actor)` in the same transaction. This is the minimum for D2-A and overlaps F4 (UC18); it is documented as interim and does not add listing management.

### D14. Seed and test data
Seed adds shelters S1 and S2 (existing ids), Staff A and B in S1, Staff C in S2, users U1 and U2, and policy version 1 per shelter, plus a Published and Available pet P in S1. Test and seed passwords come from an environment variable (`SEED_PASSWORD`, default documented as local only), hashed at seed time; no real credentials. Integration tests reset a throwaway schema per run as in PAW-45.

### D15. Testing
Unit: transition table, validators, password hashing, `safeNextPath` reuse. Integration against PostgreSQL: acceptance cases 01-07, the adoption side of 11-12, 14 (fault injection through a failing port stub), 15; concurrency (two parallel approvals repeated many times, duplicate submissions), cross-user and cross-shelter probes through use cases and HTTP handlers, session expiry. Component tests for forms and states. Only observed results are reported.

## Risks / Trade-offs

- [Hand-rolled authentication] → Small surface (scrypt, DB sessions), reviewed in the proposal, covered by tests; a library can replace the ports later.
- [Row locking and partial unique indexes tie correctness to PostgreSQL] → Acceptable; PostgreSQL is the only store, and tests run against it.
- [Cross-context transactions through ports can drift into hidden coupling] → Ports are small and listed in D6; `_composition` is the only wiring point; lint boundary checks are added to the tasks.
- [Scope is large: accounts, notifications, three adoption capabilities] → Tasks are ordered so that accounts, then submission, then review give a demonstrable slice early; outcomes are tested through contract calls until PAW-52 adds screens.
- [Interim Not Ready control overlaps F4] → Labeled interim, minimal, no listing management.
- [PAW-52 depends on this change's contracts] → D6 fixes them first; any change after review is made in both artifacts.

## Migration Plan

1. Add migrations `0002` and `0003`; run `pnpm db:migrate`; extend the seed and run `pnpm db:seed`.
2. Rollback for development: `pnpm db:down` with the volume dropped, or a down script that drops the new tables in reverse order. No production data exists.
3. `.env.example` gains `SEED_PASSWORD` (local only); no secret is committed.

## Open Questions

- OP01, OP03, OP04, OP07 proposals in D7-D10 await PM confirmation; changing them later changes limits and wording, not the structure.
- Whether staff provisioning needs an operator script beyond seed data can wait for the shelter feature.
