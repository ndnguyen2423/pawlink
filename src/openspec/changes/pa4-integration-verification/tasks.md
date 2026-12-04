## 1. Preparation

- [ ] 1.1 Confirm PAW-51 and PAW-52 are merged or agree a common integration branch; record the branch and commit
- [ ] 1.2 Confirm Jira PAW-53 is assigned to Phat-Trinh and the reviewer is Duc Nguyen
- [ ] 1.3 Prepare a clean environment: install, `pnpm db:up`, migrate, seed; record the commands and their real output

## 2. Integration

- [ ] 2.1 Smoke the chain U1 applies, Staff approves, visit, outcome, handover on the combined build; list defects
- [ ] 2.2 Fix contract mismatches in the owning change or on the integration branch; each fix has a test or a recorded reason
- [ ] 2.3 Check one database holds both groups' tables, migrations apply in order, and the seed reaches the specification's start state (S1, S2, three Staff, U1, U2, P, I)

## 3. Acceptance cases

- [ ] 3.1 Run cases 01-04 and record expected versus actual, commit, steps, and evidence
- [ ] 3.2 Run cases 05-07 (hold, withdrawal, Not Ready) including the concurrency case repeated many times
- [ ] 3.3 Run cases 08-10 (appointments)
- [ ] 3.4 Run cases 11-13 (outcomes, handover, intake)
- [ ] 3.5 Run cases 14-15 (failure injection, notifications and revoked access)
- [ ] 3.6 Record failures as failed, link the defect, and re-run after the fix without overwriting the first result

## 4. Cross-checks

- [ ] 4.1 Ownership and shelter scope across both groups: guest, other user, other shelter, guessed ids, client-supplied scope
- [ ] 4.2 Hold, waitlist, and appointment consistency when a holder is withdrawn, rejected, or the pet becomes Not Ready
- [ ] 4.3 Physical handover rules: no completion from schedule alone, repeats safe, premature blocked
- [ ] 4.4 Pet Discovery regression through page, API, and direct URL across hold, release, and adoption

## 5. Handoff

- [ ] 5.1 Write the results table with evidence under `docs/PA submission/PA4-2026/evidence/integration/` and list known gaps
- [ ] 5.2 Write the demo script (main chain, error branches, intake start point labelled simulated) and the seed accounts note
- [ ] 5.3 Send the C author the new code paths, the B author the technology and integration changes, and the D author nodes, software, and protocols; record that they were sent
- [ ] 5.4 Give the PM the checked commit, OpenSpec artifacts, generated tests, and demo data; confirm the demo steps are repeatable from a reset
- [ ] 5.5 Review by Duc Nguyen; append the AI usage record to `docs/AI-LOG.md` with real data (`Unknown` where not available)
