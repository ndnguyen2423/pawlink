## Why

PA3 Part E requires one functional group implemented end to end (UI, API, database). F2 Pet Discovery (UC04 Browse, Search and Filter Pets; UC05 View Pet Details) is the entry point of the adoption journey and the first feature that exercises the public visibility gate (`Published` + `Available`). Its use-case specifications (D-Use-Case-Specification.md, commit `4deea85`) are done, so implementation can start. The PM decided to keep the claymorphism look of the existing landing prototype (branch `prototype`) rather than introduce a new style, so the real screens reuse that prototype's visual assets and language.

## What Changes

- Add a public catalogue at `/discover`: keyword search and filters (species, age, size) over pets that are `Published` and `Available`, with an empty state (UC04-A1) and removal of pets that lose eligibility on refresh (UC04-A2).
- Add a public pet detail page at `/pets/[id]`: recorded facts, photos where available, shelter and policy links, unknown attributes labelled as unknown (UC05-A2), a neutral unavailable page for missing or ineligible listings (UC05-A1), and an Apply entry point that sends guests to sign-in (UC05-A3, UC05 step 4).
- Add public read endpoints (`GET /api/pets`, `GET /api/pets/[id]`) that apply the visibility gate in the query itself, so direct URLs and API calls obey the same rule as the UI.
- Add the first PostgreSQL schema for the `pet` and `shelter` contexts (read model needed by discovery), SQL migrations, and seed data with fictional pets in every availability/listing state, using the prototype's clay pet illustrations as photos.
- Keep the claymorphism design system and reuse the assets of branch `prototype`: color palette and tokens, soft diffuse shadows, large radii, pill chips and buttons, Nunito font, clay illustrations (pets, art), and brand SVGs. Shared tokens and base components live in `packages/ui`.
- Visitor-facing text of the new screens is Vietnamese (`lang="vi"`), consistent with the prototype site. OpenSpec artifacts and code stay in English.
- Port the full landing page from branch `prototype` into `/` (content, components, motion, styles, and its tests), replacing the temporary placeholder page. Spec Kit files of that branch are not ported.
- Add automated tests derived from the acceptance scenarios (visibility gate, filters, validation, privacy of unavailable responses) and a demo script for the narrated YouTube video.
- Out of scope (non-goals): creating or editing pets and publishing or hiding listings (UC18/UC19), sign-in itself (UC02), the application form (UC08), shelter profile pages (UC06), AI matching (UC13), and any change to approved business rules, permissions, or status transitions. Apply links point at routes owned by other features and may be placeholders until those land.

## Capabilities

### New Capabilities
- `pet-discovery`: Public catalogue of eligible pets with search, filters, empty state, and the server-side `Published` + `Available` gate (UC04).
- `pet-detail`: Public pet detail page and API, unknown-attribute handling, neutral unavailable response, and guest-to-sign-in Apply entry (UC05).
- `public-ui-design-system`: Claymorphism tokens, palette, assets, language, and base components shared by public screens and the landing page, including accessibility floors (contrast, focus, responsive layout).

### Modified Capabilities

None. `src/openspec/specs/` is empty; no existing requirement changes. The change implements, and does not alter, the approved baseline (BR-10, BR-15, AC02, NFR-02, NFR-07, NFR-10).

## Impact

- **Bounded contexts**: `pet` (domain eligibility rule, `findPublicPets` / `getPublicPet` use cases, PostgreSQL adapter) and `shelter` (read-only shelter name and policy link on detail). Routes and pages stay thin.
- **Code**: `apps/web` (new routes, API handlers, `modules/pet`, `modules/shelter`, migrations, seed script, landing under `src/landing`, public assets under `public/landing`), `packages/ui` (tokens and components).
- **Dependencies and infrastructure (needs team review before implementation)**:
  - Runtime: `pg` (node-postgres) with a plain-SQL migration runner; `gsap` and `three` for the prototype landing's motion and 3D scene.
  - Development: Vitest, Playwright, `@axe-core/playwright`, `sharp` (asset preparation script).
  - This introduces the project's first database schema and driver and several large front-end dependencies, which the constitution requires the team to review. No ORM, no new service, no external provider.
- **Requirement and permission impact**: none. No workflow, permission, status transition, privacy rule, handover rule, or AI limit changes. Public endpoints are unauthenticated read-only and must never reveal internal fields (internal notes, applicant data, hold reasons) or the reason a pet is ineligible.
- **Assets and licensing**: clay illustrations and Nunito (OFL, license file kept) come from branch `prototype`; their recorded sources and licenses travel with them.
- **Deliverables**: working feature, tests, OpenSpec artifacts for PA3 Part E, narrated demo video. Jira: PAW-45 (assignee Phat-Trinh).
