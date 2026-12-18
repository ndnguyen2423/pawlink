# Show private notifications with the next action for each role

## Why

The notification center lists a summary and a link. PA4 added notices for adoption and appointments and the combined notice for D9-A, and the new intake lifecycle (change `intake-request-lifecycle`) adds more events. PAW-63 asks that a User or Staff member can see, for every update, what the new status is, who has to act, what the next step is and where to go, and that repeats, failures and stale appointments create no surplus notices.

## What Changes

- Each notification shows its event, the new status, who must act next (the reader, the other party, or nobody) and the next step in plain Vietnamese, and links to the right record for that reader: a User to `/me/...`, Staff to `/staff/...` in the same shelter.
- The center covers all intake, adoption and appointment events listed in D6-A, including the intake events from `intake-request-lifecycle`.
- Repeated submissions, failed or rolled-back operations and actions refused as stale (for example a pending visit after approval for handover) create no notification. A confirmation among several times sends one combined notice to each party.
- Another User, another shelter, a Guest and Staff whose access was revoked get nothing, including through a saved link.
- No read or unread state, retention or email (still OP03).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `in-app-notifications`: the notification center requirement is extended, and new requirements cover the content of each notification, event coverage and the absence of surplus notices.

## Impact

`modules/identity` notification helper and page `/notifications`, a pure mapping from event type to status, actor and next step, copy in Vietnamese, tests. No migration: the information is derived from the stored event type, the recipient and the target. Event producers in adoption, appointment and intake keep their current dedupe keys. Depends on `intake-request-lifecycle` for the intake event types; the first two tasks can proceed without it.
