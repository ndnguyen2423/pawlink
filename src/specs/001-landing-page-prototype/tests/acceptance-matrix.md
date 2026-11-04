# Acceptance test matrix: PawLink landing page prototype (PAW-23)

Maps each acceptance scenario and success criterion to its check. Outcomes are real results from runs on **2026-11-04** on the machine described below. "Not run" means no one has done the check yet.

**Language**: the page is in Vietnamese since 2026-11-04 (spec FR-044). Test names and strings below are given in English for the reviewer; the tests assert the Vietnamese wording.

**Run environment**: Mac with Apple M5, 16 GB RAM, macOS 27.2; Node.js v24.10.0, pnpm 10.32.1; Playwright 1.64.1 (Chromium 156 headless for the full suite, WebKit and Firefox for the `@smoke` subset); Vitest 5.1.0. Pages were served by `next start` on localhost against the production build.

**Commands and results** (2026-11-04, after tasks T090–T103; run again at the third converge)
- `pnpm lint` (root): passed for both packages (`@repo/ui` and `web`), 0 warnings. The shared ESLint config is now TypeScript-aware (T093), so the earlier `packages/ui` false positives are gone. JavaScript rules still fire (checked with a probe file that was removed afterward).
- `pnpm typecheck`: passed. `pnpm build`: passed.
- `pnpm test` (Vitest): 12 files, 88 tests passed.
- Playwright (`pnpm exec playwright test --workers=3`): 117 tests passed across Chromium (full suite) and WebKit and Firefox (`@smoke` subset). Under heavy machine load the default five workers caused timeouts in a few tests that pass alone, so runs used three workers.
- `pnpm format:check`: passes for every file this feature touches. It reports `.claude/settings.local.json`, a local untracked file that is not part of the feature.

## User stories

| Spec item | Check | Outcome |
|---|---|---|
| US1.1 first screen content | `e2e/us1-landing-shell.spec.ts` "first screen at 1440 px" | Passed |
| US1.2, US1.3 hero actions lead to anchors | same file, "hero actions lead to the matching anchors" | Passed |
| US1.4 chooser with exactly two options | same file, "journey chooser offers exactly two options" | Passed |
| US1.5 no old brand name | same file, "no old brand name…"; `e2e/guards.spec.ts`; `lib/guards.test.ts` | Passed |
| US2.1 filter by species and announce count | `e2e/us2-pet-showcase.spec.ts` | Passed |
| US2.2 empty state | same file | Passed |
| US2.3 profile dialog fields and label | same file | Passed |
| US2.4 Escape closes, focus returns | same file | Passed |
| US2.5 Apply shows notice and next steps | same file | Passed |
| US2.6 only available pets shown, no status | same file; `content/pets.test.ts` | Passed |
| US3.1–US3.4 steps in order, required statements | `content/journeys.test.ts`; `e2e/us3-journeys.spec.ts` | Passed |
| US3.5 progress advances and reverses | `e2e/us6-motion.spec.ts` (current step marked); reversal of reveals | Passed (progress marking); reversal of the rail fill was not separately asserted |
| US4.1–US4.4 matching preview | `content/matching.test.ts`; `e2e/us4-matching.spec.ts` | Passed |
| US5.1–US5.3 FAQ and disclaimer | `content/faq.test.ts`; `e2e/us5-faq-story.spec.ts` | Passed |
| US6.1 ambient 3D scene | `e2e/us6-motion.spec.ts` "hero scene starts when WebGL is available"; `scene/limits.test.ts` | Passed |
| US6.2 reveals reversible, content never hidden for good | same file; per-element state from IntersectionObserver | Passed (stress-run 36 of 36 under parallel load) |
| US6.3 scrollbar and progress bar | same file | Passed (rules present in styles; appearance not judged visually in every browser) |
| US6.4 reduced motion: decorative motion off, progress indicators live and direct (FR-034, T092) | same file, two tests: decorative motion stays off; the reading bar and journey rail and current step follow scroll with zero transition duration and no running animations | Passed |
| US6.5 no WebGL: static art, no error, no shift | same file | Passed |
| US6.6 navigation focus and header offset | same file | Passed |
| US7.1 no horizontal scroll 360–1440 | `e2e/us7-responsive.spec.ts` (all five widths on Chromium, WebKit, and Firefox) | Passed |
| US7.2 mobile menu | same file | Passed |
| US7.3 keyboard order, skip link, focus indicator | `e2e/us7-a11y.spec.ts` | Passed |
| US7.4 alt text, hidden decorative layers, dialog titles | same file | Passed |

## Success criteria

| Criterion | Check | Outcome |
|---|---|---|
| SC-001, SC-002, SC-003 usability tests with a group of at least 5 | Needs people | **Not run** |
| SC-004 steps in order, nothing contradicts the baseline | `content/journeys.test.ts` | Passed for step order and required statements; a person has not re-read all copy against the baseline |
| SC-005 no old brand, no forbidden claims | `e2e/guards.spec.ts`; `lib/guards.test.ts` | Passed for text, title, meta, alt text, links; raster images were checked by eye only |
| SC-014 no English text, document language Vietnamese | `e2e/guards.spec.ts` scans the page, its dialogs, and its attributes; screenshots checked for diacritics and overlap at 1280 and 390 px | Passed |
| Plan: hero scene 60 fps on desktop (T099) | Measured 2026-11-04 on the M5 machine (ANGLE Metal renderer, scene running, page at 1440×900): 600 frames over 10 s with the page's own animation-frame loop. Headed Chromium: 60.0 fps average, 95th percentile 17.4 ms, worst frame 17.7 ms. Headless Chromium: 60.0 fps, 95th percentile 16.8 ms, worst 16.8 ms. The scene was still running (the watchdog did not step down) in both runs | Passed on desktop; phones not measured |
| SC-006 illustrative labels visible | `e2e/guards.spec.ts` | Passed |
| SC-007 first screen within 2.5 s | Measured again after T090–T098, 5 runs, empty cache, Chromium headless on the M5 machine against localhost: LCP 76–140 ms (median 76 ms), FCP equal to LCP | Measured on localhost only; **not** measured on real broadband or in desktop Chrome |
| SC-007 smooth scrolling | No stutter observed in automated scrolling; no frame-rate measurement taken | Not measured |
| SC-008 layout shift ≤ 0.1 | Same 5 runs including a first scroll through the page: CLS 0 in every run | Passed (localhost, Chromium) |
| SC-009 no overflow or clipping at 360, 390, 768, 1024, 1440 | `e2e/us7-responsive.spec.ts` | Passed |
| SC-010 keyboard operation | `e2e/us7-a11y.spec.ts` | Passed |
| SC-011 reduced motion and no-3D leave content intact | `e2e/us6-motion.spec.ts` | Passed |
| SC-012 contrast | `research.md` "Contrast results"; axe at 360 and 1440 px | Passed |
| SC-013 presenter walkthrough under 3 minutes | Needs a person | **Not run** |
| Plan: first-load script ≤ 200 kB gzip | Measured again from the built page: 183.9 kB across 8 files | Passed |
| Plan: hero image ≤ 200 kB | `hero-mascots.webp` is 48,432 bytes (47 kB) as stored | Passed |

| US7/AC2, FR-008, FR-033 mobile menu focus (T100) | `e2e/us7-responsive.spec.ts` "mobile menu focus": choosing a link closes the menu, navigates, and focuses the section, not the toggle; Escape and activating the toggle close it and return focus to the toggle (these three also run on WebKit and Firefox); a dialog opened from a menu action returns focus to the toggle | Passed |
| FR-044, SC-014 Vietnamese 404 page (T101) | `e2e/guards.spec.ts` opens an unknown address: status 404, `lang="vi"`, Vietnamese heading, no English words, link back to the home page | Passed |
| Interaction contract: chooser focus return from the final call to action (T103, CHK007) | `e2e/us1-landing-shell.spec.ts` | Passed |
| Edge cases and review findings (T090–T097) | `e2e/layout-overlap.spec.ts` (dialog and matching card have no overlapping text; images stay in their boxes; dialog scrollbar rules), deep link `/#faq` in `us7-responsive.spec.ts`, one-dialog-at-a-time and no background scroll in `us2-pet-showcase.spec.ts`, footer year with a fake clock in `us1-landing-shell.spec.ts`, story placeholder in `us5-faq-story.spec.ts`, intake call to action in `us3-journeys.spec.ts` | Passed |

## Not covered

- WebKit and Firefox run only the `@smoke` subset. Real Safari and mobile devices were not tested.
- No screen-reader session was run; accessibility results come from axe and keyboard tests.
- The hero scene's frame rate was measured on the reference device only (see the SC-007 rows). Phones were not measured, so the 30 fps phone target is unverified. Frame rate is not an automated test, because headless software graphics would make it unstable.
