# Design: intake submission, review and receipt

## Context

The `intake` context today holds a minimal `intake_requests` table (migration 0005), use cases for view, list, confirm receipt and withdraw, and Postgres adapters. Seeded rows are marked `simulated = true`, and the column defaults to true. Appointments, notifications and the pet contract `createFromIntake` already exist. The adoption context already solves the same shape of problem (information requests, answers, history, stale-screen refusal); intake should follow its patterns without importing its code. See proposal.md for the reasons.

## Goals / Non-Goals

**Goals:** a User-created request that follows the approved lifecycle end to end; every write checks session, ownership or shelter scope and current status in one transaction; the pet record appears only at receipt.

**Non-Goals:** attachments (OP01), email, an intake policy editor (PAW-66), editing a submitted request outside Needs Information, any change to appointment rules or to the pet record fields.

## Decisions

1. **Extend `intake_requests` instead of adding a table per type.** Add nullable columns for the type-specific fields (carer, surrender reason, found time, place, identifying features, observed condition) and enforce with CHECK constraints that the fields of the chosen type are present and those of the other type are null. Alternative: two tables or a JSON column; rejected because queries, validation and the existing receipt code stay simpler with one row per request and typed columns.
2. **Real requests are not simulated.** Migration 0007 changes the default of `simulated` to false; seeded rows keep `true`. The UI label depends only on this flag.
3. **History and questions in their own tables.** `intake_events` (actor, event type, from and to status, reason, time) and `intake_information_requests` (question, answer, asked and answered times), mirroring `adoption_events` and `adoption_information_requests`. A partial unique index allows one unanswered question per request.
4. **One transition table in the domain.** The approved transition table is a pure function in `intake/domain/status.ts`. Every use case asks it after re-reading the locked row, so a stale screen or a concurrent withdrawal gets a conflict. Intake takes the request row lock first because no pet exists before receipt.
5. **Ending a request reuses the appointment lifecycle contract.** Closed and Withdrawn cancel open appointments through the existing lifecycle path so history and notifications stay consistent. Declined cannot have an open appointment by rule.
6. **Receipt unchanged except the appointment may be absent.** `confirmReceived` already records receipt and calls `createFromIntake` once through the unique `pets.intake_request_id`. The change removes any assumption that a Confirmed appointment exists and keeps the unique index as the last safeguard.
7. **Shelter availability.** Add `shelters.accepts_intake boolean NOT NULL DEFAULT true`. The submit form lists only shelters where it is true and the server rechecks. No editing screen is part of this change.
8. **Notifications.** New event types use the existing port with dedupe keys `intake:<id>:<event>` per recipient. Texts name only the request's own animal.
9. **Routes stay thin.** Server Actions parse form data, resolve the actor and call use cases; pages reuse `intake-views` and the existing appointment panel.

## Risks / Trade-offs

- [Wide table] → CHECK constraints and domain validation keep the other type's columns null.
- [Direct receipt without an appointment bypasses scheduling] → approved by the task and by D3-A; receipt still needs Accepted for Handover and Staff of the shelter.
- [Intake policy text not available yet] → the form works without it and shows the published policy when PAW-66 lands.
- [Notification text length] → intake texts are short; a test uses an 80-character animal name against the 500-character inbox limit.

## Migration Plan

Migration `0007_intake_requests.sql` adds columns, tables and defaults; existing seeded rows keep their values. Roll back by restoring the database from a dump; no data is rewritten. The final number is decided at merge if another migration lands first.

## Open Questions

- The exact Vietnamese labels of the form fields can be refined in review without changing the specs.
