## 1. Review and planning

- [x] 1.1 Team review (Nguyên) of proposal, three delta specs, design and tasks before any code; record the review evidence
- [x] 1.2 Create the branch from the latest `dev`; confirm PAW-59, PAW-60 and PAW-61 each have one assignee and a real start date

## 2. Data model and domain (PAW-59, PAW-60)

- [x] 2.1 Migration `0007_intake_requests.sql`: type-specific columns with CHECK constraints, `intake_events`, `intake_information_requests`, `shelters.accepts_intake`, default `simulated = false`
- [x] 2.2 Domain: approved transition table, field validation per type (lengths, species, found time not in the future), reason rules for Declined and Closed
- [x] 2.3 Unit tests for every allowed and every refused transition and for validation

## 3. Submit and track (PAW-59)

- [x] 3.1 Use cases: submit, list own, view own and shelter views including history and questions
- [x] 3.2 Server Actions and the form page for Owner Surrender and Found Animal with shelter selection, kept values and field errors
- [x] 3.3 Integration tests: one request per type, invalid input creates nothing, guest, foreign owner, foreign shelter, identical not-found, simulated label only on seeded data
- [x] 3.4 Staff notification on submit, with a test that no other shelter or User is notified

## 4. Review, supplement, withdraw (PAW-60)

- [x] 4.1 Use cases: start review, ask for information, accept, decline, close with reasons; answer; withdraw
- [x] 4.2 Staff pages and User pages for the actions, hiding actions the server would refuse
- [x] 4.3 Integration tests: every branch, stale screen, concurrent withdrawal versus decision (repeated rounds), wrong shelter, repeated answer, no pet record on accept, decline or withdraw
- [x] 4.4 Notifications for each event with dedupe keys; tests for duplicates and rollback on failure

## 5. Receipt (PAW-61)

- [x] 5.1 Make receipt work with or without a Confirmed appointment; keep one pet record through the unique link
- [x] 5.2 Tests: accepted and scheduled requests create no pet; receipt with an appointment and a direct receipt each create exactly one Draft, Not Ready pet; repeated and concurrent confirmation; wrong shelter writes nothing; the pet is not public
- [x] 5.3 Hand the new pet record id to PAW-67 (H3) for the demo data

## 6. Verification and handover

- [x] 6.1 Extend `probe:access` with the new pages; run the full web tests, soak, lint, typecheck, format check, build and record the real output
- [x] 6.2 Open the PR to `dev` for Nguyên with the role, three manual steps, test results and the shared files changed; send P1 sample request ids to P2
- [x] 6.3 After review: sync the delta specs, archive the change and append the AI-LOG record
