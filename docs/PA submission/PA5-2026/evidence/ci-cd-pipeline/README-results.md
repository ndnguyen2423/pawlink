# ci-cd-pipeline, phase 1 (PAW-105): results

Branch `chore/PAW-105-ci-pipeline`, cut from `origin/dev` `9993052`; pull request #56. Observed on 2026-12-18. Phase 2 (deploy from the `deploy` branch, PAW-106) is not started; it waits for the open questions in `design.md` D7.

## Task 2.1: what each command needs (clean environment, no `.env`)

| Command | Result |
| --- | --- |
| `pnpm build` with no `DATABASE_URL` | Failed while prerendering `/` ("DATABASE_URL is not set."). The design had assumed the build needs no database; it does need a connection. |
| `pnpm build` with `DATABASE_URL` pointing to an empty database | Succeeded. |
| `pnpm build` after migrations, no seed | Succeeded. So the build job needs a reachable database, not data (design D4 was corrected). |
| `vitest run` with only `DATABASE_URL` set | 63 files passed, 1 skipped; 806 tests passed, 10 skipped. |
| `vitest run` with no `DATABASE_URL` | Fails: "DATABASE_URL is not set". |

## Task 2.2 and 2.3: the jobs on GitHub, and one failing case each

Real runs of `.github/workflows/ci.yml` (plus `lint.yml`). Throwaway draft PRs #57 to #60 each added one defect on top of this branch; they were closed and their branches deleted.

| Case | PR | typecheck | format | test | build | lint | Failure seen in the log |
| --- | --- | --- | --- | --- | --- | --- | --- |
| This branch, no defect | #56 | pass | pass | pass | pass | pass | |
| Type error | #57 | **fail** | pass | pass | **fail** | pass | `error TS2322: Type 'string' is not assignable to type 'number'` |
| Misformatted file | #58 | pass | **fail** | pass | pass | pass | `Code style issues found in the above file` |
| Failing test | #59 | pass | pass | **fail** | pass | pass | `fails on purpose` failed (first try also failed format because the file was not formatted; fixed and re-run) |
| Build-only error | #60 | pass | pass | pass | **fail** | pass | `Error occurred prerendering page "/ci-proof"` |

A type error fails `typecheck` and also `build`, because `next build` type-checks; the other three failures each fail only their own job.

Job links:

- #56: [build](https://github.com/ndnguyen2423/pawlink/actions/runs/50117883275/job/154531864653), [format](https://github.com/ndnguyen2423/pawlink/actions/runs/50117883275/job/154531864983), [lint](https://github.com/ndnguyen2423/pawlink/actions/runs/50117883307/job/154531864061), [test](https://github.com/ndnguyen2423/pawlink/actions/runs/50117883275/job/154531864218), [typecheck](https://github.com/ndnguyen2423/pawlink/actions/runs/50117883275/job/154531864777)
- #57: [typecheck](https://github.com/ndnguyen2423/pawlink/actions/runs/50118309310/job/154533377231), [build](https://github.com/ndnguyen2423/pawlink/actions/runs/50118309310/job/154533377415)
- #58: [format](https://github.com/ndnguyen2423/pawlink/actions/runs/50118325215/job/154533430198)
- #59: [test](https://github.com/ndnguyen2423/pawlink/actions/runs/50118834973/job/154535231980)
- #60: [build](https://github.com/ndnguyen2423/pawlink/actions/runs/50118360113/job/154533558543)

The test job ran the real suite (63 files passed, 1 skipped in the run of #56) against the PostgreSQL service container.

## Task 2.4: secrets and `lint.yml`

- `ci.yml` has no `secrets.` reference and `permissions: contents: read`; the database values are the public local defaults of `.env.example`.
- `lint.yml` is unchanged (no diff against `dev`), and the check "PawLink lint" still ran on every pull request above.
- **Not done:** a run from a fork. The repository is private and has no fork, so this could not be observed; the statement above rests on reading the workflow.

## Task 3.1: local checks on this branch

`pnpm lint`, `pnpm typecheck`, `pnpm format:check` and `pnpm build` succeeded (`02-local-lint-typecheck-format-build.log`).

## Not done

- Task 2.6: a repository admin has to add `PawLink typecheck`, `PawLink format`, `PawLink test` and `PawLink build` to the branch protection of `dev` and `main`. Until then the jobs run but do not block a merge.
- Phase 2 (PAW-106). No workflow deploys anything.
