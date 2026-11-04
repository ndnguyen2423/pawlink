# Implementation Plan: PawLink Landing Page Prototype (PA2 Demo)

**Branch**: `001-landing-page-prototype` (Spec Kit working branch name; team branch convention for delivery is `feature/PAW-23-landing-page-prototype` from `dev`) | **Date**: 2026-11-03 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `src/specs/001-landing-page-prototype/spec.md`

## Summary

Build one public, fully static landing page at the root route of the existing `apps/web` Next.js app. All content is rendered on the server, so every section is readable with no scripting (FR-036). A few small client-side islands add behavior: header menu and active-section highlighting, the pet filter/search and profile dialog, the journey chooser and prototype notice, and the motion layer.

- **Look and assets**: the Milo & Miu draft's palette, fonts, and illustrations are ported to PawLink tokens. The rasters are converted once into optimized, individually cropped files, and the old wordmark is replaced by a PawLink wordmark.
- **Motion**: GSAP with ScrollTrigger drives reveals, journey progress, the reading-progress bar, and the marquee. A raw Three.js scene, loaded lazily, draws the ambient layer of floating clay-style paws, hearts, and sparkles around the reused 2D mascot. Everything is gated by the reduced-motion preference, WebGL support, and a frame-rate watchdog, and falls back to static artwork.
- **Content**: typed static content modules hold the illustrative pets, journeys, FAQ, capabilities, story, and matching example. They are validated by unit tests against the approved baseline (step order, forbidden feature claims, old-brand-name guard, visibility rule).
- **No backend, no data collection**. No Route Handlers, Server Actions, database, or LLM calls are added.

## Technical Context

**Language/Version**: TypeScript 7.0.2 (repo pin), React 19.2.8, Next.js 16.3.8 (App Router), Node.js 24, pnpm 10.32.1

**Primary Dependencies**: Existing: `next`, `react`, `react-dom`. New runtime, exact-pinned like the rest of the repo and checked against the npm registry on 2026-11-03: `three@0.187.0` (MIT), `gsap@3.15.0` (GSAP Standard "no charge" license, ScrollTrigger included). `@gsap/react` was dropped during implementation: GSAP loads lazily after first paint with plain `gsap.matchMedia` cleanup, so the hook is not needed. New dev: `@types/three@0.187.0`, `vitest@5.1.0`, `@playwright/test@1.64.1`, `@axe-core/playwright@4.14.0`, `sharp` (one-off asset preparation script only). Rationale for each is in [research.md](./research.md) and in Complexity Tracking below. No smooth-scroll library is added (see R3).

**Storage**: N/A. No persistence of any kind. The reference's local-storage "saved pets" feature is not ported. A remembered theme or other visitor preference is not planned.

**Testing**: Vitest for pure TypeScript logic and content guards. Playwright (Chromium, plus WebKit and Firefox smoke) for end-to-end, responsive, keyboard, reduced-motion, and no-WebGL checks, with axe-core for accessibility and contrast. A human-readable acceptance test matrix is kept with the feature artifacts. Only checks that were actually run may be reported as passed.

**Target Platform**: Current desktop Chrome, Edge, Safari, Firefox; current mobile Safari and Chrome (spec Assumptions). Older browsers get the static, reduced-motion experience.

**Project Type**: Web application: a presentation-only feature in the existing single full-stack Next.js app (`apps/web`). It is not a new bounded context, app, or service.

**Performance Goals**:
- Largest Contentful Paint ≤ 2.5 s on the reference device named in the spec's Assumptions (Mac M5, 16 GB RAM, current Chrome, or the named demo laptop) on home broadband (SC-007); no meaningful layout shift (Cumulative Layout Shift ≤ 0.1, SC-008).
- Scrolling stays smooth: motion uses only transform and opacity, with no layout-thrashing animation.
- Hero 3D scene targets 60 fps on desktop and ≥ 30 fps on phones. It degrades automatically (lower pixel ratio, then fewer objects, then static art).
- First-load script for the route stays small. Goal: ≤ 200 kB gzip excluding the lazy 3D chunk. The 3D chunk loads only after first paint and only when motion is allowed and WebGL is available.
- Every raster goes through the image pipeline. The hero image served at its displayed size targets ≤ 200 kB.

**Constraints**:
- Native scroll must never be hijacked: no scroll-jacking, no pinned sections that block scrolling, no smooth-scroll library (spec FR-030, edge cases).
- No `dangerouslySetInnerHTML` and no HTML built from strings. The reference's `innerHTML` rendering is not carried over (spec edge case on search input).
- No network calls from the page at runtime and no analytics. Fonts and images are self-hosted.
- Domain-free: the landing code must not import from `src/modules/*`, and no module may import from it.
- Markdown and MDX stay out of Prettier and Husky. Formatting applies only to code and config.

**Scale/Scope**: One route, 12 sections, 8 illustrative pet profiles, 2 journeys (6 steps each), ≥ 6 FAQ items, 1–2 illustrative stories, 1 static matching example. About 20 components, of which about 6 are client islands.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design (see the end of this section).*

Constitution v1.0.0 (ratified 2026-11-03).

| Principle / rule | Assessment | Result |
|---|---|---|
| I. Modular monolith, bounded-context ownership | The work stays in `apps/web`. No new app or service. The landing code lives in a presentation-only folder (`apps/web/src/landing`), imports no bounded context, and defines no business rules. Illustrative pets and shelters are deliberately kept out of the `pet` and `shelter` contexts so they cannot be mistaken for real records. | PASS |
| II. Approved business rules | The content only restates the approved workflows. Journey step order and the "approval is not completion / acceptance is not receipt" statements are guarded by tests. The visibility rule (published and available only) is honored by construction: every showcase pet is presented as available and no other status exists in the data model. | PASS |
| III. Server-side security and privacy | No protected operation, no request submission, no persistence, no input sent anywhere. Sign-in, register, apply, and submit controls open a prototype notice only. Search text stays in the browser and is rendered as plain text. No secrets are involved. | PASS (not applicable beyond the above) |
| IV. Grounded AI, human decisions | No LLM or AI call exists. The matching section is a static example that shows an unknown attribute and states that AI does not decide. Pet attributes in the explanation come only from the example record. | PASS |
| V. Spec-driven, verifiable delivery | A testable spec exists. Tests derive from its acceptance scenarios. Before implementation, the spec and this plan need team review (see Gates below). | PASS, with process gate |
| Constraint: new ORM, database schema, service, or external provider needs a reviewed justification | None of these is added. The new packages are client libraries, not providers, and are justified anyway under Complexity Tracking so they get explicit team review. | PASS |
| Constraint: Node 24, pnpm 10.32.1, Markdown excluded from Prettier/Husky | Respected. | PASS |
| Workflow: Jira task first, correct branch, different reviewer | PAW-23 exists. The current checkout is `chore/add-pnpm-workspace`. | **Process gate**: create `feature/PAW-23-landing-page-prototype` from `dev` before implementing, and confirm the single assignee. |
| Workflow: after converge, append AI usage record to `docs/AI-LOG.md` | Planned in the delivery sequence. | Planned |

**Gates before `/speckit-implement`**: (1) team review of spec and plan; (2) feature branch created from `dev`; (3) approval of the new dependencies listed above.

**Post-design re-check**: the design in Phase 1 (data model, contracts, quickstart) adds no persistence, no server endpoints, no cross-context imports, and no new providers. Result: PASS, unchanged.

## Project Structure

### Documentation (this feature)

```text
src/specs/001-landing-page-prototype/
├── plan.md              # This file
├── research.md          # Phase 0: decisions, rationale, alternatives
├── data-model.md        # Phase 1: illustrative content entities and validation rules
├── quickstart.md        # Phase 1: how to run and verify the feature
├── contracts/
│   ├── page-contract.md         # Sections, anchors, navigation, labels, forbidden content
│   └── interaction-contract.md  # Component behavior, motion, fallbacks, accessibility
├── checklists/
│   └── requirements.md  # Spec quality checklist (from /speckit-specify)
└── tasks.md             # Phase 2 output (/speckit-tasks, not created here)
```

### Source Code (repository root)

```text
apps/web/
├── package.json                         # + dependencies, + test scripts
├── playwright.config.ts                 # new
├── vitest.config.ts                     # new
├── e2e/                                 # new: Playwright specs (landing.*.spec.ts)
├── scripts/
│   └── prepare-landing-assets.mjs       # new: one-off crop/convert of reference rasters
├── public/
│   └── landing/                         # new: optimized images, brand mark, favicon, licence texts (fonts live in src/landing/fonts)
└── src/
    ├── app/
    │   ├── layout.tsx                   # updated: PawLink metadata, self-hosted fonts, theme color, icon
    │   ├── page.tsx                     # updated: composes the landing sections
    │   └── globals.css                  # updated: PawLink tokens, base styles, scrollbar
    ├── landing/                         # new: presentation-only feature folder
    │   ├── content/                     # typed static content (pets, journeys, faq, capabilities, story, matching, nav)
    │   ├── components/                  # section components (server) and small client islands
    │   ├── motion/                      # animation setup, hero scene, capability detection
    │   ├── fonts/                       # Nunito files loaded by the framework's local font loader (the page is in Vietnamese)
    │   ├── lib/                         # pure helpers (pet filtering, text normalization)
    │   └── styles/                      # section styles
    ├── modules/                         # unchanged: bounded contexts; not imported by landing
    └── shared/                          # unchanged
```

**Structure Decision**: The page is a presentation-only feature inside the existing single app. A dedicated `src/landing/` folder keeps illustrative content and UI out of `src/modules/*` and `src/shared/*`, because it is neither a bounded context nor business-agnostic shared code. The App Router entry (`page.tsx`) stays thin and only composes sections. Executable tests live in `apps/web` (unit beside the code under `src/landing/**`, end-to-end under `e2e/`). The test-case matrix derived from the spec's acceptance scenarios is kept with the feature artifacts under `src/specs/001-landing-page-prototype/` during the tasks phase, per the repository rule that generated Spec Kit tests stay with their feature.

## Delivery Notes

- **Rendering split**: sections are server components. Client islands are: `SiteHeader` (menu, scroll-spy, progress bar), `PetShowcase` (filter, search, dialog), `JourneyChooser` and `PrototypeNotice` (dialogs), `MotionLayer` (GSAP), and `HeroScene` (Three.js, dynamically imported with SSR off). The FAQ uses native disclosure elements, so it needs no script.
- **No-flash reveals**: initial hidden states for scroll reveals are applied by the motion layer when it starts, not by static CSS. Without scripting or when animation fails, content simply stays visible.
- **Reduced motion (FR-034, team decision on T092)**: the reading-progress bar and the journey rail and current-step marker are informational indicators. They keep tracking the scroll position under reduced motion and update directly, with no easing, smoothing, interpolation, or transitions. Decorative motion (reveals, scroll-scrubbed effects, parallax, pointer-follow, marquee, 3D scene) is disabled.
- **Dialogs**: native `<dialog>` opened modally, which gives focus containment and Escape handling. Focus return and background scroll lock are handled explicitly.
- **Reference clean-up**: the old wordmark, mascot names, "Explore App", health/care bento, community section, social buttons, saving pets, star ratings, and brand-guide link are not carried over. The reference's store of saved pets in local storage is dropped.
- **Risks tracked in research.md**: transparency quality of the clay sprite sheet on pastel surfaces; font file mapping from the reference; hero image weight; frame rate on low-end phones; and the package license text for GSAP.

## Complexity Tracking

> Filled because the plan adds dependencies that the constitution asks to be justified and reviewed.

| Addition | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| `three` + `@types/three` | The spec requires an ambient 3D scene (FR-029); the requester explicitly allowed it. | CSS 3D transforms cannot give lit, depth-sorted clay-style objects. A pre-rendered video or sprite would not respond to the pointer or scroll and would add weight. |
| `gsap` | Scroll-linked, reversible, staggered reveals, scrubbed progress, and reduced-motion branching (FR-021, FR-030–FR-034) with predictable cleanup. | CSS-only scroll-driven animation is not yet consistent across the target browsers and offers no reversible staggering or timeline control. Hand-written IntersectionObserver code would re-implement ScrollTrigger poorly. |
| `vitest` | Fast checks of pure logic and content guards (step order, forbidden terms, brand guard, filter behavior). | Running everything through the browser is slow for logic that has no DOM. |
| `@playwright/test` + `@axe-core/playwright` | Acceptance checks need a real browser: responsive widths, keyboard flow, reduced motion, no-WebGL fallback, contrast, console cleanliness. | Manual checking only cannot be repeated or reported as evidence. |
| `typescript-eslint@8.72.1` + `typescript@6.0.3` (dev, `packages/eslint-config` only) | The shared lint config needs a TypeScript-aware parser and unused-vars rule (T093, approved by the team); the core rules gave false positives on type names. typescript-eslint rejects the repo's TypeScript 7.0.2, so 6.0.3 is pinned in that package for linting only; `tsc` still runs on 7.0.2. Remove it once typescript-eslint supports TypeScript 7. | Keeping the app-level rule overrides would leave `packages/ui` failing and would not give a TypeScript-aware unused-vars rule. |
| `sharp` (dev only) | One-off crop and conversion of 2 MB reference rasters into light, individually addressable images (SC-007). | Shipping the original sprite sheets would blow the load budget and block the image pipeline. |
