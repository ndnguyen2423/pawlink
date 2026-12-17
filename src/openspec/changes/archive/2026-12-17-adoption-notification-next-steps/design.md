# Design: descriptions proved by real events

## Context

The mapping is a table keyed by type with a `user` and a `shelter` entry. The first version of the guard read source files and matched string literals. That cannot see a type assembled at run time, a type without the expected prefix, or a type that appears only in the table. Producers differ in naming: adoption mixes `application_*` and plain `information_*`.

## Goals / Non-Goals

**Goals:** the three missing descriptions; a guard that fails when any real event lacks a description.

**Non-Goals:** renaming existing types (stored rows depend on them), adding notices, a read state.

## Decisions

1. **Add entries, keep type names.** `information_requested` (user, you), `information_provided` (shelter, you) and `application_rejected` (user, none) join the table. Renaming the plain types would change stored data and dedupe keys.
2. **Guard from behaviour.** An integration test drives the use cases (adoption: submit, review, ask, answer, select, waitlist, release, reject, close, withdraw, handover approved, completed; appointment: propose, confirm, decline, replace, cancel, no-show; intake: submit through received) on a throwaway database, then reads `SELECT DISTINCT type, recipient kind` from `notifications`. Each pair must have a description. Alternative: widen the regex. Rejected because it still misses run-time names.
3. **Render from real rows.** The same test builds `NotificationItem`s from the stored rows and renders `NotificationList` for each role, asserting the heading, the actor label, the next step, the link and that the other role's entries are absent.
4. **Orphan guard stays small.** A described type that no real flow produced is reported, so the table does not keep entries for events that no longer exist; the guard reads the table, not the source.
5. **Texts.** Applicant asked: "needs information, you must act: open the application and answer". Shelter answered: "answer received, you must act: read it and continue the review". Rejected: "application rejected, no action: open the application to read the reason".

## Risks / Trade-offs

- [The flow test is long] → it reuses fixtures and runs once; failures name the missing pair.
- [Type names with and without prefixes remain] → documented in the producers list in the evidence.

## Migration Plan

None. Stored rows are described by the same table.
