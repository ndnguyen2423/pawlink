# web

The PawLink Next.js app (App Router).

## Landing page prototype (PAW-23)

`/` is the PawLink landing page prototype for the PA2 demo. It is a front-end prototype:
there is no backend, no account, no real submission, and no real pet or shelter data.
Every pet, shelter, story, and quote is illustrative and labeled that way. All visitor-facing text is in Vietnamese (`src/landing/content/`).

- **Where it lives**: `src/app/page.tsx` composes the page. All landing code is in
  `src/landing/` (presentation only; it does not import `src/modules/*`).
  - `content/`: typed static content (pets, shelters, journeys, FAQ, capabilities, story, matching example, notices).
  - `components/`: sections and small client islands (header, pet showcase, dialogs).
  - `motion/`: GSAP scroll motion, the reading-progress and journey progress, and the lazy-loaded Three.js hero scene.
  - `styles/`: section styles. Design tokens are in `src/app/globals.css`.
  - `fonts/`: Nunito (licence in `public/landing/licenses/`). The page is in Vietnamese, and Nunito covers its diacritics in every weight.
- **Assets**: optimized images and the PawLink mark are in `public/landing/`. To regenerate the
  images from the reference folder, run
  `node scripts/prepare-landing-assets.mjs --input <path to the reference assets folder>`.
- **Run**: `pnpm dev` from the repository root, then open http://localhost:3000.
- **Checks**: `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test` (Vitest), and
  `pnpm test:e2e` (Playwright, runs against a production build; install browsers once with
  `pnpm --filter web exec playwright install chromium webkit firefox`).
- **Spec and plan**: `src/specs/001-landing-page-prototype/` at the repository root.
