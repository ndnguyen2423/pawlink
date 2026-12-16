# Live pet matching for signed-in users

**Review requested from Nguyên · Assignee Phạm Thái Minh · Draft, 16 December 2026 (UTC+7)**

[PAW-72 / M1](https://hanggio2105.atlassian.net/browse/PAW-72) and [PAW-73 / M2](https://hanggio2105.atlassian.net/browse/PAW-73) cover one read-only UC13 journey. Each ticket has separate acceptance scenarios and evidence. No feature implementation or live provider result is claimed.

## Why

The PA4 home page shows a labelled example. A person who needs a small cat and prefers a yellow coat cannot yet use that example to find a real animal. PawLink should distinguish a requirement from a preference, check the current catalogue and explain which facts support each suggestion. The seed has no structured coat colour. A missing colour must never rule out a small cat when colour is optional.

## What Changes

- **M1** authenticates the User on the server, checks the input for private data and asks a live model to extract requirements and preferences. The server validates the response before using it. Guests retain the example and sign-in link.
- **M2** filters eligible records against every requirement, ranks by verified preferences and asks the model for explanations constrained to recorded facts. Users can see unknowns, open a public pet page, revise their input or use Discover.
- A controlled fixture can exercise M2 independently of M1. It stays in tests and is clearly identified in evidence. It cannot silently replace a live request.
- [PAW-74](https://hanggio2105.atlassian.net/browse/PAW-74) owns the five failure simulations and their demo handoff. This change defines the safe outcomes required from day one. It does not close M3.

## Capabilities

### New Capabilities

- `matching-criteria` (M1) — [authorization, data minimization and validated extraction](specs/matching-criteria/spec.md).
- `pet-matching` (M2) — [eligibility, ranking, grounded explanation and navigation](specs/pet-matching/spec.md).

### Modified Capabilities

None. Reuse the session policy in `account-access`, the public gate in `pet-discovery` and the independent access check in `pet-detail`.

## Impact

The existing Next.js application gains a matching entry point and application use case. The `matching` context owns the criteria, ranking and provider adapter. The `pet` context supplies a read-only contract for current public facts. The `identity` context supplies the server-resolved actor. No new app, schema, ORM, booking, hold, adoption decision, profile edit or stored prompt history. No change to roles, status transitions, handover, privacy requirements or AI authority.

**Basis** — Approved business flow §8, BR-10 and BR-15. Current project specification UC13, D5-A, BR01/02/09, AC01/16, NFR-08/13/14 and OP06. PA4 evidence is limited to the preview and existing data.

## Decisions requested before implementation

1. Approve the [design](design.md) for two server-side model operations within one 20-second budget. Confirm the provider and model that the team can use, quota and acceptable data handling. Supply credentials only through local/server secrets. No provider is assumed.
2. Approve the proposed ranking rule, tie-break and top-three limit. Confirm how unsupported attributes such as colour are shown.
3. Confirm the M1/M2 split and the [verification and handoff checklist](tasks.md). If provider access is blocked, Minh reports it to Nguyên and can proceed with the approved fixture-based M2 tests. M1 stays unverified until a real request succeeds.
