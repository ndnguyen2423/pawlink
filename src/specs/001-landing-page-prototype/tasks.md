---

description: "Task list for the PawLink landing page prototype (PAW-23)"
---

# Tasks: PawLink Landing Page Prototype (PA2 Demo)

**Input**: Design documents from `src/specs/001-landing-page-prototype/` (plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md)

**Prerequisites**: plan.md, spec.md. The team accepted the plan on 2026-11-04, and the branch `feature/PAW-23-landing-page-prototype` exists.

**Tests**: Included. Spec Kit's rules and AGENTS.md require checks derived from the acceptance scenarios, and the plan chose Vitest (pure logic and content guards) and Playwright with axe (browser behavior). Write each story's tests first and confirm they fail before the implementation.

**Organization**: Tasks are grouped by user story. All paths are relative to the repository root (`/Users/Mac/Downloads/Study/pawlink`). Spec artifacts stay under `src/specs/001-landing-page-prototype/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: User story the task serves (US1 to US7); none for Setup, Foundational, and Polish
- FR, SC, and CHK references point to `spec.md` and `checklists/landing-quality.md`

## Notes for the implementer

- **Where code goes**: `apps/web/src/landing/` (presentation only). Do not import from `apps/web/src/modules/*`, and no module may import from `landing`. The landing folder holds no business rules.
- **Fonts**: `next/font/local` loads files from the source tree, so the font files go in `apps/web/src/landing/fonts/`. Only the licence texts go to `apps/web/public/landing/licenses/`. This differs slightly from plan.md's `public/landing` layout, and no behavior changes.
- **Dependencies**: Install only what plan.md lists. Pin exact versions (no `^`), like the rest of the repo.
- **No `dangerouslySetInnerHTML`, no network calls, no storage** (plan Constraints, FR-041, FR-042).
- **Markdown**: never run Prettier or format on `.md` files.
- **Editing location**: start Claude Code from `src/` and use `claude --add-dir ..` so `apps/web` and `docs/` are editable (see `CLAUDE.md`).
- **Reported results**: record only checks that were actually run.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Dependencies, tooling, and prepared assets.

- [x] T001 Confirm the process gates and record them in `src/specs/001-landing-page-prototype/checklists/landing-quality.md` notes: PAW-23 has exactly one assignee, the branch is `feature/PAW-23-landing-page-prototype`, and the new dependencies are approved (plan.md, Complexity Tracking). This is a manual confirmation; do not invent names or dates. Also hold the requirements-quality review: a reviewer goes through `src/specs/001-landing-page-prototype/checklists/landing-quality.md` after the spec edits for FR-037, FR-008, SC-001 to SC-003, and SC-008, ticks the items that are satisfied, and records any accepted gap next to the item. Implementation starts only after this review.
- [X] T002 Add the pinned dependencies to `apps/web/package.json`: `three@0.187.0`, `gsap@3.15.0`, `@gsap/react@2.1.2`; devDependencies `@types/three@0.187.0`, `vitest@5.1.0`, `@playwright/test@1.64.1`, `@axe-core/playwright@4.14.0`, `sharp` (latest stable at install time, exact-pinned). Run `pnpm install` from the root and commit the lockfile change.
- [X] T003 [P] Create `apps/web/vitest.config.ts` for pure TypeScript tests (`src/**/*.test.ts`, node environment, path alias matching `tsconfig.json`).
- [X] T004 [P] Create `apps/web/playwright.config.ts`: run against the production build served locally, projects for Chromium (full suite), WebKit and Firefox (smoke), viewport presets for 360, 390, 768, 1024, and 1440 px widths, and a reduced-motion variant.
- [X] T005 Add scripts to `apps/web/package.json` (`test` for Vitest, `test:e2e` for Playwright) and register matching tasks in `turbo.json`; add root scripts `test` and `test:e2e` in `package.json` that run them through Turbo. Add `playwright-report/` and `test-results/` to `apps/web/.gitignore`.
- [X] T006 Write `apps/web/scripts/prepare-landing-assets.mjs` (uses `sharp`). Input: `~/Downloads/File/Milo-Miu/milo-miu/assets/`. It must: (a) convert `mascots.png` to a hero image with a pale-blush background kept as is; (b) crop the 3×3 grid of `clay-transparent.png` into nine named transparent images (dog, cat, kitten, puppy, paw, accessories, house, heart, bowl). Write the four animals (dog, cat, kitten, puppy) as pet illustrations for the showcase, and the paw, heart, house, bowl, and accessories as journey and section art; (c) trim and resize `phu-quoc-dog.png`, `bac-ha-dog.png`, `vietnamese-calico-cat.png`, `vietnamese-tabby-cat.png` (each 1254×1254 RGBA) to the displayed sizes; (d) convert the two story images; (e) clean the semi-transparent red and yellow fringe pixels around the edges of every transparent image (research R6) by thresholding low alpha and defringing; (f) output WebP with alpha into `apps/web/public/landing/images/`. Do not read or copy `pets.png`. Take the input folder from a `--input <dir>` argument or the `LANDING_ASSET_SRC` environment variable, and fail with a clear message if it is missing. Write `apps/web/public/landing/images/sources.json` with each source file name and its SHA-256.
- [X] T007 Run the asset script from T006. Inspect every transparent output on cream, pink, lavender, and mint surfaces at 1× and 2×, and record the result (clean, or what was changed) in `src/specs/001-landing-page-prototype/research.md` under R6. If the fringes cannot be removed, fall back as described in R6. Commit `apps/web/public/landing/images/*`.
- [X] T008 [P] Copy the Nunito (400, 600, 700, 800, 900) and DM Sans (400, 500, 600, 700) TTF files into `apps/web/src/landing/fonts/` with clear names, using the weight mapping in the reference `assets/fonts.css`; copy `LICENSE-Nunito.txt` and `LICENSE-DM-Sans.txt` to `apps/web/public/landing/licenses/` (FR-003). Check that the files contain Vietnamese diacritics (for example "Phú Quốc", "Bắc Hà"); if they do not, record that in `research.md` R6 and plan the fallback in T016.
- [X] T009 [P] Create the PawLink brand assets in `apps/web/public/landing/brand/`: `wordmark.svg` (outlined text "pawlink", no font dependency; paw-and-heart mark from the reference `brand-mark.svg`), `wordmark-reversed.svg`, `mark.svg`, and `favicon.svg`. No "milo", "miu", or "&" wordmark remains (FR-001, FR-002).

**Checkpoint**: Dependencies installed, assets and fonts in place and visually checked.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tokens, layout, types, and shared building blocks that every story uses.

**CRITICAL**: No story work starts before this phase is complete.

- [X] T010 [P] Define the content types in `apps/web/src/landing/content/types.ts` from `data-model.md`. Quote constraints verbatim in code comments: pet `species` is `dog` or `cat`; `size` is `small`, `medium`, or `large`; `sex` is `female` or `male`; `traits` is "1 to 3 strings"; the collection "holds 4 to 8 items and includes at least one dog and one cat"; and "There is no status field" and "no applicant, count, or favorite field" on `IllustrativePet`. Include `IllustrativeShelter`, `JourneyStep`, `Journey`, `Capability`, `MatchingExample`, `FaqItem` (topic enum), `IllustrativeStory`, `PrototypeNotice` (`actionKey`: `sign-in`, `register`, `apply`, `intake-request`, `contact-shelter`, `schedule-visit`), and navigation types.
- [X] T011 [P] Write the brand and forbidden-term guard helper in `apps/web/src/landing/lib/guards.ts`: functions that scan strings for the old brand and mascot names (case-insensitive variants, including its domain), and for the forbidden-content list in `contracts/page-contract.md`. Add `apps/web/src/landing/lib/guards.test.ts` with positive and negative cases (SC-005).
- [X] T012 [P] Create PawLink design tokens and base styles in `apps/web/src/app/globals.css` (replace the scaffold welcome styles): palette from the reference `design-tokens.json` renamed for PawLink, spacing, radius, shadows, focus ring, high-contrast text and button pairs (FR-004), `skip` link, `sr-only`, content width cap with edge-to-edge backgrounds, and `scroll-behavior: smooth` that switches off under reduced motion. Minimum body text 16 px and no text below 12 px (CHK014).
- [X] T013 Update `apps/web/src/app/layout.tsx`: load the fonts from T008 with `next/font/local` (with a system sans fallback), set PawLink title and description that say "prototype", theme color `#FFF9F8`, favicon from T009, `lang="en"` (FR-001, plan R13).
- [X] T014 [P] Create `apps/web/src/landing/components/ModalDialog.tsx` (client): wraps native `<dialog>` opened with `showModal()`; accessible title; one dialog open at a time; Escape, close control, and backdrop close it; focus returns to the trigger; page scroll locked while open (interaction-contract, FR-038).
- [X] T015 [P] Create `apps/web/src/landing/components/IllustrativeLabel.tsx` (visible, readable label component) and `apps/web/src/landing/components/SectionHeading.tsx` (eyebrow, heading, intro, anchor id, `tabindex="-1"` section target) (FR-043, SC-006).
- [X] T016 Create the prototype notice: `apps/web/src/landing/content/notices.ts` (one entry per `actionKey` with `realStep`, `message` saying the step is "not available in this demo", and for `apply` the next steps: shelter review, mandatory visit, handover confirmed by the shelter), `apps/web/src/landing/components/PrototypeNoticeProvider.tsx` (client context with an `openNotice(actionKey)` function and one shared `ModalDialog` with no inputs), and `apps/web/src/landing/content/notices.test.ts` for the content map (FR-012, FR-042). If T008 found missing Vietnamese glyphs, add the font fallback for words with diacritics in `globals.css`.
- [X] T017 [P] Create `apps/web/src/landing/motion/capabilities.ts`: pure helpers that report reduced-motion preference, WebGL availability (throwaway context), and pointer-device presence, each safe on the server; add `apps/web/src/landing/motion/capabilities.test.ts` with injected fake environment objects (FR-034, FR-035).

**Checkpoint**: Foundation ready. Stories can start.

---

## Phase 3: User Story 1 - Understand PawLink and choose a path (Priority: P1) MVP

**Goal**: A first-time visitor sees what PawLink is, has working navigation, and can choose the adoption or the intake path. This also delivers the page shell, header, hero, ribbon, capabilities overview, final call to action, and footer.

**Independent Test**: Open `/` at 1440 px and at 390 px. The first screen shows the PawLink logo, headline, supporting sentence, "Find a pet", and "Rehome or report a found animal". Each action, the header links, and the journey chooser lead to the right anchors. No old brand name appears anywhere (spec US1; SC-001, SC-002, SC-005).

### Tests for User Story 1 (write first, confirm they fail)

- [X] T018 [P] [US1] Content test `apps/web/src/landing/content/capabilities.test.ts`: exactly the seven approved capability titles from `data-model.md`, and no forbidden term (FR-022, FR-023).
- [X] T019 [P] [US1] End-to-end test `apps/web/e2e/us1-landing-shell.spec.ts`: first-screen content at 1440 px; "Find a pet" scrolls to `#pets` and "Rehome or report a found animal" to `#intake`; the header links; the chooser has exactly two options leading to `#adoption` and `#intake`; Sign in and Register open a prototype notice with no input; no old brand name in visible text, title, alt text, or links; footer has no social links and includes the `.example` address and the prototype disclaimer (US1 scenarios 1 to 5; FR-006, FR-009, FR-011).

### Implementation for User Story 1

- [X] T020 [P] [US1] Content in `apps/web/src/landing/content/nav.ts` (header links to `pets`, `adoption` as "How it works", `matching`, `faq`) and `apps/web/src/landing/content/capabilities.ts` (seven approved capabilities with one-sentence summaries; no forbidden terms).
- [X] T021 [US1] Create `apps/web/src/landing/components/SiteHeader.tsx` (client; depends on T025 and T028): sticky header with logo (returns to top), nav links, Sign in, Register (both open the notice from T016), "Start your journey" (opens the chooser), scroll-spy through IntersectionObserver setting `aria-current="true"` (when the page bottom is reached, the last section that entered view stays highlighted), and below 1024 px a menu toggle with expanded state, closing on link, Escape, or close control, and returning focus (FR-006 to FR-008). Styles in `apps/web/src/landing/styles/header.css`.
- [X] T022 [P] [US1] Create `apps/web/src/landing/components/Hero.tsx` (server): purpose statement, primary and secondary actions, the optimized mascot image through `next/image` with `priority` and reserved dimensions, alt text using PawLink naming (no mascot names), a reserved box for the later 3D layer, and a static fallback layout. Styles in `apps/web/src/landing/styles/hero.css` (FR-010).
- [X] T023 [P] [US1] Create `apps/web/src/landing/components/ValueRibbon.tsx` (server): value phrases as a static, wrapped list with the sequence duplicated and the duplicate `aria-hidden`; styles in `apps/web/src/landing/styles/ribbon.css`. Marquee motion comes in US6 (FR-031).
- [X] T024 [P] [US1] Create `apps/web/src/landing/components/CapabilitiesSection.tsx` (server) with `id="capabilities"`, using the content from T020 and clay illustrations from `apps/web/public/landing/images/` (FR-022). Use only the non-animal sheet art (paw, heart, house, bowl, accessories) here and in journeys, so no animal appears both as a pet and as decoration. Styles in `apps/web/src/landing/styles/sections.css`.
- [X] T025 [US1] Create `apps/web/src/landing/components/JourneyChooser.tsx` (client) and its open function through a small context in `apps/web/src/landing/components/JourneyChooserProvider.tsx`: a `ModalDialog` with exactly two options, "I want to adopt" (to `#adoption`) and "I need a shelter to take in an animal" (to `#intake`); choosing one closes the dialog and moves focus to the target section (FR-011, FR-033).
- [X] T026 [P] [US1] Create `apps/web/src/landing/components/FinalCta.tsx` (server section, `id="start"`) with the adopt or rehome choice that opens the chooser, decorated with paw, heart, and house art rather than the animals used as pets, and `apps/web/src/landing/components/SiteFooter.tsx` (section links, tagline, `.example` contact, the disclaimer text "PawLink PA2 prototype — all pets, shelters, stories, and quotes are illustrative", current year, no social links) (FR-009, FR-011).
- [X] T027 [US1] Compose the page in `apps/web/src/app/page.tsx` in the order from `contracts/page-contract.md`: providers, skip link, header, `<main id="main">` with Hero, ValueRibbon, a placeholder region for the sections that later stories add (pets, journeys, matching, story, FAQ), CapabilitiesSection, FinalCta, then footer. Keep the route a thin composition (plan Structure Decision). Later stories insert their section here in order.
- [X] T028 [US1] Add in-page navigation behavior in `apps/web/src/landing/components/SectionFocus.tsx` (client): on a hash link click or a deep link, move keyboard focus to the target section with `preventScroll`, honoring `scroll-margin-top` for the sticky header (FR-033). Use it from T021 and T025.
- [X] T029 [US1] Run the T018 and T019 tests and fix failures. Record the real outcome.

**Checkpoint**: US1 works on its own. This is the MVP.

---

## Phase 4: User Story 2 - Browse illustrative pets (Priority: P1)

**Goal**: A visitor filters, searches, and opens illustrative pet profiles, and sees a prototype notice when applying.

**Independent Test**: Use only the showcase. Choose Cats, search a non-match, open and close a profile with the mouse and the keyboard, activate "Apply to adopt", and confirm counts, empty state, and labels (spec US2; FR-013 to FR-018).

### Tests for User Story 2 (write first)

- [X] T030 [P] [US2] Unit test `apps/web/src/landing/lib/filter-pets.test.ts`: species filter (All, Dogs, Cats); search by name, breed, or area; case-insensitive; trimmed input; only spaces returns the filtered list; markup-like text is treated as plain text; very long input does not throw (CHK028).
- [X] T031 [P] [US2] Content test `apps/web/src/landing/content/pets.test.ts`: the collection "holds 4 to 8 items and includes at least one dog and one cat" (this feature ships exactly 8: 4 dogs and 4 cats, and the test fails if the count changes without a spec update); no two pets share an illustration; each pet has "1 to 3" traits; fields use the allowed values; every `shelterId` resolves; there is no status, applicant count, or favorite field; no text mentions On Hold, Adopted, Not Ready, or Waitlisted; every portrait has alt text (FR-013, FR-017, FR-018).
- [X] T032 [P] [US2] End-to-end test `apps/web/e2e/us2-pet-showcase.spec.ts`: filter Cats shows only cats and the live region announces the count; a non-matching search shows the empty state; "Meet [name]" opens a dialog with all profile fields and the "Illustrative profile" label; Escape closes it and focus returns to the opener; "Apply to adopt" shows the prototype notice with the approved next steps and no inputs; no save, favorite, or share control exists (US2 scenarios 1 to 6).

### Implementation for User Story 2

- [X] T033 [P] [US2] Create `apps/web/src/landing/content/shelters.ts`: two fictional shelters, each with `id`, `name`, generic `area`, and a `policySummary` of one or two sentences matching the approved flow (application, mandatory visit, handover confirmed by the shelter).
- [X] T034 [P] [US2] Create `apps/web/src/landing/content/pets.ts`: eight illustrative pets (4 dogs, 4 cats). Four use the supplied clay illustrations: a Phú Quốc Ridgeback-inspired dog, a Bắc Hà mountain dog-inspired dog, a calico cat, and a tabby cat. Four use animals cropped from the clay sheet: the golden dog with a pink bandana, the cream cat with a lavender collar, the kitten with yarn, and the puppy with a pink bandana. Use fictional names, approximate ages, sizes, and generic fictional areas. Describe breeds as "inspired" or by coat pattern, as the asset README does. Each has 1 to 3 recorded traits and, where relevant, `unknownAttributes`. Alt text names the animal and its look and uses no old brand or mascot name (FR-013, FR-043).
- [X] T035 [P] [US2] Create `apps/web/src/landing/lib/filter-pets.ts` (pure function: species filter plus normalized search over name, breed, and area).
- [X] T036 [US2] Create `apps/web/src/landing/components/PetCard.tsx` (server-safe) and `apps/web/src/landing/components/PetDialog.tsx` (client, uses `ModalDialog`): pastel card backdrop, image through `next/image` with reserved dimensions, "Meet [name]" control with accessible name, dialog showing name, species, breed, age, size, sex as text, traits, unknown attributes as "not recorded yet", illustrative shelter summary, "Illustrative profile" label, and an "Apply to adopt" control that opens the notice from T016 (closing the profile first and restoring focus afterward, CHK008).
- [X] T037 [US2] Create `apps/web/src/landing/components/PetShowcase.tsx` (client; section `id="pets"`): "Illustrative profiles" label, filter group with pressed state, search input with label, live region for the result count, empty state with guidance, grid of cards, no save, favorite, or share controls. Styles in `apps/web/src/landing/styles/pets.css`; touch targets at least 44 × 44 px (FR-014 to FR-018, FR-040).
- [X] T038 [US2] Insert `PetShowcase` into `apps/web/src/app/page.tsx` after the ribbon.
- [X] T039 [US2] Run T030 to T032 and fix failures. Record the real outcome.

**Checkpoint**: US1 and US2 work independently.

---

## Phase 5: User Story 3 - Learn how adoption and intake work (Priority: P1)

**Goal**: Two journeys that match the approved workflows step by step, with the required statements.

**Independent Test**: Compare each step label and caption with `docs/requirements/Luồng Đồ Án.md`; the order and the required statements are present (spec US3; FR-019 to FR-021; SC-004).

### Tests for User Story 3 (write first)

- [X] T040 [P] [US3] Content test `apps/web/src/landing/content/journeys.test.ts`: the adoption titles in exactly this order: "Discover a pet", "Sign in and apply", "Shelter reviews your application", "Mandatory meet-and-greet visit", "Arrange handover", "Shelter confirms the handover and the adoption is complete"; the intake titles in exactly this order: "Sign in and submit a request", "Shelter reviews it", "Accepted for handover", "Agree on a drop-off time", "You bring the animal to the shelter", "Shelter confirms it received the animal"; each `order` is sequential from 1 with no gaps; required statements are present (approval to visit is not approval to adopt; visit is mandatory; completion only after the shelter confirms the real handover; withdrawal before completion; cancelled or missed appointment does not by itself end an application; Owner Surrender and Found Animal named; acceptance is not receipt; submitter brings the animal and there is no pick-up; pet record only after confirmed receipt; a finder is not presumed to be the owner) (FR-019, FR-020).
- [X] T041 [P] [US3] End-to-end test `apps/web/e2e/us3-journeys.spec.ts`: both journeys render six steps in order in the page; statements are visible; with motion disabled every step is visible; the progress rail exists for each journey (the current-step marker is asserted in T057, once the motion layer exists) (US3 scenarios 1 to 5).

### Implementation for User Story 3

- [X] T042 [P] [US3] Create `apps/web/src/landing/content/journeys.ts` with both journeys, titles exactly as in T040, short bodies, and the required statements as separate visible notes (FR-019, FR-020).
- [X] T043 [US3] Create `apps/web/src/landing/components/JourneySection.tsx` (server): one reusable section for a journey, with ordered list markup, step numbers, clay art with alt text or decorative hiding, a progress rail element (static position until US6), and the notes. Sections `id="adoption"` and `id="intake"`; headings use `SectionHeading`. Styles in `apps/web/src/landing/styles/journeys.css`.
- [X] T044 [US3] Insert both journey sections into `apps/web/src/app/page.tsx` after the showcase.
- [X] T045 [US3] Run T040 and T041 and fix failures. Record the real outcome.

**Checkpoint**: US1 to US3 work independently.

---

## Phase 6: User Story 4 - Preview AI-assisted matching responsibly (Priority: P2)

**Goal**: A static, labeled example of AI Matching that shows an unknown attribute and the limits.

**Independent Test**: View the section and confirm the example request, interpreted criteria, suggestion, unknown attribute, limits, and illustrative label, with no input field (spec US4; FR-024 to FR-026).

### Tests for User Story 4 (write first)

- [X] T046 [P] [US4] Content test `apps/web/src/landing/content/matching.test.ts`: the suggestion refers to an existing `IllustrativePet`; the explanation uses only facts recorded for that pet; at least one unknown fact; the limits mention no approval or rejection, available pets only, and shelter decisions; the example request contains no personal data (FR-024, FR-025).
- [X] T047 [P] [US4] End-to-end test `apps/web/e2e/us4-matching.spec.ts`: the section shows the "illustrative preview" label, the criteria split into required and preference, an unknown attribute reading "not recorded yet", the limits statement, and no input, textarea, or form (US4 scenarios 1 to 4).

### Implementation for User Story 4

- [X] T048 [P] [US4] Create `apps/web/src/landing/content/matching.ts` from the baseline example ("I live in an apartment and prefer a calm dog that doesn't need much daily exercise"), with interpreted criteria, one suggestion tied to a dog from `pets.ts`, `knownFacts`, `unknownFacts` (for example "Energy level: not recorded yet"), and `limits`.
- [X] T049 [US4] Create `apps/web/src/landing/components/MatchingPreview.tsx` (server; section `id="matching"`) with the illustrative label, example, criteria chips, suggestion card, unknown-attribute note, and limits panel. No input of any kind. Styles in `apps/web/src/landing/styles/sections.css`.
- [X] T050 [US4] Insert it into `apps/web/src/app/page.tsx` after the capabilities section. Run T046 and T047, fix failures, and record the real outcome.

**Checkpoint**: US4 works independently.

---

## Phase 7: User Story 5 - Adoption Guidance and FAQs (Priority: P2)

**Goal**: At least six expandable FAQ items and the disclaimer. FR-027 (illustrative story) has no dedicated user story; it is delivered here as trust content.

**Independent Test**: Expand and collapse each item with the mouse and keyboard; answers match the approved requirements (spec US5; FR-027, FR-028).

### Tests for User Story 5 (write first)

- [X] T051 [P] [US5] Content test `apps/web/src/landing/content/faq.test.ts`: at least six items; every topic (adoption steps, what to prepare, mandatory visit, tracking, withdrawing, intake preparation) is covered; the disclaimer string exists; no forbidden term. Add `apps/web/src/landing/content/story.test.ts`: each story has the label "Illustrative story", no rating or review count, and one or two stories in total (FR-027).
- [X] T052 [P] [US5] End-to-end test `apps/web/e2e/us5-faq-story.spec.ts`: items toggle with click, Enter, and Space with the expanded state exposed; the disclaimer is visible; the story is labeled and has no stars (US5 scenarios 1 to 3).

### Implementation for User Story 5

- [X] T053 [P] [US5] Create `apps/web/src/landing/content/faq.ts` (six or more items with answers drawn from baseline sections 3, 5, 9) and `apps/web/src/landing/content/story.ts` (one or two fictional stories using the converted story images, with a byline and the "Illustrative story" label; no ratings).
- [X] T054 [P] [US5] Create `apps/web/src/landing/components/FaqSection.tsx` (server; native `<details>` and `<summary>`; section `id="faq"`; disclaimer note) and `apps/web/src/landing/components/StorySection.tsx` (server; section `id="stories"`, the label shown beside the image). Styles in `apps/web/src/landing/styles/sections.css`.
- [X] T055 [US5] Insert the story and FAQ sections into `apps/web/src/app/page.tsx` before the final call to action. Run T051 and T052, fix failures, and record the real outcome.

**Checkpoint**: All content stories (US1 to US5) work.

---

## Phase 8: User Story 6 - A polished, motion-rich experience (Priority: P2)

**Goal**: Scroll reveals, journey progress, reading-progress bar, marquee, branded scrollbar, and the ambient 3D hero layer, each with graceful fallbacks.

**Independent Test**: Scroll the whole page with motion enabled, then with reduced motion, then without WebGL, then without scripting. All content stays readable and usable in all four cases (spec US6; FR-029 to FR-036; SC-011).

### Tests for User Story 6 (write first)

- [X] T056 [P] [US6] Unit test `apps/web/src/landing/motion/scene/watchdog.test.ts` for the frame-time state machine: normal, lowered pixel ratio, fewer objects, stopped (static fallback), and no flip-flopping. Also add `apps/web/src/landing/motion/scene/limits.test.ts`, which asserts that the exported constants in `apps/web/src/landing/motion/scene/limits.ts` equal the FR-029 limits (20 px drift, 8 s minimum drift cycle, 20 s per full rotation, 24 px pointer shift, 40 px scroll shift).
- [X] T057 [P] [US6] End-to-end test `apps/web/e2e/us6-motion.spec.ts`: with motion on, the reading-progress bar value changes while scrolling and reveals happen without hiding content permanently; the scrollbar styling rule is applied; with reduced motion the marquee, parallax, and 3D canvas are absent and the static hero art is shown; with WebGL disabled the hero shows static art with no error text and no layout shift; with scripting disabled all sections are visible in reading order; in-page navigation moves focus to the target section (US6 scenarios 1 to 6).

### Implementation for User Story 6

- [X] T058 [P] [US6] Create `apps/web/src/landing/motion/scene/shapes.ts`: procedural geometry factories for a heart (extruded shape), a paw (spheres for pads), and a four-point sparkle, with a soft matte "clay" physical material in PawLink pastel colors.
- [X] T059 [P] [US6] Create `apps/web/src/landing/motion/scene/watchdog.ts`: pure frame-time monitor that lowers pixel ratio, then reduces object count, then reports "stop" (R5 guards).
- [X] T060 [US6] Create `apps/web/src/landing/motion/scene/build-scene.ts`: transparent-background scene with about a dozen drifting objects, hemisphere and directional light, slow idle drift and rotation, pointer parallax (pointer devices only) and a small scroll-based offset (limits from FR-029 read from the constants in `scene/limits.ts`, which you also create here: 20 px drift, 8 s minimum drift cycle, 20 s per full rotation, 24 px pointer shift, 40 px scroll shift; CHK012). Depends on T058 and T059.
- [X] T061 [US6] Create `apps/web/src/landing/motion/HeroScene.tsx` (client, dynamically imported with SSR off after first paint): mounts only when motion is allowed and WebGL is available (T017); pauses off-screen and when the tab is hidden; handles context loss by removing the canvas and showing the static art; never throws visibly. The canvas is `aria-hidden`. Mount it inside the reserved box from T022.
- [X] T062 [P] [US6] Create `apps/web/src/landing/motion/MotionLayer.tsx` (client) using `gsap`, `ScrollTrigger`, and `useGSAP`, with `gsap.matchMedia` so the full set runs only under `(prefers-reduced-motion: no-preference)` and reverts when the preference changes (CHK005). Reveals use `play none none reverse`, stagger, easing, at most 1 s per element, and animate only transform and opacity; initial hidden states are applied by this layer, never by static CSS (FR-030, FR-036).
- [X] T063 [US6] Add journey progress scrubbing in `apps/web/src/landing/motion/journey-progress.ts` (progress rail and current-step marker for both journeys; no pinning) and the reading-progress bar in `apps/web/src/landing/components/ReadingProgress.tsx` (fixed thin bar; still updates under reduced motion) (FR-021, FR-032).
- [X] T064 [P] [US6] Add the CSS marquee for the value ribbon in `apps/web/src/landing/styles/ribbon.css`: keyframes only inside the no-preference media query; paused on hover and focus-within; static wrapped layout otherwise (CHK017).
- [X] T065 [P] [US6] Add the branded scrollbar in `apps/web/src/app/globals.css`: `scrollbar-color` and `scrollbar-width`, plus WebKit pseudo-elements for a rounded berry-rose thumb on a milk-pink track with a hover state; unsupported browsers keep the native bar (FR-032, CHK030).
- [X] T066 [US6] Wire `MotionLayer`, `ReadingProgress`, and `HeroScene` into `apps/web/src/app/page.tsx` and the hero; mark decorative layers `aria-hidden` (FR-039).
- [X] T067 [US6] Run T056 and T057 and fix failures. Record the real outcome, including any frame-rate observation with the device named.

**Checkpoint**: Motion works, and every fallback is exercised.

---

## Phase 9: User Story 7 - Comfortable on any screen and with assistive technology (Priority: P3)

**Goal**: Verify and tighten responsive layout, keyboard use, and accessibility across the whole page.

**Independent Test**: Load at 360, 390, 768, 1024, and 1440 px; finish the main flows with the keyboard only; run axe (spec US7; SC-009, SC-010, SC-012).

### Tests for User Story 7 (write first)

- [X] T068 [P] [US7] End-to-end test `apps/web/e2e/us7-responsive.spec.ts`: no horizontal overflow at 360, 390, 768, 1024, and 1440 px; no clipped text in key blocks; layouts match FR-037 at 767, 768, 1023, and 1024 px (stacked hero and two pet cards per row below 1024 px, two-column hero and four pet cards per row from 1024 px); the menu is collapsed at 1023 px and inline at 1024 px (CHK001, CHK015).
- [X] T069 [P] [US7] End-to-end test `apps/web/e2e/us7-a11y.spec.ts`: skip link is first in tab order; every interactive element shows a visible focus indicator; keyboard-only flow through menu, filters, search, pet dialog, chooser, notices, and FAQ; every dialog closes with Escape; one top-level heading and ordered section headings; landmarks present; axe reports no serious or critical violations at 360 and 1440 px; touch targets at least 44 × 44 px (SC-010, SC-012; FR-038 to FR-040; CHK032).

### Implementation for User Story 7

- [X] T070 [US7] Fix every failure from T068 and T069 in the owning style and component files under `apps/web/src/landing/` (tablet layout rules in `apps/web/src/landing/styles/*.css`, focus rings in `globals.css`, headings and landmarks in `page.tsx`). Cap content width on screens wider than 1440 px with backgrounds edge to edge (spec edge case).
- [X] T071 [US7] Verify the contrast of every text and control color pair against the thresholds (4.5:1 text, 3:1 large text and controls), including the pastel surfaces with muted text; record the pairs and ratios in `src/specs/001-landing-page-prototype/research.md` as a new section "Contrast results". Adjust tokens in `globals.css` where a pair fails.

**Checkpoint**: All user stories work together.

---

## Phase 10: Polish and Cross-Cutting Concerns

**Purpose**: Whole-page checks, evidence, and delivery.

- [X] T072 [P] Add an end-to-end scan `apps/web/e2e/guards.spec.ts` that loads the production page and runs the guards from T011 over the rendered text, title, meta tags, alt text, and link targets, and checks that every pet, shelter, story, and the matching example shows an "illustrative" label (SC-005, SC-006).
- [X] T073 [P] Remove or replace the scaffold welcome styles and text that are no longer used in `apps/web/src/app/globals.css` and `apps/web/src/app/page.tsx`, and update `apps/web/README.md` with a short "Landing page" section (what it is, how to run, where the content lives, that it is a prototype).
- [X] T074 Write the acceptance test matrix in `src/specs/001-landing-page-prototype/tests/acceptance-matrix.md` that maps each acceptance scenario and success criterion to its automated test or manual check, with a column for the real outcome and date (left blank until run). Do not fill outcomes that were not run.
- [X] T075 Run `pnpm lint`, `pnpm typecheck`, `pnpm build`, the unit tests, and the end-to-end tests from the root. Fix failures and record real outputs. Also check that the route's first-load script is at most 200 kB gzip from the build output and that the hero image served at display size is at most 200 kB, and record the real numbers.
- [x] T076 Run the scenario checklist in `quickstart.md` (scenarios 1 to 21) and record real outcomes. Measure first-screen visibility time and layout shift on the reference device from the spec's Assumptions (Mac M5, 16 GB RAM, current Chrome, or the named demo laptop) with the production build and an empty cache, and write down device, browser, version, and numbers (SC-007, SC-008).
- [x] T077 Run the small-group usability checks (SC-001, SC-002, SC-003) with a group of at least 5 viewers who have not seen the page. If fewer take part, report the real number and mark the criteria as not met. Do not invent results.
- [x] T078 Final pass: re-read the checklist items still open in `src/specs/001-landing-page-prototype/checklists/landing-quality.md`, record which gaps were accepted and why, and update the spec for any that turned out to be real. Leave checkbox state to the reviewer.
- [x] T079 Run `/speckit-analyze` on the finished artifacts and resolve its findings. Then have a different team member review the change (AGENTS.md) and open the pull request from `feature/PAW-23-landing-page-prototype` into `dev`, attaching the evidence from T075 to T077.
- [X] T080 After `/speckit-converge`, append the feature's AI usage record to `docs/AI-LOG.md` (tool, model, version, local date and time with timezone, prompts or transcript reference, affected content, student edits, validation, evidence). Mark unknown details `Unknown`. Include the provenance of the reused and newly supplied artwork, which the asset README says was made with an image-generation tool (CHK038).

---

## Dependencies and Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: no dependencies. T006 and T007 gate every task that uses images. T008 gates T013.
- **Foundational (Phase 2)**: depends on Setup. It blocks all stories.
- **US1 (Phase 3)**: depends on Foundational. It owns the page shell that later stories extend.
- **US2 to US5**: depend on Foundational and on the page shell from T027. They can be built in parallel by different people, but the edits to `apps/web/src/app/page.tsx` must be merged in order.
- **US6 (Phase 8)**: depends on the sections it animates (the hero from US1, the ribbon from US1, the journeys from US3).
- **US7 (Phase 9)**: depends on all content stories. It is a whole-page audit.
- **Polish (Phase 10)**: depends on everything.

### Story Dependencies

- US1 (P1): none beyond Foundational. Within US1, T025 and T028 come before T021.
- US2 (P1): none beyond Foundational and the T027 shell.
- US3 (P1): none beyond Foundational and the T027 shell.
- US4 (P2): uses a pet from US2's `pets.ts` for its suggestion (T048). Do T034 first.
- US5 (P2): independent.
- US6 (P2): enhances US1 and US3 output.
- US7 (P3): audits all.

### Within each story

Tests first and failing, then content, then components, then page composition, then run the tests.

### Parallel Opportunities

- Setup: T003, T004, T008, T009 in parallel after T002.
- Foundational: T010, T011, T012, T014, T015, T017 in parallel.
- US1: T018, T019 tests in parallel; T020 to T024, T026 in parallel (different files).
- US2: T030, T031, T032 together; T033, T034, T035 together.
- US3 to US5: the content and test tasks marked [P] in each phase can run at the same time.
- US6: T056, T057, T058, T059, T062, T064, T065 in parallel.
- US7: T068 and T069 in parallel.

### Parallel Example: User Story 2

```text
Task: "Unit test filter-pets in apps/web/src/landing/lib/filter-pets.test.ts"
Task: "Content test pets in apps/web/src/landing/content/pets.test.ts"
Task: "E2E test pet showcase in apps/web/e2e/us2-pet-showcase.spec.ts"

Task: "Shelters content in apps/web/src/landing/content/shelters.ts"
Task: "Pets content in apps/web/src/landing/content/pets.ts"
Task: "Filter helper in apps/web/src/landing/lib/filter-pets.ts"
```

---

## Implementation Strategy

### MVP first (User Story 1)

1. Complete Setup and Foundational.
2. Complete US1 and run T029.
3. Stop and validate: the page shell, the brand, navigation, and chooser work at desktop and mobile widths. This is already demoable.

### Incremental delivery

1. Add US2, then US3 (the P1 content). Demo after each.
2. Add US4 and US5 (P2 content).
3. Add US6 (motion). The page is complete without it, so it can be cut back if time runs short. The fallbacks are part of the story.
4. Run US7 and Polish for the final evidence.

### Suggested scope

- Minimum demo: Phases 1 to 5 (US1 to US3).
- Full PAW-23 scope: all phases.

---

## Notes

- [P] tasks touch different files and have no unfinished dependency.
- Each user story can be finished and tested on its own.
- Commit after each task or logical group, with a different team member reviewing before the merge into `dev`.
- Never edit the approved requirements, and never invent test results, minutes, or evidence.

---

## Phase 11: Prototype review changes (2026-11-04)

**Purpose**: Fix the issues found when the team reviewed the prototype: overlapping text in the profile dialog, no branded scrollbar in dialogs, and the requirement that all content be in Vietnamese.

- [X] T081 Fix the overlap in the pet profile dialog in `apps/web/src/landing/styles/pets.css` (and the same pattern in `apps/web/src/landing/styles/sections.css`): image boxes are blocks with `object-fit: contain`, so an image can never spill over the text below it.
- [X] T082 Apply the branded scrollbar to scrolling dialogs in `apps/web/src/app/globals.css` (rose thumb, pink track, hover state, track kept inside the rounded corners).
- [X] T083 Record the language change in `spec.md` (Assumptions, Clarifications, FR-032, FR-044, SC-014), `contracts/page-contract.md`, `plan.md`, and `research.md`.
- [X] T084 Switch the page font to Nunito only and remove the DM Sans files and licence (`apps/web/src/landing/fonts/`, `apps/web/public/landing/licenses/`), because the DM Sans files lack Vietnamese letters. Set `lang="vi"` and the Vietnamese title and description in `apps/web/src/app/layout.tsx`.
- [X] T085 Move all section and interface copy into `apps/web/src/landing/content/copy.ts` and `apps/web/src/landing/content/labels.ts`, and translate every component to read from them.
- [X] T086 Translate the content modules in `apps/web/src/landing/content/` (nav, capabilities, shelters, pets, journeys, matching, faq, story, notices) with the term "trạm cứu hộ" for a shelter.
- [X] T087 Add Vietnamese forbidden-term patterns to `apps/web/src/landing/lib/guards.ts` and tests in `apps/web/src/landing/lib/guards.test.ts`.
- [X] T088 Update every unit test and end-to-end spec to the Vietnamese wording (`apps/web/src/landing/**/*.test.ts`, `apps/web/e2e/*.spec.ts`).
- [X] T089 Scan the rendered page, its dialogs, and its attributes for English words, and check Vietnamese rendering and the dialog layout in screenshots (SC-014).

## Phase 12: Convergence

- [X] T090 Add a regression test in `apps/web/e2e/us7-responsive.spec.ts` (or a new `apps/web/e2e/layout-overlap.spec.ts`) that opens a pet profile dialog at 360, 390, 768, and 1440 px and asserts the photo box ends above the first fact label, the image stays inside its box, and no element's text rectangle overlaps another's; do the same for the matching-suggestion card. A reviewer found the image-over-text overlap by eye and no automated check caught it per SC-009 and Checklist CHK025 (partial)
- [X] T091 Add an end-to-end test in `apps/web/e2e/us6-motion.spec.ts` or `apps/web/e2e/us7-responsive.spec.ts` that opens `/#faq` directly and asserts the FAQ section has focus and its heading sits below the sticky header; the code in `apps/web/src/landing/components/SectionFocus.tsx` and the scroll margin exist but only click navigation is tested per Edge Cases "Deep link to a section" and quickstart scenario 20 (partial)
- [X] T092 Reduced-motion progress indicators (team decision recorded in `spec.md` Clarifications): the reading-progress bar and the journey rail and current-step marker stay live under reduced motion and update directly with scroll position, with no easing, smoothing, interpolation, or animated transitions, while decorative scroll-linked motion stays disabled. `spec.md` (FR-034, US6/AC4), `contracts/interaction-contract.md`, and `plan.md` now say this; the implementation already met it, and `apps/web/e2e/us6-motion.spec.ts` covers it per FR-034 and US6/AC4 (contradicts, resolved)
- [X] T093 Make root `pnpm lint` pass or record the team's decision: it currently fails in `packages/ui/src` (`no-undef` and `no-unused-vars` on TypeScript types) because the shared ESLint config in `packages/eslint-config/base.js` cannot resolve type names. `apps/web` only passes through its own override in `apps/web/eslint.config.js`. Fixing the shared config touches shared tooling, so get team approval first per plan R12 and quickstart "Automated checks" (partial)
- [X] T094 Add tests in `apps/web/e2e/us2-pet-showcase.spec.ts` that only one dialog is open at a time (opening a notice from a profile closes the profile) and that the page behind an open dialog does not scroll; the behavior exists in `apps/web/src/landing/components/ModalDialog.tsx` and `apps/web/src/app/globals.css` but is untested per Edge Cases "Dialogs" and Interaction Contract "Dialogs and notices" (partial)
- [X] T095 Make the footer year follow the visitor's current year (for example render it on the client or revalidate), because `apps/web/src/landing/components/SiteFooter.tsx` computes it while the page is prerendered, so it freezes at the build year per FR-009 (partial)
- [X] T096 Give the story images a soft background color while they load in `apps/web/src/landing/styles/sections.css` (the hero frame and pet cards already have one), so large illustrations show a placeholder on a slow network per Edge Cases "Slow network" (partial)
- [X] T097 Remove or justify the three prototype notices that no control opens (`intake-request`, `contact-shelter`, `schedule-visit` in `apps/web/src/landing/content/notices.ts`, and their tests in `apps/web/src/landing/content/notices.test.ts`), or add the controls that use them (done: the intake journey now has a "Gửi yêu cầu tiếp nhận" button that opens the `intake-request` notice, and the unused `contact-shelter` and `schedule-visit` notices were removed); the page has no such controls per FR-012 and `contracts/interaction-contract.md` (unrequested)
- [X] T098 Refresh the measured numbers in `src/specs/001-landing-page-prototype/tests/acceptance-matrix.md` after the Vietnamese and dialog changes: first-load script is now 183.9 kB gzip (the matrix says 181.7 kB), and the LCP, CLS, and hero-image figures were measured before those changes. Re-measure on the reference device and record the real values per SC-007, SC-008, and plan Performance Goals (partial)

## Phase 13: Convergence

- [X] T099 Measure the hero 3D scene's frame rate on the reference device (Mac M5, 16 GB, current Chrome or the named demo laptop), for example with a Playwright run that records frame times for 10 seconds, and record the real numbers in `src/specs/001-landing-page-prototype/tests/acceptance-matrix.md`; add an automated check if the frame times are stable enough. Only the watchdog's logic in `apps/web/src/landing/motion/scene/watchdog.test.ts` is tested, and the 60 fps desktop and 30 fps phone targets have no measurement per plan: Performance Goals and SC-007 "smooth scrolling" (partial)
- [X] T100 Mobile menu focus (team decision recorded in `spec.md` Clarifications, US7/AC2, and FR-008): choosing an in-page link closes the menu and moves keyboard focus to the target section (FR-033), with no focus returned to the toggle afterwards; Escape, or activating the toggle while the menu is open, closes the menu without navigating and returns focus to the toggle. Review `apps/web/src/landing/components/SectionFocus.tsx` and `apps/web/src/landing/components/SiteHeader.tsx` so closing after navigation does not steal focus, and cover all three cases in `apps/web/e2e/us7-responsive.spec.ts` per US7/AC2 and FR-033 (contradicts, resolved by the team)
- [X] T101 Replace the framework's default English 404 page with a Vietnamese one by adding `apps/web/src/app/not-found.tsx` (using `apps/web/src/landing/content/copy.ts`), with a link back to the home page, and extend the English-word scan in `apps/web/e2e/guards.spec.ts` to open an unknown URL; a visitor who mistypes the address sees "This page could not be found." per FR-044 and SC-014 (partial)
- [X] T102 Record the lint tooling added by T093 in `plan.md` (Technical Context and Complexity Tracking): `typescript-eslint@8.72.1` and `typescript@6.0.3`, pinned only in `packages/eslint-config`, with the reason (typescript-eslint rejects TypeScript 7.0) and the team's approval, because the constitution asks for new dependencies to be justified in a reviewed plan per Constitution (Technical Constraints) and plan: Complexity Tracking (partial)
- [X] T103 Add a test in `apps/web/e2e/us1-landing-shell.spec.ts` that opens the journey chooser from the final call to action and closes it with Escape, asserting focus returns to that button (the header case is covered); the interaction contract requires the same focus return from both entry points per `contracts/interaction-contract.md` "Dialogs and notices" and CHK007 (partial)

## Phase 14: Convergence

- [X] T104 Refresh the evidence in `src/specs/001-landing-page-prototype/tests/acceptance-matrix.md` to the current run: Playwright now passes 117 tests (the matrix says 105), and add rows for the mobile-menu focus rules (T100), the Vietnamese 404 page (T101), the chooser focus return from the final call to action (T103), and the frame-rate measurement already added under T099; record only results that were actually run per SC-009, SC-010, SC-014 and Checklist CHK025 (partial)
