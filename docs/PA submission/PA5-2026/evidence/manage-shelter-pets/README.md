# PAW-67 and PAW-68 · Staff pet records and publication

This evidence covers [PAW-67](https://hanggio2105.atlassian.net/browse/PAW-67) and [PAW-68](https://hanggio2105.atlassian.net/browse/PAW-68). Đàng Trung Hiện is the Jira assignee. Codex performed the implementation, automated checks and evidence drafting under Hiện's direction. Independent student verification, editing and review by Nguyên are pending confirmation. These credits apply to every section below.

## Review scope

The feature branches from dev at `0027a2b`. One review covers the shared editor and database row. Commit `26c28d8` introduces the OpenSpec change, `0f74d9e` implements UC18, and `ff11ae1` implements UC19 and verifies public visibility. The implementation uses the project specification, the approved intake and adoption rules and the acceptance scenarios in `manage-shelter-pets`.

- Saving a record writes its attributes and photos. Separate commands manage readiness and listing status. Editing preserves the original intake link, holds and adoption state. The server resolves shelter scope from the session. Row locks and a version check reject stale writes.
- Apply `0008_pet_management.sql` with `pnpm db:migrate` before running this branch. This migration adds WebP bytes to the current photo table and a private staff availability event table. A hold override requires a reason and reuses the adoption hook for closure, notification and cancellation. The private reason is not sent to applicants.
- The shared header can wrap on narrow screens. The image optimizer only caches static assets. New photos are decoded and re-encoded with sharp, served through scoped or public routes with no-store, and saved one per submission. The upload limit is 800 KiB and 16 megapixels. Supported inputs are JPEG, PNG and WebP.
- Shared integration points include the intake detail link, adoption workspace link label, pet composition, pet application contracts, seed reset, discovery card, public detail image, Next image configuration and signed-in navigation CSS.

## Three-step review

Use a disposable local database with the eight migrations and fictional PA4 data. `pnpm db:seed` clears the existing development tables. Staff A belongs to Nắng Mai, Staff C to Hẻm Liễu.

1. Sign in as Staff A. Open `/staff/pets/new`, create a small cat, upload an image and save. Reload and edit its breed. Also confirm physical receipt for an accepted simulated request in `/staff/intake` and follow its pet link. Expect one Draft and Not Ready record per receipt. A repeated confirmation must return the same ID.
2. Set the cat to Available, then publish in a separate action. Check the filtered catalogue and `/api/pets?q=<name>&species=Cat&size=Small`, the detail page, JSON detail and uploaded photo. Hide the listing and revisit those URLs. Repeat after placing the pet on hold. A hidden or held animal must disappear everywhere public. Its private application must survive.
3. Try the same internal URL and staff photo as Staff C. Expect no record or photo. Use two Staff A tabs to edit the same version. A stale action must leave the latest state intact. Inspect the hold warning and require a reason before invoking the explicit Not Ready exception.

## Observed results on 16 December 2026 (ICT)

Windows, Node 24.15.0, pnpm 10.32.1 via Corepack, temporary PostgreSQL 16 on loopback. The repository's PostgreSQL 18 Docker image was not exercised. Only fictional fixtures were used.

| Check | Observed result |
| --- | --- |
| Migrations and seed | 8 migrations, 24 pets and 5 accounts |
| UC18 and adoption review | 40 tests passed across 2 files |
| Workspace typecheck, lint and production build | All passed on the final source |
| Full Vitest suite | 599 passed in 50 files at 21:47 ICT with 30-second test and hook limits |
| Default `pnpm test` after the build | 596/599 passed at 21:50 ICT. Two concurrent cases exceeded 5 seconds in appointment-alternatives and adoption-outcomes. One additional appointment fixture hit the adoption_one_active_per_user_pet constraint. |
| Isolated reruns at 21:53 ICT | All seven new integration tests passed under the default limits. The three failures also passed together under the default limits when selected separately. |
| OpenSpec and formatting | Strict change validation, 14/14 main specifications and `pnpm format:check` passed |
| Production access probes | All 54 checks passed against the local server |
| Chrome via Playwright | Staff login, creation, edit after reload, upload, publication, hide, stale write, guest redirect, Staff C denial and receipt link passed |
| Public visibility | Filtered Discover HTML, search API, direct HTML, detail API and upload URL followed the gate. The browser check simulated a hold by changing the synthetic row in the isolated database. The integration test used the pet availability adapter. |
| Responsive check | Desktop at 1360 pixels and mobile at 375 pixels. After adjusting header wrapping the title cleared the header and document width matched the mobile viewport. |

The first full run alongside the build had four 5-second timeouts and one duplicate fixture key in appointment tests. A later run exposed an incorrect expectation in the new candidate test. Its fixture specifies Young, which the query correctly returned. The test was corrected and rerun. No project timeout settings were changed. The first browser script matched a sign-in query parameter too early. The final run checked the pathname and completed successfully.

[Desktop capture](mochi.png) · [Mobile capture](mochi-mobile.png)

## Matching handoff for Minh

The pet application contract `MatchingCandidateReader.eligibleCandidates()` returns all eligible pets without catalogue pagination. Inject `publicPetReader()` at composition time. The query returns only ID, name, species, age group, size and traits. Tests cover publishing, hiding, Draft, On Hold and the exclusion of private data.

Use seed ID `00000000-0000-4000-8000-000000000005` for Patches. The isolated SQL check found small cats ending in 005, 008 and 009. For M2-03, hide or hold 005 and repeat the query. Expect only 008 and 009 before ranking. Minh's branch at `00c4605` contains an OpenSpec proposal. A joint run with a live matching implementation remains pending. No provider, prompt or adoption decision was added here.
