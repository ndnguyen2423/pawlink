## Context

`users.role` is `User` or `Staff`; Staff scope comes from `staff_memberships`. The actor is resolved on the server from the session on every request (`resolveActor`), and each use case checks the role itself. Existing pages already reject any role that is not theirs, so a new role is denied there without code changes.

## Decisions

- **D1 Role.** Add `Admin` to `Role` and to the database check. Widen only (`0012_admin_role.sql`); the previous release writes only User and Staff and does not break on it. An Admin has no shelters and no workspace.
- **D2 Provisioning.** There is no screen, registration field or action that creates or promotes an Admin. The first one is provisioned by a script on the host. The local seed adds `admin@example.test`.
- **D3 Enforcement.** Every use case in `identity/application/admin-accounts.ts` and `shelter/application/admin-shelters.ts` starts with `isAdmin(actor)` and returns `denied` otherwise. The admin layout repeats the check for rendering (redirect a guest, 404 anyone else); the layout is a convenience, the use cases are the control.
- **D4 Safety rules.** An administrator cannot change their own status and the store only updates `User` and `Staff` rows, so an Admin can never be locked out or disabled through the console. Disabling deletes the account's sessions in the same transaction.
- **D5 Contexts.** Accounts and memberships stay in `identity`; shelters in `shelter`. The pages call both through their application layers and join by shelter id in the page, so neither context reads the other's tables. Creating a staff account validates the shelter through the foreign key and reports `no_shelter`.
- **D6 UI.** A separate `app/admin` layout (own CSS, no public chrome). Actions are plain Server Actions that redirect with a short outcome code; the page maps the code to a Vietnamese message, so there is no client JavaScript and no raw error text.
- **D7 Out of scope.** Password or email changes for others, deletion, profile and policy editing, audit log. Rename touches `profile_revision`, so a Staff member's stale edit form is rejected by the existing check.

## Risks

- The Admin account is powerful. Its password is a host secret, never in the repository. Rotating it is a database update.
- No audit log: the console changes accounts without recording who did it. A follow-up should add one.
- A shelter created here has no policy; adoption and intake for it stay unavailable until its Staff publish one.

## Verification

Unit tests with fake stores for every denied role and every rule; a PostgreSQL integration test for disable plus session removal, staff creation (taken email, missing shelter, no partial rows), memberships and the protection of Admin rows; a browser run against a local production build covering guest, User, Staff and Admin.
