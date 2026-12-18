## Context

The PA4 shelter table already owns names and time zones. Adoption stores the version ID and text. Existing policy rows represent adoption. Both tasks share the public page and staff scope, so they use one branch from dev 0027a2b and one review. Reserve migration 0008 for PR #41.

## Goals / Non-Goals

Provide public contact and guidance, staff editing and immutable per-topic versions. Do not change application eligibility, add a new intake acknowledgement requirement, expose private actor data or alter handover.

## Decisions

- Add nullable public fields for legacy records. New edits require name, address and at least one valid public contact. Compare the submitted profile revision in the update and record staff and time. The server resolves membership from the session.
- Use the existing policy table with a topic default of adoption. Uniqueness covers shelter, topic and version. Lock a shelter row before comparing the expected policy UUID and inserting. Application submission holds a shared shelter lock while reading the current policy, so a publisher cannot slip between that read and commit.
- Keep UC08's existing rejection and snapshot flow. Attach the optional immutable intake version to new requests. Preserve older requests without inventing a policy for them. Never send previous policies or staff audit fields through UC06.
- Provide direct public and staff URLs. Reuse shared UI and transaction adapters. Published content is rendered as plain text.

## Risks / Trade-offs

A short shelter lock serializes publications even across topics. Separate profile and policy tokens prevent unrelated changes from invalidating each other. Old forms must reload after a conflict.

## Migration Plan

Apply 0009 before deploying. The seed uses fictional contact details. No reseed is necessary for existing installations. Preserve the data if reverting UI code and keep the topic-aware adoption reader while intake versions exist.
