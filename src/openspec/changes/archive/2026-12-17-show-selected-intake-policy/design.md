## Context

The public profile has intake and contact anchors. Submission already validates the shelter and reads its current policy inside the transaction.

## Goals / Non-Goals

Keep selection and guidance together for both intake types. Preserve the server as the source of truth. No adoption acknowledgement or additional data entry.

## Decisions

Return a publication flag alongside each accepting shelter in the existing read. Derive the profile link locally from a controlled selection. Open the profile separately so the form stays intact. Keep the policy text and current version on the existing profile and never trust the client to choose a version.

## Risks / Trade-offs

A first publication after page load can make contact guidance stale. Always keep the intake link available. The profile shows current information and submission reads the latest version independently.
