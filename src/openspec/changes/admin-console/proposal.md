## Why

The approved business baseline has two roles, User and Shelter Staff. Staff accounts are provisioned outside the product, so nobody can see who has an account, lock an account, give a new staff member access to a shelter, or add a shelter without editing the database. The project owner asked for an administrator console with its own layout to manage all users and shelters, and for a first administrator account. A third role and its permissions are not in `Luồng Đồ Án.md`, so this is a decision for the team to review, not a code detail.

## What Changes

- A third role, `Admin`, a platform administrator. It is never created through registration or any screen; it is provisioned in the database.
- An administrator area at `/admin` with its own layout (no public header or footer): **Users** and **Shelters** pages.
- Users: list and search every account with role, status and shelters; disable or re-enable a User or Staff account (disabling ends its sessions at once); create a Staff account bound to a shelter; add or revoke a Staff member's shelter membership.
- Shelters: list every shelter with its public contact details and staff; create a shelter by name; rename a shelter.
- The `users.role` check is widened to allow `Admin` (migration `0012`). It is never narrowed, so the previous release keeps working on the same database.
- **Not part of this change:** editing a shelter's public profile or policies (still done by its Staff), changing another account's password or email, deleting accounts or shelters, promoting any account to Admin, an audit log, and administrator access to adoption, intake, appointment or pet data.

## Capabilities

### New Capabilities
- `admin-console`: who may administer accounts and shelters, what each action may and may not do, and how it is enforced.

### Modified Capabilities
<!-- None in the main specs. The identity role set grows from two to three; the team must confirm this against the business baseline. -->

## Impact

- **Code:** `identity` (role, admin account use cases, Postgres adapter), `shelter` (admin shelter use cases, adapter), `app/admin` (layout, pages, Server Actions), the sign-in destination for an Admin, one header link, and a local admin in the seed.
- **Database:** migration `0012_admin_role.sql` (widens a check constraint only).
- **Bounded contexts:** `identity` owns accounts and memberships; `shelter` owns shelter rows. The pages combine the two through the application layer, with no cross-context imports of internals.
- **Security and privacy:** an administrator sees every account's email and display name. All checks run on the server in the use cases and in the admin layout; a signed-in person who is not an administrator gets a plain 404 for `/admin`. Existing User and Staff pages already reject any role that is not theirs.
- **Risk:** the Admin role is the most powerful account in the system. Its credentials must be kept out of the repository; the team must decide who holds it.
- **Owner of the identity context:** needs review by the identity and shelter owners and by the reviewer of PAW-110.
