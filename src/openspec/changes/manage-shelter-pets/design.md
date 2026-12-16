## Context

UC18 and UC19 share the same pet row. D3-A creates it once. PA4 already provides staff memberships, adoption locking, a public SQL predicate, a transaction runner and a photo table.

## Goals / Non-Goals

Support editing the same record from intake through publication, preserving unknown optional facts. Keep adoption decisions, intake approval, AI ranking and cross-shelter transfers outside this change.

## Decisions

- Use one feature branch and two task-specific implementation commits. Separate forms and application operations prevent accidental publication or release. A single combined save would risk overwriting an intervening hold.
- Lock the pet for writes, compare the PostgreSQL row version (xmin as an opaque short-lived form token) and check current staff scope before reporting conflicts. Every photo edit also updates the pet. No migration of existing pet identifiers.
- Require name and species per the PA4 schema. Optional traits and photos may be absent. Keep the existing gate even for Published pets that are unavailable. Use the adoption transaction hook on an explicit On Hold to Not Ready action and store the staff reason privately.
- Decode bounded JPEG, PNG or WebP uploads with the installed sharp package, strip metadata and store WebP bytes alongside the existing URL in PostgreSQL. Serve uploaded images on demand with no caching and a fresh visibility or shelter check. Preserve seed illustrations.

### Matching handoff

Minh's PAW-72/73 design at 00c4605 calls for the complete eligible set. Expose MatchingCandidateReader.eligibleCandidates() from the pet application contract. Reuse the same SQL predicate without a catalogue page limit, selecting only ID, name, species, age group, size and traits. Keep ranking, explanations and provider calls in matching.

## Risks / Trade-offs

Small uploads trade image resolution for predictable request size. A conflicting save requires a reload. The public predicate must also be used by Minh's future matching adapter. Browser caches must not outlive a hide action.

## Migration Plan

Apply the additive migration before deploying. Re-seeding is only for disposable data. Retain the new columns and history on application rollback. Validate with synthetic PostgreSQL data before integration.
