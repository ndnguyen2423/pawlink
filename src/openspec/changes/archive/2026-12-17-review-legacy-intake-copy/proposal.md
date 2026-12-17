## Why

[PAW-91](https://hanggio2105.atlassian.net/browse/PAW-91) requires a read-only inspection of old drafts and listings. The unmerged 0010 migration would rewrite names, notes, labels and statuses. The previous regression covered only Owner Surrender.

## What Changes

Remove data rewrites from 0010. Identify potentially inherited fields without editing the rows, keep them out of public reads and require individual staff editing. Test both intake types end to end.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `shelter-pet-management` clarifies how to handle existing copies without a bulk repair.

## Impact

Pet database adapters, staff editing, existing intake links, photo labels and tests. The additional schema objects below require team review on PR 41 before deployment. No changes to intake permissions, status transitions or handover.
