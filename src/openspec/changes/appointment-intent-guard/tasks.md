## 1. Review and planning

- [ ] 1.1 Team review (Nguyên) of the proposal, delta spec, design and tasks before any code
- [ ] 1.2 Create `feature/PAW-102-appointment-intent-guard` from the latest `dev`; record the tested commit

## 2. Explicit intent

- [ ] 2.1 Reproduce first: a test of the stale counter on an adoption visit and on an intake handover; record the failing results
- [ ] 2.2 `proposeNewTime` takes intent and expected status, checks them after the lock and before any write, never switches action, and returns `appointment_changed`
- [ ] 2.3 `NewTimeForm` renders the two intents separately, posts intent and expected status, and warns that a Confirmed time is cancelled at once; the Server Action passes them and shows the current appointment on conflict
- [ ] 2.4 Tests: stale counter keeps A Confirmed with no new appointment, event or notice (adoption and intake); wrong intent for the state; valid counter and valid reschedule by either party; invalid time; AC18 stale visit; confirm racing counter over repeated rounds; other account and other shelter

## 3. Verification and handover

- [ ] 3.1 Run the full web tests, soak (`SOAK_ROUNDS=50`), access probe, lint, typecheck, format check and build; save logs under `docs/PA submission/PA5-2026/evidence/`
- [ ] 3.2 Open the PR to `dev` with the role, three manual steps, test results and shared files changed; attach the SHA for Nguyên
- [ ] 3.3 After review: sync the delta, archive the change and append the AI-LOG record
