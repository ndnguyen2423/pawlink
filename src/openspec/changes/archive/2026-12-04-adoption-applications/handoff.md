# Handoff note: PAW-51 adoption applications and access control

For the authors of Part B (technology), Part C (containers and components), Part D (deployment), and the PM. Everything below was checked on the working tree of branch `feature/PAW-51-adoption-applications` and is not yet reviewed or merged; confirm against the commit that PAW-53 hands over.

## For Part C (containers and components)

There is still one runtime container: the Next.js web application (`apps/web`) plus PostgreSQL. Modules are boundaries inside the app, not servers.

| Component | Responsibility | Where |
| --- | --- | --- |
| Pages and Server Actions | Thin entry points: parse input, resolve the actor, call one use case, map the result to a page, form state, or redirect | `apps/web/src/app/{register,sign-in,applications/new,me/requests,staff,notifications}`, `app/_auth/`, `app/_components/` |
| Composition root | The only place that wires several contexts together | `apps/web/src/app/_composition/adoption.ts`, `pet.ts` |
| `identity` | Registration, sign-in, sessions, staff scope, and the notification inbox | `modules/identity/{domain,application,infrastructure}` |
| `adoption` | Applications, review, hold and waitlist, outcomes, conclusion | `modules/adoption/{domain,application,infrastructure}` |
| `pet` | Availability changes for hold, release, adoption, Not Ready; public read path from PAW-45 | `modules/pet/application/{contracts,set-availability}.ts`, `modules/pet/infrastructure/pg-pet-availability.ts` |
| `shelter` | Current policy version read | `modules/shelter/application/contracts.ts`, `infrastructure/pg-shelter-policy.ts` |
| Shared transaction support | Opaque transaction handle and runner used across contexts | `apps/web/src/shared/db/transaction.ts` |

Backend path to follow for an adoption write: Server Action, `getActor()` (cookie to session to actor), use case in `modules/adoption/application`, row locks and writes through `ApplicationRepository` and the `pet` and notification contracts inside one transaction.

Cross-context contracts (all run in the caller's transaction): `pet/application/contracts.ts` (`PetAvailabilityContract`, `PetNotReadyHook`), `shelter/application/contracts.ts`, `identity/application/contracts.ts` (`Actor`, `NotificationPort`), and `adoption/application/contracts.ts` (`AdoptionOutcomeContract`, for the appointment context of PAW-52). `src/architecture/boundaries.test.ts` enforces that contexts import only these.

## For Part B (technology and integrations)

- No new runtime or development dependency in this change (the landing dependencies came with PAW-45).
- Authentication is built in: passwords with Node `crypto.scrypt` (salted), sessions as rows in PostgreSQL with a hashed token, an HttpOnly cookie named `pl_session`. No authentication provider or external service is called.
- Forms use Next.js Server Actions with `useActionState`; every action re-checks the actor on the server.
- New configuration key: `SEED_PASSWORD` (local seed accounts only). `DATABASE_URL` as before.
- New tables (migrations `0002` to `0004`): `users`, `sessions`, `staff_memberships`, `notifications`, `shelter_policy_versions`, `adoption_applications`, `adoption_events`, `adoption_information_requests`, `adoption_visit_outcomes`, `adoption_conclusions`. Two partial unique indexes enforce one active application per user and pet, and one holder per pet.
- Notifications are in-app only; there is no email, queue, or external provider.

## For Part D (deployment)

No new node, container, or protocol. The browser talks HTTP to the Next.js process and the process talks to PostgreSQL over TCP 5432, exactly as in PAW-45. The session cookie is `Secure` only when the request reaches the app over HTTPS (`x-forwarded-proto`); the local demo is HTTP, so the cookie is not marked Secure there.

## For the PM: repeatable demo data

```sh
pnpm db:up && pnpm db:migrate && pnpm db:seed
pnpm build && pnpm --filter web start --port 3100   # or pnpm dev for development
```

Accounts and password: see "Local accounts" in the README (`SEED_PASSWORD` in your `.env`). The seed resets all tables, so running it again returns to the start state of the acceptance data set: shelters S1 and S2, Staff A and B in S1, Staff C in S2, users U1 and U2, and pet P (Mochi) in S1.

Suggested chain for the video (each step works in the UI today):

1. Guest opens Mochi, selects Apply, is sent to sign-in, signs in as U1, returns to the form, and submits (also show a form with missing fields first).
2. Sign out, sign in as U2, and submit a second application for Mochi. Both applications exist and Mochi is still public.
3. Sign in as Staff A, open the pool, start review on both, ask U2 a question, then choose U1 for a visit. Mochi disappears from Discover and U2 becomes Waitlisted.
4. As U2, show that the question can no longer be answered because the application is now Waitlisted, and that U2 sees only their own status and notification.
5. As Staff B (or Staff C for the cross-shelter check), show the neutral not-found page for an application of another shelter.
6. Withdraw U1 as the holder, or reject U1: Mochi returns to Discover and U2 goes back to Under Review.
7. Set Mochi Not Ready from the Staff pet page while a holder exists to show D2-A.

Not available until PAW-52: scheduling a visit, recording a visit outcome, and confirming a handover through the UI. Their adoption-side effects and the post-visit conclusion are implemented and tested (the conclusion form appears on the Staff application page after a visit outcome of "Further review needed" exists).

`pnpm --filter web probe:access` re-runs 22 access-control checks over HTTP against a running server.

## Known gaps

See `coverage.md`: no appointment context yet, no component tests for the new forms, and several screens not yet checked in a browser for empty states, keyboard use, and 375px layout.
