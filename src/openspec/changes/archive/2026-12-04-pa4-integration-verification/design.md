## Context

The two feature changes each carry their own tests. This change verifies the combination. The authoritative checklist is the "Bộ tình huống nghiệm thu" table in `docs/requirements/current/PawLink-Project-Specification.md` (15 cases, seed data: shelters S1 and S2, two Staff in S1, one Staff in S2, users U1 and U2, pet P in S1 Published and Available, intake I in S1). Results must be real: nothing is reported as passed unless it ran.

## Goals / Non-Goals

**Goals:** one reproducible run of all 15 cases on one database from a recorded commit; clear separation of automated and manual evidence; a handoff pack other members can use without asking.

**Non-Goals:** new behavior, test refinement, load tests, deployment work.

## Decisions

### D1. Environment
A clean checkout of the integration commit, `pnpm install`, `pnpm db:up`, `pnpm db:migrate`, `pnpm db:seed`, then `pnpm build` and `pnpm start` (and the Vitest suites against a throwaway schema). One PostgreSQL database holds both groups' tables. Each independent case resets its starting state by re-running the seed or a fixture reset script.

### D2. Case matrix
| Case | Covers | Primary check | Evidence |
| --- | --- | --- | --- |
| 01 | UC02/UC08 guest apply, pet loses eligibility during sign-in | automated + manual UI | test log, screenshot |
| 02 | two Users apply, duplicate blocked | automated | test log |
| 03 | cross-user and cross-shelter reads and writes, notification link | automated probes | test log |
| 04 | missing policy acknowledgement, information request and answer | automated + manual | test log |
| 05 | two Staff approve at once | automated concurrency, repeated | test log (iteration count) |
| 06 | withdraw waiting and withdraw holder with a Confirmed appointment | automated | test log |
| 07 | pet On Hold set Not Ready, restored | automated + manual | test log |
| 08 | proposal rights, one Confirmed per request and type | automated | test log |
| 09 | counter, reschedule, replacement declined | automated | test log |
| 10 | cancel and no-show keep the request | automated | test log |
| 11 | visit outcomes, conclusion, wrong scope, concurrent Staff | automated | test log |
| 12 | handover before visit blocked, valid handover, repeat | automated + manual | test log, screenshot |
| 13 | intake receipt and withdrawal, one pet | automated | test log |
| 14 | injected failure leaves no partial state | automated | test log |
| 15 | notifications for each party, link after revoked access | automated + manual | test log, screenshot |

### D3. Recording protocol
For each case: commit, date and time with time zone, steps, expected result (from the specification), actual result, pass or fail, and where the evidence is. A failed case stays recorded as failed with the defect link until fixed and re-run; the earlier run is not overwritten.

### D4. Integration chain
Beyond the individual cases, one chain is run end to end through the UI as the demo path: U1 and U2 apply, Staff reviews and approves U1, U1 and Staff agree a visit, Staff records Suitable, a handover is proposed, confirmed, and physically confirmed, P becomes Adopted and U2's application is Closed. Branches shown in the demo: a competing approval, a withdrawal that releases the pet, and an intake receipt.

### D5. Regression
The full existing suite runs unchanged. Added checks: P disappears from Discover, the API, and its direct URL while On Hold and after Adopted, and returns after a release; the Apply entry reaches the real form. Public pages never reveal private data.

### D6. Concurrency soak
The parallel approval, parallel confirm, parallel conclusion, and parallel receipt tests run repeatedly (for example 50 iterations each) on the integrated build; the iteration count and result are recorded.

### D7. Handoff pack
A document and folder with: the checked commit, run commands, seed accounts (local only, from `SEED_PASSWORD`), the demo script and its data start points, the results table with evidence, known gaps, and a delta list for B (technology and integrations), C (containers and components, with code paths), and D (nodes, software, protocols). Intake data is described as simulated.

## Risks / Trade-offs

- [Integration defects appear late] → Run an early smoke of the chain as soon as PAW-51 and PAW-52 compile together; fix contract mismatches in the owning change.
- [A rule conflict is discovered] → Stop and raise a specification update for team review; do not change behavior silently.
- [Results look better than they are] → Failed and skipped cases stay in the table; the report states what did not run.
- [Concurrency tests are probabilistic] → Repeat many times and record the count; a pass is not proof of absence.

## Migration Plan

No schema or deployment change. Evidence is added under `docs/PA submission/PA4-2026/evidence/integration/`.

## Open Questions

- Which integration branch name and commit the PM records for the video; decided when both feature changes are merged.
