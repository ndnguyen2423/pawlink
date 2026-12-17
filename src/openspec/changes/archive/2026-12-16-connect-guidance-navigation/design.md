## Context

The dev base 0027a2b has intake, notifications and authenticated pages. Shelter profiles are pending integration. Minh proposes /matching but has no page on the fetched branch.

## Goals / Non-Goals

Keep authored advice public and role actions appropriate. Preserve illustration labels, privacy rules and ownership of other features.

## Decisions

Use native links, query parameters and details for keyboard access and browser history. Reuse the existing FAQ and shell. Obtain shelter names from a read-only shelter port. Link to the live UC06 anchors when present. Until then show PA4 published adoption guidance without sample external URLs. Resolve optional page presence at build time. Destination handlers remain the authority for authorization.

## Risks / Trade-offs

Rebuild when pages land and check actual routes before recording integration. A missing topic offers a return to the index. Missing data never invents contacts.
