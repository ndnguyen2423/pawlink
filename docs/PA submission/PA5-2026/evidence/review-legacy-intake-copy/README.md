# PAW-91 · Intake privacy and legacy data

[PAW-91 and review clarification](https://hanggio2105.atlassian.net/browse/PAW-91) · [PR 41](https://github.com/ndnguyen2423/pawlink/pull/41) · [Original review](https://github.com/ndnguyen2423/pawlink/pull/41#pullrequestreview-6379789146)

17 December 2026, ICT (UTC+07). Đàng Trung Hiện requested the changes. The assistant prepared the code, tests and evidence. Independent student edits are unknown. Nguyên reviewed the original PR. The revised migration awaits team review. All data used here were synthetic in a disposable PostgreSQL 16 cluster.

## Results

- [Before](before.txt) at `cd4dcb6` with the new tests added, four cases passed and two failed. New receipts were already clean. To model intact past copies, the tests inserted copied values after database setup. Both types exposed legacy text and old photo labels without the previous automatic cleanup.
- [Final](final.txt) at `0764920`, all six original checks plus one additional partial-edit case passed at default timeouts. Both PAW-100 interleaving checks still pass. Each intake kind has its own private field markers. Tests check repeated receipt, one linked Draft / Not Ready pet, original owner access, denial to another user and another shelter, public search and counts, API detail, internal matching candidates, photo access and stale edits.
- Chrome 159 on the production build used separate User, Staff A and guest sessions. Both Owner Surrender and Found Animal went through UC12 submission, UC21 approval and UC23 receipt. Staff could not publish before editing. Guest HTML and API detail showed the new public description. Searches for every synthetic marker returned zero. The submitting user could still read the original.
- Chrome also exercised a [legacy draft](review-1.png), an [already published copy](review-2.png), a partially edited held record and a clean record with a stale photo label. Detail API statuses were 404, 404, 404 and 200 respectively. The pending listing had no public preview. After individual editing the [visible listing](published.png) used the approved name for the photo. The draft needed explicit publication.
- The internal candidate query was tested without a live AI provider. UC23 ran locally against Phát's integrated code. No separate joint session or review approval is claimed.

## Database checks and deployment

The [replacement SQL test](../protect-public-pet-data/legacy.sql) creates an isolated schema with migrations 0001–0008 and synthetic records and rolls back. It compared all original columns and PostgreSQL row versions for four linked pets, requests and photos before and after 0010 and 0011. All stayed unchanged. Three rows needed review. A fourth had edited fields and a legacy photo label, which the read path replaced with the public name without modifying the stored label.

The migration runner also skipped an already recorded 0010, applied 0011 and successfully ran the [audit SELECT](../../../../../apps/web/db/audit/intake-copy.sql) on a connection with `default_transaction_read_only=on`. This report returns IDs, statuses, match flags and counts. An old photo match alone does not block an otherwise clean listing.

Review schema changes with the team before deployment. Stop old writers and run `pnpm db:migrate` from the updated branch before serving requests. Revised 0010 only changes the name constraint. 0011 adds the review flag and the pending-copy view. Never replay the old 0010. If an earlier build already rewrote data, these changes cannot recover it. No shared database was changed.

The check covers trimmed copies of the original name and description. Staff must still inspect free text. Saving a reviewed Published and Available record restores visibility, so staff should hide it first if it must remain private. Saving does not change the status or availability.

## Reproduction

Use a local disposable database. From the repository root run the following commands.

```sh
pnpm --filter web test src/modules/pet/infrastructure/public-privacy.integration.test.ts --reporter=verbose
pnpm --filter web test --testTimeout=30000 --hookTimeout=30000
pnpm lint
pnpm format:check
pnpm typecheck
pnpm build
```

Two PA4 test suites loaded only migration 0001 and initially failed 22 checks on the missing view. Both now use the repository's full migration helper and passed 26/26 on a dedicated rerun. An intermediate full run overlapped the staff visibility change and failed two new visibility assertions. A fresh run from the finished code is recorded below.

The [final run](suite.txt) passed 606/606 tests in 51 files with 30-second test and hook limits. The PostgreSQL driver warned about concurrent queries on a client. No timeout settings were changed. Lint, formatting, typecheck and the production build passed. Git merge-tree detected no conflicts with dev at `0027a2b`, PR 42 at `e0ce780` or PR 43 at `705ca29`.
