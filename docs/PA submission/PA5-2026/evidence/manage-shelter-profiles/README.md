# PAW-65 and PAW-66 · Shelter profiles and policies

[PAW-65](https://hanggio2105.atlassian.net/browse/PAW-65) and [PAW-66](https://hanggio2105.atlassian.net/browse/PAW-66) cover UC06 and UC26. Đàng Trung Hiện owns both tasks. The AI assistant implemented, edited and ran the checks below under his direction. Independent student validation and review by Nguyên are pending. This attribution applies throughout this record.

## Three-step review

Use a local test database. Run `pnpm db:migrate` before starting the app. The PA4 sample already has Nắng Mai and Mochi. Only run `pnpm db:seed` on a disposable database because it replaces existing data. Staff can fill missing public fields on an upgraded installation without reseeding.

1. As a guest, follow [Mochi](http://localhost:3000/pets/00000000-0000-4000-8000-000000000007) to [Nắng Mai](http://localhost:3000/shelters/11111111-1111-4111-8111-111111111111). Check the public email, address and adoption policy. With no intake policy, the page directs visitors to the shelter contact.
2. As Staff A, open [the editor](http://localhost:3000/staff/shelters). Try an invalid email, then save a valid public contact and reload. Check the guest page. A second tab with the previous revision must reload before saving. Staff C belongs to Hẻm Liễu and cannot edit Nắng Mai.
3. As U1, submit an adoption application for Mochi under A. Leave U2's form open with A checked. As Staff A, publish intake guidance and then adoption B. U2's original submission must show B with acknowledgement cleared. Fill the form again and confirm B. U1 still sees A. Check that the intake link preselects Nắng Mai.

## Handoff to Phát for P4

Use separate sessions for Staff A, U1 and U2. The following strings are Vietnamese test inputs. A is the seeded adoption version `31111111-1111-4111-8111-111111111111`. B receives a new UUID on each fresh test run. Read the UUID from the new form instead of hard-coding it.

- **Adoption A** — Đội ngũ của trạm xem xét từng hồ sơ. Người nhận nuôi nào cũng phải gặp bé trong một buổi gặp bắt buộc, và việc nhận nuôi chỉ hoàn tất sau khi trạm xác nhận đã bàn giao thực tế.
- **Adoption B** — Người nhận nuôi hẹn gặp bé tại trạm và mang theo thông tin liên hệ. Việc nhận nuôi chỉ hoàn tất khi trạm xác nhận bàn giao thực tế.
- **Intake A** — Vui lòng mô tả tình trạng của bé và liên hệ trạm trước khi đến. Chỉ bàn giao khi nhân viên trạm có mặt.

The existing UC08 conflict redirect opens a fresh form. Unsaved input must be entered again. The current policy reader defaults to adoption. An intake publication alone must leave adoption A valid.

## Implementation and integration

- One feature branch from `dev` at `0027a2b` shares the shelter pages, staff authorization and migration. OpenSpec proposal `24f70c1` preceded implementation. Profile changes are in `0194da2` and policy changes in `a2258c9`.
- The shelter domain validates contacts and policy text. Application services check server-resolved membership. PostgreSQL checks the profile revision atomically and stores private actor and time fields. Publication locks the shelter, checks the expected UUID and inserts an immutable row. Submission holds a shared lock so publication cannot change the version mid-transaction.
- Adoption keeps its original snapshot and UUID. Intake references the applicable immutable version when one exists. Legacy and policy-free requests keep a null reference. There is no new intake acknowledgement or handover rule.
- Shared files include `db/seed/seed.sql`, `pg-public-pet-reader.ts`, the staff applications page, the adoption form page, intake composition, ports, repository, use case, form and detail view. The shelter stylesheet is scoped. No global stylesheet, dependency or test configuration changed.
- Migration `0009_shelter_profiles.sql` leaves `0008_pet_management.sql` to PR #41. Both orders were tested on PA4 data in disposable schemas. The 24 pets and legacy adoption IDs, versions and content survived. The combined seed from a simulated Git tree also loaded both public contacts and 24 pets.
- The PR #41 tree at `b1a9710` combined cleanly with the implementation. PR #39 at `6610bcf` already conflicts with unmodified `dev` in `docs/AI-LOG.md`. No branches were merged.

## Observed checks · 16 December 2026, ICT

Windows, Node 24.15.0, pnpm 10.32.1, isolated PostgreSQL 16 and a local Next.js production build. The database and all browser accounts were synthetic.

| Check | Result |
| --- | --- |
| Shelter integration | 4 profile tests and 5 policy tests passed. Coverage includes concurrent edits and publication, invalid fields, authorization, snapshots and missing policies. |
| Workspace | `pnpm lint`, `pnpm format:check`, `pnpm typecheck` and `pnpm build` passed. The initial typecheck caught a potentially missing test result and was fixed before the successful run. |
| Initial `pnpm test` | 586/601 passed while other checks were running. Five pre-existing test files had 15 failures including 5-second timeouts and subsequent fixture or assertion errors. |
| Full rerun | `pnpm --filter web test --testTimeout=30000 --hookTimeout=30000` passed 601/601 in 50 files. The pg client emitted a concurrent-query deprecation warning. No timeout settings were committed. |
| Default retries | The five affected files plus both shelter files passed 128/132. Three repeated races exceeded five seconds and a subsequent intake notice assertion counted two events instead of one. Running those four cases alone at 22:51 ICT passed 4/4 at default limits. The complete suite did not pass in one default run. |
| OpenSpec | Strict change validation passed, all eight tasks were recorded and the archive synced two requirements. All 14 main specifications passed strict validation. |
| Access probes | All 54 checks in `scripts/probe-access.mjs` passed on port 3166. |
| Playwright and Chrome 159 | Passed the three steps above. Open editor tabs were also submitted after clearing the session and again after switching to Staff C. Both writes were denied in both situations and the public data stayed unchanged. |
| Responsive layout | Guest and staff pages had no horizontal overflow at 1360 and 375 pixels. Screenshots below come from the production build. |

[Guest desktop](guest.png) · [Guest mobile](mobile.png) · [Staff desktop](staff.png) · [Staff mobile](mobile-staff.png) · [U1 retained A](original-policy.png) · [U2 reviewed B](review-policy.png)

The browser driver initially tried to create a second page without an explicit context. The corrected run used an explicit context for each role. The automated review does not establish independent human approval.
