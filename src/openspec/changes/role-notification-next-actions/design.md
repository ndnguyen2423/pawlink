# Design: notification content and next action

## Context

`notifications` rows hold type, summary, target type and id, recipient (user or shelter) and a dedupe key. `notificationHref` already maps a row to the owner or shelter page. The summary text states what happened but not who must act or what to do. Producers are spread over adoption, appointment and (soon) intake.

## Goals / Non-Goals

**Goals:** one place that turns an event type and recipient into a readable status, actor and next step; tests that every produced type has a mapping; no new tables.

**Non-Goals:** read state, retention, email, push, new notification types beyond those of the intake change, changing producers' dedupe rules.

## Decisions

1. **Derive, do not store.** A pure function `describeNotification(type, recipientKind)` in the identity context returns `{ status, actor: "you" | "other" | "none", next }`. Alternative: new columns filled by each producer; rejected because it touches every producer and needs a backfill for existing rows.
2. **Unknown types degrade safely.** A type without a mapping shows only its summary and link. A unit test lists every `type` string emitted in the code base and fails when one has no mapping, so a new event cannot ship without it.
3. **Links stay authorised by the target page.** The center keeps using `notificationHref`; the target page re-checks access. The page never loads target data itself.
4. **Combined notice stays one row per recipient.** The D9-A notice already has its own type; the mapping gives it the "time confirmed, others cancelled" status and the next step "view the appointment".
5. **No surplus notices is a test, not new code.** Tests assert row counts after repeated actions, injected failures and refused stale actions, using the producers' real use cases.

## Risks / Trade-offs

- [Mapping drifts from producers] → the exhaustiveness test.
- [Wording differs between roles] → the mapping takes the recipient kind and has separate texts for User and shelter.
- [Intake types arrive later] → mapping entries for them are added in the same PR as the intake events.

## Migration Plan

None. Rows created earlier are described by the same mapping.
