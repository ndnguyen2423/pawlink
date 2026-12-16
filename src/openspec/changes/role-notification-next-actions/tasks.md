## 1. Review

- [ ] 1.1 Review by Nguyên of the proposal, delta spec, design and tasks before code
- [x] 1.2 Branch from the latest `dev`; list every notification type emitted by adoption, appointment and intake with its producer

## 2. Description of notifications (PAW-63)

- [x] 2.1 Pure mapping from type and recipient kind to status, actor and next step, with Vietnamese texts for User and shelter
- [x] 2.2 Exhaustiveness test: every emitted type string has a mapping; an unknown type still renders summary and link
- [x] 2.3 Show status, actor and next step in the center and keep the empty state; component test for each recipient kind
- [x] 2.4 Add mapping entries for the intake events together with `intake-request-lifecycle`

## 3. No surplus, no leaks

- [x] 3.1 Integration tests: repeated confirm, answer and decision leave one notice per recipient
- [x] 3.2 Integration tests: injected failure rolls back records and notices; stale appointment action creates no notice
- [x] 3.3 One choice among three times gives one combined notice per party
- [x] 3.4 Other User, other shelter, Guest and revoked Staff see nothing in the center or through a link; extend `probe:access`

## 4. Verification and handover

- [ ] 4.1 Manual run as User and Staff on the main flows, with screenshots that hide private data, for PAW-69 (menu) and PAW-83
- [ ] 4.2 Full web tests, lint, typecheck, format check, build; open the PR with role, three steps and results
- [ ] 4.3 After review: sync the delta, archive and append the AI-LOG record
