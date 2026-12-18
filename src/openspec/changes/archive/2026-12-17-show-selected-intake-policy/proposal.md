## Why

[PAW-96](https://hanggio2105.atlassian.net/browse/PAW-96) addresses [PR 42 feedback](https://github.com/ndnguyen2423/pawlink/pull/42#pullrequestreview-6379791297). UC12 step 1 requires access to the destination's intake policy. The form currently omits it even though submission records the destination's current version.

## What Changes

Show a policy link for the selected shelter and contact guidance for a missing policy. Preserve the selection through validation and changes of intake type.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `intake-submission` covers policy access during shelter selection.

## Impact

Intake form, select control and shelter options read model. No schema, permissions, adoption or submission rule changes.
