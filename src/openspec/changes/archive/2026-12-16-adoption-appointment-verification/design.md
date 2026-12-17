# Design: verification run

## Context

All behaviour is specified and implemented; this change adds independent proof. The existing suites (531 tests at `a9e8b5f`) cover most scenarios per module. The gap is a single run that crosses the adoption, appointment and pet contexts on one database with the exact data of the demo.

## Goals / Non-Goals

**Goals:** one repeatable cross-context run, tests for scenarios without a direct test, evidence with real output.

**Non-Goals:** new features, rule changes, UI redesign, replacing the independent test set of PAW-79 (N3), which is written by another member.

## Decisions

1. **Extend `src/integration/` rather than per-module tests.** Cross-context scenarios (policy change then submit, hold then appointment choice then handover) live in `apps/web/src/integration/`, using the real composition roots so contract mismatches show up.
2. **Policy change test uses the real policy tables.** Publish a second policy version through the same adapter the app uses, then submit with the old version id. Check the refusal, the stored snapshot of an older application, and a fresh submission.
3. **Defects follow the review rule.** A bug inside an approved rule is fixed with a regression test in the same PR. A conflict with an approved rule is written up and raised; no silent rule change.
4. **Evidence is recorded, not summarised.** Each run stores date, commit, command, counts and failures, including failed attempts, in the PA5 evidence folder.

## Risks / Trade-offs

- [Overlap with PAW-79] → this change checks behaviour as implemented; PAW-79 writes black-box cases from the specification. Results are reported separately.
- [Policy publishing UI belongs to PAW-66] → the test publishes through the adapter; a manual run with the real screen is added after PAW-66 merges.

## Migration Plan

None. No data or schema change.
