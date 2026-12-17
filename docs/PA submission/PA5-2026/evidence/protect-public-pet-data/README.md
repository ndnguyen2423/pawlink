# PR 41 privacy regression evidence

[PAW-91](https://hanggio2105.atlassian.net/browse/PAW-91) and [PAW-100](https://hanggio2105.atlassian.net/browse/PAW-100) · [Nguyên's review](https://github.com/ndnguyen2423/pawlink/pull/41#pullrequestreview-6379789146) · [Earlier handover request](https://github.com/ndnguyen2423/pawlink/pull/41#pullrequestreview-6377563671)

17 December 2026, ICT (UTC+07). Đàng Trung Hiện requested the work. The assistant implemented the changes, ran the checks and prepared this record. Student edits are unknown. Nguyên reviewed the original PR. Review of the fix is pending.

## Reproduction

The test file below was added to the original application at `b1a9710` after the proposal in `c176d43`. The same three cases ran against the fix in `cfcd9afc5ae0a2a545ad5dfa99cef363ca44f58d`. All data were synthetic on an isolated PostgreSQL 16 instance. The [before](before.txt) and [after](after.txt) files contain selected Vitest output at default timeouts.

```sh
pnpm --filter web test src/modules/pet/infrastructure/public-privacy.integration.test.ts --reporter=verbose
```

| Check | Before, 3 failed | After, 3 passed |
| --- | --- | --- |
| PAW-91, UC23 receipt twice, Available, publish without editing | Publication succeeded. Detail and API exposed the synthetic name and note. Both were searchable. Eligible candidates included the name. | One linked pet. Private request unchanged. Publication refused, detail 404. After saving public copy and publishing, detail and matching showed the edited name. Neither marker appeared in detail, search, APIs or candidates. |
| PAW-100, hide then add a photo | The second query picked up PrivateAlt100. | One eligible SELECT returned only the original ordered photos. New detail and public photo reads were denied. Authorized staff retained access. |
| PAW-100, put On Hold then add a photo | The same private label leaked. | Same protections as Hidden. A normal public pet with no photos returned an empty list and null cover. |

The race test commits the withdrawal and photo insert immediately after PostgreSQL returns the first SELECT. It uses no timing assumptions. The public byte endpoint still checks current visibility separately.

## Deployment and legacy rows

Stop old receipt writers, run `pnpm db:migrate` and deploy the updated app together. Migration 0010 leaves 0009 for the shelter work. It clears copied fields matching the private source after trimming spaces and replaces inherited photo labels. Staff should review and republish affected listings. An independently chosen identical name is also cleared. Staff remain responsible for checking any text they enter.

The upgrade from 0008 passed with four seeded cases. A [repeatable transaction](legacy.sql) also passed on the migrated disposable database. Run it from the repo root with psql against a seeded test database only. It checks an old draft, an unedited live listing, a partially edited held listing, a fully edited listing, original private fields and rejection of unnamed publication. Changes roll back.

## Integration and verification

- Phát, P3 and UC23 — `modules/intake/application/use-cases.ts`, `modules/pet/application/contracts.ts` and `modules/pet/infrastructure/pg-pet-intake.ts` carry only the two IDs and species. [Handover and privacy rerun](handover.txt) passed 17/17 at default timeouts, including repeated and concurrent receipt and rollback. This was a local integration test with the existing handover implementation.
- Minh — `modules/pet/infrastructure/pg-public-pet-reader.ts` retains the candidate contract. Only the internal candidate list was tested. No live AI provider was used.
- Chrome 159 on the production build — Staff A opened the [repaired draft](draft.png), verified disabled publication, edited the public text, uploaded a synthetic PNG and published. A separate [guest session](published.png) saw clean HTML. Both marker searches returned zero. Detail and uploaded image returned 200 when visible and 404 when Hidden or On Hold. Photo responses used `private, no-store`.
- `pnpm --filter web test --testTimeout=30000 --hookTimeout=30000` passed 602/602 in 51 files. PostgreSQL's Node driver warned about concurrent queries on a client. No timeout settings changed in the repository.
- Workspace lint, typecheck, format check and build passed. Strict OpenSpec validation passed before archive and for all 14 specifications afterwards. Git merge-tree reported no conflicts with dev at `0027a2b`, #42 at `122476c` or #43 at `705ca29` for the code commit. No branches were merged.
