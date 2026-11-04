# Research: PawLink Landing Page Prototype

**Date**: 2026-11-03 | **Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

All open technical questions from the plan are resolved here. The spec has no open clarification markers. Package versions were read from the npm registry on 2026-11-03. Behavior of those libraries is described from general knowledge and must be confirmed in the quickstart run.

## R1. Where the page lives

- **Decision**: The root route of `apps/web` (`src/app/page.tsx`), with feature code in `apps/web/src/landing/`.
- **Rationale**: AGENTS.md and the constitution fix one full-stack app and forbid extra apps. The scaffold's welcome page at `/` is a placeholder that the landing page replaces. The landing page is not a bounded context, so it must not sit inside `src/modules`. It is not business-agnostic, so it does not belong in `src/shared` either.
- **Alternatives**: A standalone static demo outside the app (rejected: second deliverable, no pnpm/turbo checks); placing code in `packages/ui` (rejected: shared UI is for reuse across apps, and this is single-use); a `/landing` sub-route (rejected: the spec describes the landing page as the page itself, and the scaffold page has no value to keep at `/`).

## R2. Rendering model

- **Decision**: Server-render all content. Add small client islands only for interactions.
- **Rationale**: FR-036 requires all content to be visible and readable if scripting or animation does not run. Server rendering also helps first paint (SC-007) and removes layout shift.
- **Alternatives**: A fully client-rendered page (rejected: blank page without scripting, worse load time).

## R3. Scroll behavior and smooth scrolling

- **Decision**: Use native smooth scrolling for in-page navigation (CSS scroll behavior, switched off under reduced motion), CSS scroll margin for the sticky header offset, and a small handler that moves focus to the target section. Do not add a smooth-scroll library.
- **Rationale**: The spec forbids taking over native scroll speed or direction (FR-030). Libraries that virtualize scroll replace the user's scroll physics and can harm accessibility and touch scrolling. Native behavior satisfies FR-033 with no dependency.
- **Alternatives**: A virtual smooth-scroll library (rejected: scroll-jacking risk and extra dependency); pinning long sections for storytelling (rejected: hijacks scroll).

## R4. Animation engine

- **Decision**: GSAP 3.15.0 with ScrollTrigger, loaded lazily after first paint. (`@gsap/react` was dropped during implementation; plain `gsap.matchMedia` cleanup is enough.) Reveal state comes from an IntersectionObserver that decides each element's state from its latest position, because ScrollTrigger batch callbacks could run out of order when a visitor jumped away and back within 100 ms. Use `gsap.matchMedia` to run the full motion set only under `(prefers-reduced-motion: no-preference)`. Under reduce, use opacity-only or instant states and keep the progress bar updating without motion.
- **Rationale**: The requester allowed it. ScrollTrigger gives reversible reveals (`play none none reverse`), scrubbed progress (journey progress line, reading-progress bar), and staggered timelines. `matchMedia` cleanly reverts everything when the preference changes.
- **License**: npm reports the "Standard 'no charge' license" (`https://gsap.com/standard-license`). Record this in the dependency review. It is free to use for this prototype, but it is not an OSI license, so the team should read it once before approval.
- **Alternatives**: Framer Motion / Motion (rejected: weaker scroll-scrub timelines for this need); CSS scroll-driven animations only (rejected: uneven browser support, no reversible staggers); Lenis (see R3).

## R5. Hero 3D scene

- **Decision**: Raw Three.js 0.187.0, imported dynamically on the client after first paint, rendered on a transparent canvas layered around the reused 2D mascot image.
  - **Objects**: floating hearts, paws, and four-point sparkles in the PawLink palette (strawberry pink, lavender, mint, butter yellow), built from procedural geometry (extruded heart/star shapes, spheres for paw pads), with soft matte "clay" physical material, one hemisphere light and one directional light.
  - **Motion**: slow idle drift and rotation, small parallax from pointer position (pointer devices only), and a small vertical offset driven by scroll progress. The loop pauses when the hero is off-screen or the tab is hidden.
  - **Guards**: skip entirely under reduced motion; feature-detect WebGL with a throwaway context; listen for context loss; a frame-time watchdog first lowers pixel ratio, then reduces object count, then stops the scene and shows the static art.
- **Rationale**: Matches the clarified scope (ambient 3D layer, not a 3D mascot). Procedural geometry needs no new 3D assets, no model loader, and no extra requests. A raw scene avoids adding a React renderer layer for about a dozen objects.
- **Alternatives**: `@react-three/fiber` + `drei` (rejected: three more dependencies and bundle weight for a small scene); glTF models (rejected: needs new assets, and the spec put a 3D mascot out of scope); canvas 2D particles (rejected: no real depth or lighting, which the requester wanted).

## R6. Asset pipeline

- **Decision**: A committed one-off script (`apps/web/scripts/prepare-landing-assets.mjs`, using `sharp`) converts the reference rasters into optimized, individually addressable files in `apps/web/public/landing/`, which are committed.
  - Hero mascot (1254×1254 PNG, opaque, pale-blush background) → one WebP/AVIF-ready image served through `next/image` with priority.
  - Clay sheet (3×3 grid, RGBA) → nine individual transparent images (dog, cat, kitten, puppy, paw, accessories, house, heart, bowl). Needed ones are journey and CTA art; unused tiles are not shipped.
  - Pet portraits: the team supplied four individual transparent clay illustrations in the reference `assets/` folder on 2026-11-04 (`phu-quoc-dog.png`, `bac-ha-dog.png`, `vietnamese-calico-cat.png`, `vietnamese-tabby-cat.png`, each 1254×1254 RGBA). These replace the photographic `pets.png` sheet, which is not used. Each is trimmed, resized, and shown on a pastel card backdrop (cream, lavender, pink, mint).
  - Story images (1536×1024) → converted; only the ones used are shipped.
  - Fonts: copy the Nunito (400/600/700/800/900) and DM Sans (400/500/600/700) TTF files, mapped to weights from the reference `fonts.css`, together with both OFL license texts (FR-003). Load them with the framework's local font loader.
  - Logo: new PawLink wordmark as SVG (outlined text, to avoid a font dependency), reusing the paw-and-heart motif from `brand-mark.svg` for the mark and favicon.
- **Rationale**: The reference PNGs are 1.5–2.4 MB each. CSS sprite sheets cannot pass through the image optimizer and would break SC-007. Individually cropped files can use responsive sizes, lazy loading, and proper alt text.
- **Risk — clay sprite transparency**: the transparent sheet and the four new pet illustrations show faint red and yellow fringe pixels at some edges when viewed over a dark background (seen on 2026-11-04). They may show on pastel surfaces. The transparent sheet may show faint debris around objects when composited on pastel surfaces. The reference worked around it with a multiply blend. Verification step: composite each tile on the cream, pink, and lavender surfaces and view it at 1× and 2×. If debris shows, either clean the alpha in the script (threshold and matte) or fall back to the opaque `clay-system.png` tiles with a multiply blend on a matching cream background.
- **Result — asset check (2026-11-04)**: `apps/web/scripts/prepare-landing-assets.mjs` produced 16 WebP files in `apps/web/public/landing/images/`. The script removes low-alpha fringe pixels and small floating specks, then trims each illustration. Contact-sheet inspection of all 13 transparent illustrations on pink, cream, lavender, and mint surfaces showed no visible red or yellow fringe and no lost parts (the yarn tail, leash, and brush are intact). The hero image is 47 kB.
- **Result — fonts (2026-11-04)**: the Nunito files (938 glyphs) cover Vietnamese. The DM Sans files (403 glyphs, a Latin subset) do not: they lack, for example, ố, ắ, ạ, ư, and ơ. Words such as "Phú Quốc" and "Bắc Hà" therefore fall back to Nunito per character when the font stack lists Nunito after DM Sans. The extra files `DM-Sans-400.ttf` and `Nunito-900.ttf` in the folder were not used.
- **Risk — Vietnamese diacritics**: pet names and breed notes such as "Phú Quốc" and "Bắc Hà" need Vietnamese glyphs. Check that the copied Nunito and DM Sans files contain them (the DM Sans files are small and may be a Latin subset). If they do not, use a fallback sans-serif for those words or use ASCII-safe fictional names.
- **Risk — fonts**: the reference maps font files by number, not name. Two extra files (`DM-Sans-400.ttf`, `Nunito-900.ttf`) also exist in the same folder; use one set only. Confirm each file's weight and family when copying, and fall back to system sans if a file fails to load.
- **Branding scrub**: the raster artwork carries no text (checked visually for hero, portraits, and clay sheet). Still check story images and alt text before shipping, and replace wording in any copied SVG.

## R7. Illustrative content

- **Decision**: Typed static content modules under `src/landing/content/`: 8 pets (4 dogs, 4 cats): the four supplied clay illustrations ( a Phú Quốc-inspired dog, a Bắc Hà-inspired dog, a calico cat, and a tabby cat) plus four animals cropped from the clay sheet (golden dog, cream cat, kitten with yarn, puppy). Breeds are described as "inspired" or by coat pattern, as the asset README does. The golden dog and cream cat resemble the hero mascots, which the page calls "PawLink's friends"; the hero uses a different render, but the team decided on 2026-11-04 to keep them, 2 fictional shelters, 2 journeys of 6 steps each, ≥ 6 FAQ items, 7 capability cards, 1–2 labeled stories, and 1 static matching example. Areas are generic and fictional, with no real city or organization names.
- **Rationale**: Spec FR-013, FR-019/FR-020, FR-022, FR-027/FR-028, FR-024. Four illustrations were supplied, and four more animals are cropped from the clay sheet, giving eight pets (4 dogs, 4 cats). The spec allows 4 to 8. The artwork was made with an image-generation tool (per the asset README), so its provenance goes into the AI usage log.
- **Alternatives**: Generate new portraits (rejected: scope and AI-content provenance burden for a demo; the eight pets reuse supplied and cropped artwork instead); fetch pets from a service (rejected: FR-041).

## R7a. Content guards (test-derived)

Static tests assert, from the spec's own rules:
1. Adoption steps and intake steps appear in the exact approved order.
2. Required statements are present (approval is not completion; acceptance is not receipt; no pick-up; finder is not owner; FAQ disclaimer; AI does not decide).
3. No forbidden terms in visible content: old brand and mascot names; health, vaccination, weight, reminder, daily-care, community, social-network names, star ratings; `On Hold`, `Adopted`, `Waitlisted`, applicant counts; payment and live-chat claims.
4. Every pet, shelter, story, and the matching example carries an illustrative label.
5. No pet in the data has a status other than the implied published/available state, and the data type has no field that could express otherwise.

## R8. Dialogs, notices, and focus

- **Decision**: Native `<dialog>` with `showModal()` for pet profiles, the journey chooser, and the prototype notice; one dialog open at a time; explicit focus return to the trigger; background scroll lock through a body state. A shared notice component takes the real-product step name and renders a fixed message with no inputs.
- **Rationale**: Native modal dialogs give focus containment and Escape handling for free (the reference's QA observed this). Matches FR-012, FR-016, FR-038.
- **Alternatives**: A headless UI package (rejected: extra dependency for three simple dialogs).

## R9. Scrollbar, progress, and marquee

- **Decision**:
  - Scrollbar: standard `scrollbar-color` and `scrollbar-width` properties, plus WebKit pseudo-elements for rounded thumb, milk-pink track, and hover state. Browsers without support show the native bar (spec edge case).
  - Reading-progress bar: a fixed thin bar scaled by page scroll progress, driven by a scroll listener that sets a CSS variable directly, with no transition (works under reduced motion because it conveys position, not motion).
  - Marquee: CSS keyframe animation inside the reduced-motion media query, paused on hover and focus-within, with the sequence duplicated for a seamless loop and the duplicate hidden from assistive technology.
- **Rationale**: FR-031 and FR-032. CSS marquee needs no JavaScript and is trivially disabled.

## R10. Navigation and scroll-spy

- **Decision**: Sticky header. Active link is computed with IntersectionObserver over the section list. Link clicks use the browser's hash navigation with smooth scroll and a focus move to the section (`tabindex=-1`, focus without extra scrolling). Deep links open at the section with its heading below the header via scroll margin.
- **Rationale**: FR-006, FR-007, FR-033; the "Deep link to a section" edge case.

## R11. Testing approach

- **Decision**:
  - Vitest: content guards (R7a), pet filter and search normalization, and any pure helper.
  - Playwright: runs against the production build served locally. Covers widths 360/390/768/1024/1440 (no horizontal overflow), keyboard-only flow, dialogs, menu, filter/search/empty state, reduced motion (`reducedMotion: 'reduce'`), no-WebGL (launch flag or script override), no-JS (scripting disabled context), brand/forbidden-term scan of rendered text, alt text presence, console cleanliness, and axe checks.
  - Performance: record Lighthouse-style LCP/CLS in a manual quickstart step with the device named; report only measured numbers.
- **Rationale**: Spec SC-005–SC-013 and the repository rule not to claim unrun checks. The reference QA relied on Playwright in Chromium the same way.
- **Alternatives**: Jest + Testing Library (rejected: more setup than Vitest, jsdom cannot judge layout or reduced motion).

## R12. Tooling impact

- **Decision**: Add `test` and `test:e2e` scripts to `apps/web` and register them in `turbo.json`. Keep lint/typecheck/build as the existing gates. Do not format Markdown. Add Playwright browsers through the documented install command, not committed.
- **Rationale**: AGENTS.md lists `pnpm lint`, `typecheck`, `build` as workspace checks. New checks must be runnable from the root the same way.

## R13. Metadata and basic SEO

- **Decision**: Update the app metadata from "PawLink development workspace" to a PawLink title and description that say "prototype", add theme color and the new favicon, set the document language to English (already set), and add Open Graph basics only if no remote URL is needed. No analytics.
- **Rationale**: FR-001 requires PawLink in the title and metadata. Out-of-scope list in the spec limits SEO to basics.

## Open items for team review

1. Approve the new dependencies and read the GSAP "no charge" license text once (R4).
2. Decided on 2026-11-04: keep all eight pets, including the two sheet animals that resemble the hero mascots (spec allows 4 to 8).
3. Confirm who creates the PawLink wordmark (the plan assumes a simple outlined-text SVG built from the existing typeface, to be reviewed by the team).

## Contrast results (task T071, 2026-11-04)

Ratios use the WCAG relative-luminance formula on the design tokens in `apps/web/src/app/globals.css`. Thresholds: 4.5:1 for text, 3:1 for focus rings and control borders. axe-core also reported no serious or critical issue at 360 px and 1440 px (`apps/web/e2e/us7-a11y.spec.ts`).

| Pair | Colors | Ratio | Needs | Result |
|---|---|---|---|---|
| Body text on page | #493447 on #FFF9F8 | 10.81:1 | 4.5:1 | pass |
| Secondary text on page | #60495D on #FFF9F8 | 7.73:1 | 4.5:1 | pass |
| Secondary text on cream band | #60495D on #FFF0E8 | 7.24:1 | 4.5:1 | pass |
| Secondary text on pink cards | #60495D on #F9E4EB | 6.64:1 | 4.5:1 | pass |
| Secondary text on lavender cards | #60495D on #EEE7F7 | 6.67:1 | 4.5:1 | pass |
| Secondary text on mint cards | #60495D on #E2EFE7 | 6.80:1 | 4.5:1 | pass |
| Secondary text on white cards | #60495D on #FFFFFF | 8.05:1 | 4.5:1 | pass |
| Muted text on page | #786674 on #FFF9F8 | 5.10:1 | 4.5:1 | pass |
| Muted text on white | #786674 on #FFFFFF | 5.31:1 | 4.5:1 | pass |
| Muted text on stories band | #786674 on #F3EEE8 | 4.61:1 | 4.5:1 | pass |
| Eyebrow and links (rose) on page | #A83F60 on #FFF9F8 | 5.69:1 | 4.5:1 | pass |
| Eyebrow on pink pill | #A83F60 on #FCE7ED | 5.02:1 | 4.5:1 | pass |
| Rose on cream | #A83F60 on #FFF0E8 | 5.33:1 | 4.5:1 | pass |
| Rose on pink cards | #A83F60 on #F9E4EB | 4.89:1 | 4.5:1 | pass |
| Button text (white on rose) | #FFFFFF on #A83F60 | 5.92:1 | 4.5:1 | pass |
| Button hover (white on deep rose) | #FFFFFF on #91324F | 7.57:1 | 4.5:1 | pass |
| Selected chip (white on plum) | #FFFFFF on #493447 | 11.26:1 | 4.5:1 | pass |
| Plum text on ribbon | #493447 on #F9E9ED | 9.60:1 | 4.5:1 | pass |
| Plum text on pink hover | #493447 on #F7C5D0 | 7.43:1 | 4.5:1 | pass |
| Focus ring on page | #7251A6 on #FFF9F8 | 5.85:1 | 3:1 | pass |
| Control border on page | #9A7C8D on #FFF9F8 | 3.57:1 | 3:1 | pass |
| Control border on white | #9A7C8D on #FFFFFF | 3.72:1 | 3:1 | pass |

No token needed changing.

## Language change: Vietnamese (2026-11-04)

After reviewing the prototype, the team required all visitor-facing text to be in Vietnamese. The first spec had assumed English only, so the change was recorded in the spec (Assumptions, Clarifications, FR-044, SC-014).

- **Fonts**: the DM Sans files in the reference folder are a 403-glyph Latin subset that lacks many Vietnamese letters, so mixing them with Nunito would show two fonts inside one word. The page now uses Nunito for everything (it covers Vietnamese in all five weights). The DM Sans files and licence text were removed from the app.
- **Copy**: all strings are in `apps/web/src/landing/content/` (`copy.ts` for section text, plus the content modules). "Trạm cứu hộ" is the term for a shelter. The approved baseline keeps some English terms (for example statuses such as `Approved for Visit`); the page uses plain Vietnamese descriptions instead and never shows those status names.
- **Checks**: the content guards now also reject Vietnamese forbidden terms (health tracking, vaccination, community, ratings, pet states, applicant counts, payment, live chat, pick-up, calendar sync). A rendered-page scan found no English words apart from the brand name and fictional names.
- **Layout**: Vietnamese diacritics need more line height, so headings use a larger line height and balanced wrapping.

