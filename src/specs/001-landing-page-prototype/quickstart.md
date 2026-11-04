# Quickstart: Validate the PawLink Landing Page Prototype

**Date**: 2026-11-03 | **Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

This guide explains how to run the feature and prove it works. It holds no implementation code. Record each check's real outcome. A check that was not run must not be reported as passed.

## Prerequisites

- Node.js 24 and pnpm 10.32.1.
- The feature branch `feature/PAW-23-landing-page-prototype`, created from `dev`, with PAW-23 assigned to one person.
- The new dependencies approved by the team (see Complexity Tracking in the plan).
- Reference assets available at `~/Downloads/File/Milo-Miu/milo-miu/assets/`.

## Setup

1. Install dependencies from the repository root: `pnpm install`.
2. Install the browsers used by the end-to-end tests (Playwright's documented install command).
3. Prepare the optimized images and fonts by running the asset script in `apps/web/scripts/`. Confirm that `apps/web/public/landing/` contains the images, the PawLink mark, the font files, and both font license texts.
4. Visually check the transparent clay illustrations, including the four pet illustrations, on cream, pink, lavender, and mint surfaces at 1× and 2× for red or yellow edge fringes (plan risk R6), and confirm that Vietnamese diacritics render in the bundled fonts.

## Run

- Development: `pnpm dev`, then open `http://localhost:3000`.
- Production check: `pnpm build`, then start the built app and open the same address. Performance numbers must come from the production build.

## Automated checks

| Command | Purpose |
|---|---|
| `pnpm lint` | Workspace lint, zero warnings |
| `pnpm typecheck` | Workspace type check |
| `pnpm build` | Production build succeeds |
| Unit tests (Vitest) | Journey step order, required statements, forbidden terms, old-brand guard, illustrative labels, filter and search behavior |
| End-to-end tests (Playwright + axe) | Scenarios below |

Exact script names are added in the tasks phase and run from the repository root.

## Scenario checklist

The page is in Vietnamese (FR-044). Interface strings quoted in this guide are English glosses of the Vietnamese wording in `apps/web/src/landing/content/`.

Each scenario maps to the spec. Mark it passed only after running it.

| # | Scenario | Expected result | Spec |
|---|---|---|---|
| 1 | Open `/` at 1440 px | Logo, headline, supporting sentence, "Find a pet", and "Rehome or report a found animal" visible without scrolling | US1 |
| 2 | Activate each hero action | Smooth scroll to `pets` and `intake`; nav highlight updates | US1 |
| 3 | Activate "Start your journey" | Chooser shows exactly two options; each leads to its journey | US1, FR-011 |
| 4 | Search the rendered text, title, alt text, links | No old brand or mascot name | US1, SC-005 |
| 5 | Choose Cats; search a non-match; clear it | Only cats; empty state; all pets return; result count announced | US2 |
| 6 | Open a pet profile; press Escape | Profile shows fields and label; dialog closes; focus returns to the opener | US2 |
| 7 | Activate "Apply to adopt" | Prototype notice with approved next steps; no inputs | US2, FR-012 |
| 8 | Read both journeys against `docs/requirements/Luồng Đồ Án.md` | Steps in the approved order; required statements present | US3, SC-004 |
| 9 | Scroll down then up through a journey | Progress advances and reverses; reveals reverse without jumps | US3 |
| 10 | View the matching section | Example, criteria, suggestion, unknown attribute, limits statement, illustrative label, no input field | US4 |
| 11 | Use the FAQ with mouse and keyboard | At least six items; expand and collapse; disclaimer present | US5 |
| 12 | Scroll the full page with motion on | 3D layer, reveals, ribbon, branded scrollbar, progress bar | US6 |
| 13 | Repeat with reduced motion on | No parallax, pointer-follow, scrubbing, marquee, or 3D; hero shows static art; all content intact | US6, SC-011 |
| 14 | Repeat with WebGL disabled | Static hero art, no error, no blank area, no layout shift | US6, FR-035 |
| 15 | Repeat with scripting disabled | All sections visible in reading order | FR-036 |
| 16 | Load at 360, 390, 768, 1024, 1440 px | No horizontal scroll, no overlap or clipping | US7, SC-009 |
| 17 | Open and close the mobile menu | Choosing a link closes the menu and focuses the target section; Escape, or activating the toggle while open, closes it and returns focus to the toggle | US7 |
| 18 | Tab through the page from the top | Skip link first; visible focus everywhere; every control and dialog operable | SC-010 |
| 19 | Run accessibility and contrast checks | No serious violations; contrast thresholds met | SC-012 |
| 20 | Deep link to `/#faq` | Opens at the FAQ with its heading below the header | Edge cases |
| 21 | Presenter walkthrough: hero, pets, journeys, AI Matching, FAQ, final call to action | Completes in under 3 minutes with no visible errors | SC-013 |

## Performance measurement

On the reference device from the spec's Assumptions (Mac M5, 16 GB RAM, current Chrome, or the named demo laptop) and a home broadband connection, with the production build and an empty cache, record: time until the first screen's text and calls to action are visible (target ≤ 2.5 s), layout shift during load (target ≤ 0.1), and an observation of smooth scrolling through the full page. Write down the device, browser, version, and the real numbers.

## Usability checks (small group)

Run the 5-second test (SC-001), the first-action test (SC-002), and the comprehension questions on the two completion rules (SC-003) with at least five demo viewers. Record the counts as observed. If fewer people take part, say so.

## Evidence to keep

Command outputs, test reports, measured numbers, screenshots at each width, and a short note of anything not run. Append the feature's AI usage record to `docs/AI-LOG.md` after the converge step.
