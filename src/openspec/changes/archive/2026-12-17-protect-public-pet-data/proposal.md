## Why

The reviewer of [PR 41](https://github.com/ndnguyen2423/pawlink/pull/41#pullrequestreview-6379789146) found two breaches of the existing privacy boundary. UC23 copies private free text into a publishable pet and UC05 can attach private photo metadata to an older public detail.

## What Changes

- PAW-91 keeps the original text on the private intake. Require a staff-authored public name before publication and repair existing copies.
- PAW-100 reads detail and ordered photo metadata from one eligible database snapshot.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `shelter-pet-management` covers separation of private and public copy.
- `pet-detail` covers consistency of public photo metadata.

## Impact

Intake handoff, pet storage, staff editor and public reader. This restores approved UC05/18/19/23 privacy and the single-pet invariant. No new permission, adoption rule, AI provider or handover transition.
