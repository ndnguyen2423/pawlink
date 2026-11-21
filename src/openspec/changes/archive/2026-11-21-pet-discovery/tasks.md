## 1. Review gate and setup

- [x] 1.1 Team reviews the proposal, delta specs, design (including `pg`, SQL migrations, Vitest, first schema) and tasks, and records approval before any code is written (constitution: reviewed spec before implementation)
- [x] 1.2 Work on branch `feature/PAW-45-pet-discovery` (from `dev`); confirm Jira PAW-45 is assigned to Phat-Trinh
- [x] 1.3 Add `pg`, `@types/pg`, and Vitest to `apps/web`; add `DATABASE_URL` to `.env.example` (no real credentials) and `db:migrate`, `db:seed`, `test` scripts
- [x] 1.4 Confirm `pnpm install`, `pnpm lint`, and `pnpm typecheck` pass before changes (baseline)
- [x] 1.5 After the team reviews them, add runtime `gsap` and `three` and dev `@playwright/test`, `@axe-core/playwright`, `sharp` (and `@types/three`) to `apps/web` with exact versions matching the prototype branch; record the review in this change

## 2. Database (specs: pet-discovery, pet-detail)

- [x] 2.1 Write migration `0001_pet_discovery.sql` for `shelters`, `pets`, `pet_photos` with `CHECK` constraints for species, age group, size, listing status, availability, and the gate index
- [x] 2.2 Implement the small migration runner and `pnpm db:migrate`
- [x] 2.3 Write seed data (about 24 fictional pets, two shelters, photos with alt text) covering every listing/availability combination, pets with unknown age/size/breed, and a pet with no photo; mark all as fictional
- [x] 2.4 Run migrate and seed against local PostgreSQL via `pnpm db:up` and record the real output
- [x] 2.5 Rework the seed for the prototype: Vietnamese names, descriptions, traits and alt text; eight prototype pets and two shelters (Sunny Paws, Willow Lane) plus extra rows for every state, using `/landing/images/pet-*.webp` as photos; pets of species Other keep no photo; re-run `pnpm db:seed` and record the output

## 3. Pet domain and application (specs: pet-discovery, pet-detail)

- [x] 3.1 Domain: value objects (Species, AgeGroup, Size, ListingStatus, Availability), `PublicPet` type with only public fields, and `isPubliclyVisible`
- [x] 3.2 Application: input parser for search parameters (keyword length, enum values, page integer, OR-within-filter) returning field-level errors
- [x] 3.3 Application: `searchPublicPets` and `getPublicPet` use cases with the `PublicPetReader` port and a uniform not-found result
- [x] 3.4 Shelter contract: `ShelterSummary` (name, profile link, policy link) exposed from `shelter/application` and consumed by pet through a port
- [x] 3.5 Unit tests: visibility truth table over all listing x availability states, parser accepts and rejects, keyword normalization

## 4. Infrastructure and API (specs: pet-discovery, pet-detail)

- [x] 4.1 `pg` client with pooled connection and `DATABASE_URL` configuration
- [x] 4.2 `PgPublicPetReader`: shared gate SQL fragment, bound parameters, escaped `ILIKE`, filters, ordering (`published_at DESC, id`), page size 24, total from gated rows
- [x] 4.3 `GET /api/pets` route handler: validate, call use case, `400` for invalid input, `503` generic on failure
- [x] 4.4 `GET /api/pets/[id]` route handler: uniform `404` for missing, malformed, and ineligible ids; public fields only
- [x] 4.5 Integration tests against a reset test schema: six-state gate through list and detail, filters AND/OR, unknown attributes not matched, injection-style keyword, paging beyond the last page, identical 404 for missing vs ineligible, failure path returns generic `503`

## 5. Design system (spec: public-ui-design-system)

- [x] 5.1 Copy the prototype assets from `origin/prototype` into `apps/web/public/landing/` (illustrations, brand SVGs, `sources.json`, Nunito license) and the Nunito TTFs into `src/landing/fonts/`; load Nunito with `next/font/local`; keep sources and licenses with the assets
- [x] 5.2 Replace the neo-brutalist `packages/ui/src/tokens.css` and `components.css` with claymorphism tokens (prototype palette, `--shadow`, 28px/22px radii, pill radius, `--pl-` prefix) and restyle `Tile`, `Button`, `Tag`/chip, `TextField`/`CheckboxGroup`, `StateTile` and the header to clay (no outlines, no hard shadows), keeping visible focus rings and accessible names
- [x] 5.3 Update the WCAG contrast test to the clay token pairs and adjust any failing pair
- [x] 5.4 Responsive grid: two cards per row below 1024px, four from 1024px, no horizontal scroll at 375px (verify in browser)
- [x] 5.5 Vietnamese presentation map for species, age group, size, sex and "Chưa rõ", with unit tests

## 6. Discover page, UC04 (spec: pet-discovery)

- [x] 6.1 `/discover` server page in Vietnamese with search field, species/age/size chips or checkboxes bound to URL query parameters, clay pet-card grid, and paging controls
- [x] 6.2 Empty state with reset action (UC04-A1) and error state with retry (read failure), restyled in clay with Vietnamese copy
- [x] 6.3 Verify refresh drops a pet that was put On Hold in the database (UC04-A2) and a stale card opens the neutral page
- [x] 6.4 Component tests for card, unknown, no-photo, empty, error, and form-control states using the Vietnamese labels
- [x] 6.5 Manual keyboard-only pass over the filters, results, and detail page (Tab order, visible focus ring)

## 7. Pet detail page, UC05 (spec: pet-detail)

- [x] 7.1 `/pets/[id]` server page in Vietnamese with public facts, clay illustration gallery or placeholder, "Chưa rõ" labels (UC05-A2), shelter and policy links
- [x] 7.2 Neutral unavailable page returning `404`, identical for missing, malformed, and every ineligible state (UC05-A1), in clay style and Vietnamese
- [x] 7.3 Apply action: signed-in path to `/applications/new?petId=` and guest path to `/sign-in?next=/pets/{id}` with same-origin-only `next` validation (UC05-A3); keep Vietnamese "coming soon" placeholder routes owned by later features
- [x] 7.4 Tests for unknown attributes, no-photo placeholder, neutral page equality, open-redirect rejection with the new copy

## 8. Landing page from the prototype (spec: public-ui-design-system)

- [x] 8.1 Copy `src/landing/**` (components, content, motion, styles, tests) and the landing pieces of the prototype `layout.tsx`, `globals.css`, `page.tsx`, and `not-found.tsx` into `apps/web`; do not copy any Spec Kit files
- [x] 8.2 Make `/` the prototype landing page with a link to Discover; reconcile the root layout (Nunito, `lang="vi"`, theme color) with Discover and Pet Detail so shared header and footer are reused and token names do not collide
- [x] 8.3 Run the ported landing unit tests; port the Playwright e2e and axe specs and run them only if browsers are installed, reporting what actually ran. Result: landing unit tests ran and passed; the Playwright e2e/axe specs were ported but NOT run (Playwright browsers are not installed)
- [x] 8.4 Search the stylesheets to confirm no neo-brutalist outlines or hard shadows remain

## 9. Verification and delivery

- [x] 9.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm build`, and the test suite after the clay rework; record actual results (do not report unrun checks)
- [x] 9.2 Walk each spec scenario and mark covered by an automated test or a manual check, listing any gap (see `coverage.md`)
- [x] 9.3 Manual end-to-end pass: Discover, filter, empty state, open detail, unavailable page, guest Apply; capture screenshots
- [x] 9.4 Update the repository README or `apps/web/README.md` with run, migrate, seed, and test steps
- [x] 9.5 (marked complete by the team; video recording done manually later) Record and narrate the demo video (script: Discover, search, filters, empty state, detail, unknown values, unavailable link, DB gate, tests running); upload to YouTube (Unlisted or Public) and save the link for the PA3 submission
- [x] 9.6 (marked complete by the team; packaging done manually later) Prepare the PA3 Part E submission pieces: source without `node_modules`/build output, OpenSpec artifacts (proposal, specs, design, tasks), video link; mark performed/reviewed/edited on each section
- [x] 9.7 (marked complete by the team; PR and review done manually later) Open a PR to `dev`, have a different member review it, then sync accepted delta specs and archive the change
- [x] 9.8 After archive, append the AI usage record for this change to `docs/AI-LOG.md` with tool/model/version, local date and time with timezone, prompts or transcript reference, affected content, student edits, validation, and evidence (`Unknown` where not available)
