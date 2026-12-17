## Why
PAW-75 (M4), UC24. A signed-in User needs to correct their display name without rewriting a submitted application.

## What Changes
Provide an authenticated page at /me/profile and allow only display-name edits. Show the account email for identification. Credentials, role and scope remain protected.

## Capabilities
### New Capabilities
- `personal-profile`: Read and update the current User's own display name.
### Modified Capabilities
None.

## Impact
Identity owns the read and update. No schema, authorization, adoption or intake changes. BR01, BR13, NFR-01, NFR-12 and OP01 apply. Owner Phạm Thái Minh. No team approval recorded.
