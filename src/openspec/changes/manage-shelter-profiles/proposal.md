## Why

A guest following a pet's shelter link needs the right public contacts and current policies. PAW-65 and PAW-66 complete UC06 and UC26 while preserving the UC08 snapshot rule and shelter boundaries.

## What Changes

- Replace the placeholder with a public shelter page and give scoped staff a profile editor.
- Publish adoption and intake versions independently. Keep the adopted policy version on each existing request and protect against stale saves and concurrent publication.
- Keep current access rules, adoption acknowledgement, intake eligibility and handover behaviour unchanged.

## Capabilities

### New Capabilities

- `shelter-management`: UC06 public details and UC26 staff maintenance, including policy publication.

### Modified Capabilities

None. The existing adoption submission contract still checks the acknowledged version.

## Impact

Shelter owns validation, public reads and writes. Pet detail links to UC06. Adoption retains its snapshot contract. Intake records the applicable version when present. No new providers, staff roles or policy approval lifecycle.
