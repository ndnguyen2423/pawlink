# PA4 demo script

All data is local seed data. Start: `pnpm db:up`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm dev`. To repeat the demo from a reset, run `pnpm db:down`, remove the local volume yourself, then repeat the same commands (or re-run the seed, which restores the start state).

## Seed accounts
Emails are `u1@example.test`, `u2@example.test`, `staff-a@example.test`, `staff-b@example.test` (shelter S1), `staff-c@example.test` (shelter S2). The password is `SEED_PASSWORD` from your local `.env`. Pet P is "Mochi" (S1). Two simulated intake requests exist for U1 in S1.

## Main chain
1. Guest opens Discover, finds Mochi. Sign in as U1 and apply (acknowledge the policy).
2. Staff A: open the application, start review, approve for visit. Mochi disappears from Discover.
3. Staff A proposes a visit. U1 confirms it. The request stays "Approved for Visit".
4. Staff A records the visit outcome "Suitable". Staff A proposes the adoption handover, U1 confirms.
5. Staff A confirms the real handover. The request becomes Completed and the pet Adopted.

## Error branches
- U2 applies to Mochi while it is On Hold: refused (neutral not-found).
- U2 opens U1's request URL: 404. Staff C (S2) opens an S1 application: 404.
- Two Staff approve at once (two windows): one succeeds, the other sees the saved state.
- U1 withdraws while a visit is Confirmed: the visit is cancelled, the next applicant returns to Under Review, Mochi is Available again.
- Staff marks Mochi Not Ready while On Hold: active applications are closed with a reason.
- A passed appointment time changes nothing until Staff records an outcome.

## Intake (simulated)
Sign in as U1, open "My intake requests" (labelled simulated). As Staff A, open the intake request and confirm receipt: a pet record is created (Not Ready, Draft) and is not in Discover.
