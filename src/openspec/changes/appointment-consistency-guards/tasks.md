## 1. Review and setup

- [ ] 1.1 Team review (Nguyên) of the proposal, delta spec, design and tasks before any code; record who reviewed and when.
  - Not ticked: the user reported on 2026-12-18 that all proposals are approved, but no review of PR #53 is recorded on GitHub. Tick it when the review is on the PR (who and when).
- [x] 1.2 After PR #51 is merged, create `feature/PAW-108-PAW-109-appointment-guards` from the latest `dev`; record the tested commit. Jira PAW-108 and PAW-109 are assigned (one assignee each) before work starts.
  - Done on 2026-12-18: PR #51 merged first; branch `feature/PAW-108-PAW-109-appointment-guards` was cut from `origin/dev` `9993052` and carries the proposal commit; PAW-108 and PAW-109 are assigned to Phat-Trinh.

## 2. Reproduce first

- [x] 2.1 PAW-108: failing integration tests that insert a Pending Confirmation appointment on an ended adoption application (Withdrawn, Rejected, Closed) and on an ended intake request (Withdrawn, Declined), then decline and cancel it; record that today each writes one event and one notification.
- [x] 2.2 PAW-109: failing integration tests with A Confirmed and B Pending Confirmation for the same request and type, adoption visit and intake handover; counter B; record that today C is created with two events and one notification.

## 3. Fix

- [x] 3.1 Add the pure "request ended" check to the domain and call it from `declineAppointment` and `cancelAppointment` under the lock before writing (design D1, D3).
- [x] 3.2 Add the `hasConfirmed` check for the `counter` intent in `proposeNewTime` (design D2); keep reschedule of the Confirmed appointment allowed.
- [x] 3.3 Make `listAppointments` hide the refused actions (design D4) and add a test that the offered actions equal the accepted ones.

## 4. Regression and verification

- [x] 4.1 Tests: each ended status for decline and cancel; decline and cancel on an active request with an ineligible visit still work (AC18); counter refused while another time is Confirmed and reschedule of A allowed; concurrent action and ending of the request; normal withdrawal still cancels its appointments; no event and no notification on any refusal.
- [x] 4.2 Run the full web tests, soak (`SOAK_ROUNDS=50`), the access probe, lint, typecheck, format check and build; save logs under `docs/PA submission/PA5-2026/evidence/appointment-consistency-guards/` and report only what was observed.
  - Soak first failed on a 5 second default timeout (`02a`); `dev` without this change fails the same test the same way, so the soak timeout is set in `vitest.config.ts` and the run was repeated (`02`).
- [ ] 4.3 Sync the delta into `appointment-scheduling` after #51, run `openspec validate --all --strict --no-interactive`.
  - Left for the archive step, after review.
- [ ] 4.4 Open the PR to `dev` with the role, three manual steps (Staff propose a time; the request is withdrawn or closed by data repair; the owner tries to decline and sees a refusal with no new notice), results and shared files. A different member reviews it.

## 5. Archive

- [ ] 5.1 After review: archive the change and append the AI-LOG record.
