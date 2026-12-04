## Why

PAW-53 closes PA4 Part E. The two functional groups (F5 in `adoption-applications`, F7 in `visit-handover-appointments`) are built by separate changes and are only worth their 30 points if they work together on one database: ownership and shelter scope hold across both, a hold and its appointments stay consistent, and a handover is real only after Staff confirm it. The PM also needs a checked source commit, repeatable demo data, and honest results to record the demo and to let the authors of Parts B, C, and D align their documents with the code. The specification's PA4 section defines 15 acceptance cases for exactly this; nothing runs them together yet.

## What Changes

- Integrate PAW-51 and PAW-52 on one database and fix integration defects that appear between them (contract mismatches, ordering, seed data), without adding product behavior.
- Run the acceptance cases 01-15 of the specification on the integrated build, record actual results next to the expected ones, and keep the commit, steps, and evidence.
- Verify user ownership, shelter scope, hold and waitlist consistency, and physical-handover rules across both groups, including repeated and concurrent actions.
- Run a Pet Discovery regression: public visibility after a hold, a release, and an adoption, through the page, the API, and a direct URL.
- Hand the PM the checked commit, the OpenSpec artifacts, the generated tests, the seed accounts and data, and the demo steps; hand the B, C, and D authors the list of new containers, components, tables, and protocols.

Non-goals: new features, review or refinement of generated test cases (PA5), performance and load testing (NFR-06 and NFR-07 targets), a cloud deployment, or claiming F6 complete from simulated intake data.

## Capabilities

### New Capabilities

None. This change adds no product behavior, so it declares `skip_specs: true`.

### Modified Capabilities

None.

## Impact

- **Code**: only integration fixes and test or seed fixtures that the two feature changes need to run together; no new requirement.
- **Documentation and evidence**: results table, logs, and screenshots under `docs/PA submission/PA4-2026/evidence/integration/`; handoff note.
- **Dependencies on other work**: PAW-51 and PAW-52 must be merged or on a common integration branch; PAW-49 (container names) is used for the handoff vocabulary.
- **Requirement and permission impact**: none. Any rule conflict found during verification is raised as a specification update for team review instead of being coded around.
- **Jira**: PAW-53 (assignee Phat-Trinh, reviewer Duc Nguyen).
