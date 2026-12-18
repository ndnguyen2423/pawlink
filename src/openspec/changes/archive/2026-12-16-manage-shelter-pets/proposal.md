## Why

PAW-67 (UC18) and PAW-68 (UC19) let shelter staff turn the record created on physical receipt into a listing without retyping the animal or exposing an unfinished draft. Both actions need the same shelter check, version and staff workspace.

## What Changes

- Replace the temporary staff list with a record editor, photo controls, explicit availability actions and separate publication controls.
- Preserve D2-A and D3-A and verify the existing public visibility rule across fresh reads. No changes to eligibility, hold ownership, handover policy or AI decisions.

## Capabilities

### New Capabilities

- `shelter-pet-management`: authorised internal records and independently managed listings.

### Modified Capabilities

None. Public discovery and detail retain their current contract.

## Impact

The pet context owns writes, scoped reads and image storage. Staff intake links to its existing pet ID. The adoption hook still handles hold closure. Existing public readers serve discovery, API and detail. No new external provider, AI integration or change to private requests.
