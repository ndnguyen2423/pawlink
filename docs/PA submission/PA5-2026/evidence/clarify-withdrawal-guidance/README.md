# PAW-97 · Withdrawal guidance and shelter links

[Issue](https://hanggio2105.atlassian.net/browse/PAW-97) · [Nguyên's review of PR #43](https://github.com/ndnguyen2423/pawlink/pull/43#pullrequestreview-6377564763) · [Implementation](https://github.com/ndnguyen2423/pawlink/commit/a78dfce0e9a8528176c71d279355d5e1a6e19d58)

17 December 2026, ICT (UTC+07). Đàng Trung Hiện requested the revision and owns the task. The AI assistant edited the files and performed the checks. Nguyên reviewed the original PR. Human verification of this revision is pending.

## What changed

The original FAQ and adoption journey implied that withdrawal was possible at any point before completion. Both now use the same UC11 rule. Owners can withdraw active applications, including after handover approval. Rejected, closed, withdrawn and completed applications are terminal. The FAQ also distinguishes withdrawing an application from cancelling or missing an appointment. The landing summaries follow the same rule.

The change leaves the server, schema and previously published policy versions untouched. The sample Hẻm Liễu v1 policy still contains the older summary from `apps/web/db/seed/seed.sql`. It is shelter content, separate from the FAQ.

## Reproduction and verification

| Check | Original #43 at `705ca29` with regression tests | Revised #43 at `a78dfce` | Local integration |
| --- | --- | --- | --- |
| FAQ, journey and guidance Vitest files | 17 passed, 2 failed on the two texts | 19 passed | — |
| Playwright guidance and US3 journeys | 9 passed, same 2 failures | 11 passed | 11 passed |
| Production build | Passed | Passed | Passed |

- Revised #43 passed `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm build` and `pnpm --filter web test --testTimeout=30000 --hookTimeout=30000` (599 tests across 49 files). The full run emitted a pg concurrent-query deprecation warning.
- For the focused tests, run `pnpm --filter web test src/landing/content/faq.test.ts src/landing/content/journeys.test.ts src/landing/content/guidance.test.ts`. For browser checks, serve each production build against an isolated migrated PostgreSQL database with PA4 fixtures. Run `e2e/guidance.spec.ts` and `e2e/us3-journeys.spec.ts` in Playwright. This run used headless Chrome, one worker and a local Next server on port 3197.
- An initial browser test treated the PA4 placeholder as a working profile and timed out. The corrected test detects the staff shelter page used by the build flag. The table uses that same test for all three builds.
- [Collected output](checks.txt) · [Original FAQ](baseline-answer.png) · [Revised FAQ](standalone-answer.png) · [Fallback](standalone-policy.png) · [Integrated shelter](combined-policy.png)

## Integration and shared files

The local preview combined #43 `a78dfce` and #42 `e0ce780` with the application and UI changes from #41 `749305e` relative to `0027a2b`. The preview used an isolated Git index and a temporary export. No branch was merged. The temporary database applied migrations 0008–0011 after the standalone checks.

- Against that base, #43 shares `apps/web/next.config.js`, `apps/web/src/app/pets/[id]/page.tsx` and `docs/AI-LOG.md` with #41. Only `docs/AI-LOG.md` overlaps with #42. The functional link crosses from #43's FAQ and navigation helper to #42's `apps/web/src/app/shelters/[id]/page.tsx`.
- On standalone #43, open the policy and contact topics. Press Enter for each seeded shelter. The FAQ shows the matching shelter at `#shelter` and Back restores the topic. No intake shortcut to the placeholder is shown.
- On the combined build, repeat for both seeded shelters. Each policy link opens `/shelters/<id>#adoption` or `#intake`. Contact opens `#contact`. All six checks verified the URL, shelter heading, target in the viewport and return to the source topic with browser Back.
- The integrated config reported `NEXT_PUBLIC_HAS_SHELTER_EDITOR=true`, `NEXT_PUBLIC_HAS_MATCHING_PAGE=false` and `NEXT_PUBLIC_HAS_PROFILE_PAGE=false`. Image local patterns remained `/landing/**` and `/_next/static/**`. GET requests through `/_next/image` with width 640 and quality 75 rejected both photo endpoints with HTTP 400 and served the static landing image with HTTP 200.
