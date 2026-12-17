# PAW-96 · UC12 destination and policy

[Issue and acceptance criteria](https://hanggio2105.atlassian.net/browse/PAW-96) · [PR 42 review](https://github.com/ndnguyen2423/pawlink/pull/42#pullrequestreview-6379791297) · [Initial feedback](https://github.com/ndnguyen2423/pawlink/pull/42#pullrequestreview-6377564203)

17 December 2026, ICT (UTC+07). Đàng Trung Hiện requested this fix. The assistant prepared the changes and ran the checks. Independent student edits are unknown. Nguyên reviewed the initial PR. Re-review and a joint run with Phát remain pending.

## Three steps to verify

1. Sign in as a seeded User. Open `/me/intake/new` directly. Before selection there is no shelter link. Select an accepting shelter without a published intake policy and check its intake and contact links. Confirm that an adoption policy alone does not suppress this guidance.
2. With intake versions published for A and B, enter from A's profile. Change to B, try Found Animal and return to Owner Surrender. Submit incomplete fields. The selected option and the link must both stay on B. Open the link in its new tab and check B's intake section.
3. Correct the fields and submit. Check that the request and its policy version both belong to B. Publish B version 2 and check that the old request still holds version 1. A later submission should use version 2. No adoption acknowledgement applies to intake.

## Results on synthetic data

| Check | Result |
| --- | --- |
| Original `122476c` | [Chrome output](before.txt) showed six failures. [Direct](before-direct.png) and profile entries had no policy link. After switching A to B and submitting incomplete fields the [selection reverted to A](before-validation.png). The new integration case failed on missing policy flags, with five existing tests passing. |
| Fix `02a70c4` | [Chrome output](after.txt) passed all seven selection checks, including [contact guidance](after-direct.png) and [B after validation](after-validation.png). The popup reached B, the corrected request stored B version 1, and publishing B version 2 preserved that record. |
| P1 and H5 local integration | Built an isolated export of the Git merge tree for `02a70c4` and PR 43 at `705ca29`. [Chrome output](combined.txt) confirms FAQ contact, adoption and intake targets, policy B → profile B → form B, direct FAQ entry and a new submission stored with B version 2. No branch was merged. |
| Automated tests | Policy suite 6/6 at default timeouts, dedicated Playwright regression 1/1 with local Chrome, web suite 602/602 across 50 files with 30-second test and hook limits. The PostgreSQL driver emitted a concurrent-query deprecation warning. |
| Workspace | Lint, format check, typecheck, production build, strict change validation and all 14 archived specification checks passed. |

The original and fixed browser runs used separate phases on a temporary PostgreSQL 16 instance with synthetic seed data. The initial state had an intake policy at A and only an adoption policy at B. B received its first intake version before the profile entry. The fixed form derives links locally without asynchronous fetches. The public profile and submission transaction read current versions independently. A first publication while the form is open can leave the contact hint visible until reload. The intake link remains available.

## Reproduction commands

Use a disposable database with PR 42 migration 0009 and the local acceptance seed. PAW-96 adds no migration. Set the local seed password for the browser test. The run used the installed Chrome channel on loopback.

```sh
pnpm --filter web test src/modules/shelter/infrastructure/policies.integration.test.ts --reporter=verbose
pnpm --filter web test --testTimeout=30000 --hookTimeout=30000
pnpm lint
pnpm format:check
pnpm typecheck
pnpm build
pnpm --filter web exec playwright test intake-policy.spec.ts --project=chromium
```

## Shared files for review

Paths under `apps/web/src` unless specified.

- PAW-96 updates `app/me/intake/new/intake-form.tsx`, `modules/intake/application/ports.ts`, `modules/intake/infrastructure/pg-intake.ts` and the shared `packages/ui/src/form.tsx` select. The submission action keeps authority over the shelter and version.
- PR 42 also touches `app/me/intake/new/page.tsx`, `modules/intake/application/use-cases.ts`, `modules/intake/infrastructure/index.ts`, `modules/pet/infrastructure/pg-public-pet-reader.ts` and `modules/pet/ui/labels.ts`. This fix leaves those files unchanged.
