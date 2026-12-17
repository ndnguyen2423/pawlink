## Context

PA4 requires a pet name in storage. The pre-fix adapter copied both name and description on receipt. The previous uploader also used the name for alt text. The reviewer requested a fix including old drafts and concurrent withdrawals.

## Goals / Non-Goals

Keep a single linked pet, preserve the original private request and staff edits, require deliberate public content, and keep the photo endpoint independently protected. Do not attempt to infer sensitive content in arbitrary staff-authored prose.

## Decisions

- Transfer only the shelter ID, intake ID and enumerated species. Permit an empty name only for an unpublished intake-linked pet. Reuse existing validation on edit and publication. Keep the optional public description empty until written by staff.
- Migration 0010 leaves 0009 to the shelter work. Remove inherited fields that match the private source and replace inherited photo labels. Hide affected published listings for review, preserving availability, IDs and requests. A changed row invalidates stale forms through xmin.
- Read ordered photo metadata in the gated detail SELECT and derive the cover from that same array. A request already underway may return the earlier public snapshot. It must never include later private metadata.

## Risks / Trade-offs

Staff may have independently chosen the same name as the source. Treat identical inherited values conservatively. Keep different edited values. Deploy the migration with the new writer and avoid further receipt through old application instances.
