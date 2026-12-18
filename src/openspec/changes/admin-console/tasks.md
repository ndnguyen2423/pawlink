## 1. Review and setup

- [ ] 1.1 Team review of the proposal, delta spec, design and tasks (identity and shelter owners). No review is recorded yet; the owner asked for the console and it was built first. Tick when the review is on the PR.
- [x] 1.2 Jira PAW-114 created and assigned; branch `feature/PAW-114-admin-console` cut from `origin/dev`.

## 2. Role and data

- [x] 2.1 Add `Admin` to `Role`, `isAdmin`, the sign-in destination and the database check (`0012_admin_role.sql`).
- [x] 2.2 Add `admin@example.test` to the local seed (`scripts/db.mjs`).

## 3. Use cases and adapters

- [x] 3.1 `identity/application/admin-accounts.ts` and `pg-admin-accounts.ts`.
- [x] 3.2 `shelter/application/admin-shelters.ts` and `pg-admin-shelters.ts`.

## 4. Admin area

- [x] 4.1 `app/admin` layout, Users and Shelters pages, Server Actions and the header link.

## 5. Tests and checks

- [x] 5.1 Unit tests for the denied roles and every rule; PostgreSQL integration test.
- [x] 5.2 Browser run on a local production build: guest, User and Staff are refused; Admin creates a staff account, sees a duplicate refused, disables it (sign-in refused), cannot lock themselves, and creates a shelter.
- [x] 5.3 `pnpm lint`, `typecheck`, `format:check`, `build` and the full web tests pass.
- [ ] 5.4 Provision the first administrator on the deployed site and verify sign-in as that account. Not done by the code; the owner provides the credentials.
