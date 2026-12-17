## 1. Review and planning

- [ ] 1.1 Team review (Nguyên) of the proposal, delta spec, design and tasks before any code
- [ ] 1.2 Create `feature/PAW-103-intake-receipt-atomicity` from the latest `dev`; record the tested commit

## 2. Atomic receipt

- [ ] 2.1 Reproduce first: a test with a Confirmed Intake Handover of another shelter linked to an S1 request; record the failing result
- [ ] 2.2 Appointment contract: read-only scope check of linked appointments; `completeIntakeHandover` checks every open row and fails instead of skipping
- [ ] 2.3 `confirmReceived`: refuse before writing when a linked appointment is out of scope; throw inside the transaction on any later refusal and map it outside; keep direct receipt
- [ ] 2.4 Tests: refusal leaves the request Accepted for Handover with no receiver, time, event, pet or notice; pet-creation failure and notification failure roll back; direct receipt works; repeated and concurrent confirmation give one pet over repeated rounds; wrong shelter writes nothing; retry after correcting the data succeeds once

## 3. Existing data

- [ ] 3.1 Write the read-only consistency query and run it on the local database; record the result and do not repair anything

## 4. Verification and handover

- [ ] 4.1 Run the full web tests, soak (`SOAK_ROUNDS=50`), access probe, lint, typecheck, format check and build; save logs under `docs/PA submission/PA5-2026/evidence/`
- [ ] 4.2 Open the PR to `dev` with the role, three manual steps, test results and shared files changed
- [ ] 4.3 After review: sync the delta, archive the change and append the AI-LOG record
