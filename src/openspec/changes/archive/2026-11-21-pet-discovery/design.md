## Context

See `proposal.md` for motivation and scope. Current state:

- `apps/web` is a Next.js 16 App Router app (React 19, TypeScript). It has only a placeholder page and layout; `src/modules/` holds READMEs for the seven bounded contexts and no code. `packages/ui` exports `./*` as `./src/*.tsx` and contains starter components.
- PostgreSQL 18 runs locally through `pnpm db:up`. No schema, driver, or ORM exists yet. The constitution forbids adding any of them without a reviewed spec, so the choices below are part of what the team reviews in this change.
- Pet creation and publishing (UC18/UC19) are not built, so discovery needs seed data to be demonstrable and testable.
- Approved rules to preserve: public pet access requires `Listing = Published` and `Availability = Available` (BR-15), enforced on the backend for every endpoint and direct URL; unavailable responses must not reveal internal reasons.

## Goals / Non-Goals

**Goals:**
- One single place where the visibility gate is defined, used by both the list and detail queries, and covered by tests.
- Thin route handlers and pages that call application use cases; domain code free of Next.js, React, and `pg`.
- A schema that later features (UC18/UC19 pet records, UC08 applications) can extend without rewriting discovery.

**Non-Goals:**
- Writing pets or listings, authentication, sessions, and the application form.
- Full-text search engines, ranking, recommendations (UC13), or caching layers.
- Image upload or storage; photos are URLs of seeded static assets taken from the prototype.
- Rewriting the landing page's content or motion; it is ported as is.

## Decisions

### D1. Module layout follows the bounded contexts
```
apps/web/src/modules/pet/
  domain/          PublicPetPolicy, Species/AgeGroup/Size value objects, PublicPet types
  application/     searchPublicPets, getPublicPet, ports (PublicPetReader)
  infrastructure/  pg-public-pet-reader.ts (SQL), db client
apps/web/src/modules/shelter/
  application/     ShelterSummary contract (read by pet detail through a port)
apps/web/src/app/
  discover/page.tsx, pets/[id]/page.tsx, api/pets/route.ts, api/pets/[id]/route.ts
```
`pet` obtains the shelter name and policy link through a `ShelterSummary` contract exposed by `shelter/application`; it does not import `shelter` internals. The pet table stores `shelter_id`; the reader joins to `shelters` only for the two public fields, behind the pet context's own read port. Alternative: one module-less `lib/` folder. Rejected: violates the constitution's bounded-context rule.

### D2. node-postgres with plain SQL migrations (no ORM)
Use `pg` with parameterized queries and numbered `.sql` migration files applied by a small script (`pnpm db:migrate`, `pnpm db:seed`). Rationale: smallest addition that satisfies the "no ORM" constraint, full control of the gate query, no generated client. Alternatives: Drizzle (type-safe schema, but a new ORM needing its own review) and Prisma (heaviest tooling). The `PublicPetReader` port keeps this choice replaceable.

### D3. Visibility gate lives in the data query and in a domain policy
The reader's SQL always includes `listing_status = 'Published' AND availability = 'Available'` as a fixed predicate; user input only adds further `AND` conditions via bound parameters. The domain exposes `isPubliclyVisible(pet)` used by detail as a second check on the fetched row (defense in depth) and by unit tests that assert the table of states. No endpoint accepts a status parameter. List and detail share one SQL fragment constant so they cannot drift.

### D4. Data model (migration `0001_pet_discovery.sql`)
```mermaid
erDiagram
  shelters ||--o{ pets : manages
  pets ||--o{ pet_photos : has
  shelters { uuid id PK
    text name
    text policy_url }
  pets { uuid id PK
    uuid shelter_id FK
    text name
    text species
    text breed
    text sex
    text age_group
    text size
    text description
    text[] traits
    text listing_status
    text availability
    timestamptz published_at }
  pet_photos { uuid id PK
    uuid pet_id FK
    text url
    text alt_text
    int position }
```
Status and category columns use `CHECK` constraints for the allowed values; nullable `age_group`, `size`, `breed`, `sex` represent unknown attributes. Indexes: `(listing_status, availability, published_at DESC, id)` for the gate and ordering, and `species`. Keyword search uses `ILIKE` over name, breed, and description with `%`, `_`, and `\` escaped; adequate at project scale. Internal-only columns (internal notes, hold reasons) are not part of this schema; later features add them in their own tables so a public `SELECT` can never pick them up. Photos are seeded static assets under `apps/web/public/`.

### D5. API shape and error behavior
- `GET /api/pets?q=&species=&age=&size=&page=` validates input (length, enums, integer page) with a hand-written parser in the application layer (no new validation library). Invalid input returns `400` with a field-level error body. Valid input returns `{ items, page, pageSize: 24, total }` computed from gated rows only. Repeated parameters express OR within a filter.
- `GET /api/pets/[id]` returns the public pet or a single uniform `404 {"error":"not_found"}` for missing, malformed (non-UUID), and ineligible ids; response bodies and timing-visible branches do not differ. Infrastructure failures return `503` with a generic body and are logged server-side without pet data.
- Pages call the same use cases directly (server components) rather than calling their own API over HTTP; the API routes exist for external and test access. Unavailable detail pages respond `404` and render the neutral page.

### D6. Apply entry and sign-in redirect
Apply links to `/applications/new?petId=…` (owned by the future UC08 feature). When sign-in does not exist yet, the link goes to `/sign-in?next=/pets/{id}`; both targets are placeholder routes rendering a "coming soon" tile in this change. After sign-in, the return destination is the pet page, which rechecks eligibility on load (UC05-A3 and the "became ineligible" scenario). `next` is only accepted as a same-origin relative path.

### D7. Claymorphism design system in `packages/ui`
The style is the prototype's claymorphism, kept by PM decision. `packages/ui` exports `tokens.css` (`@repo/ui/tokens.css`) holding the prototype palette (`--bg #fff9f8`, `--plum #493447`, `--text #60495d`, `--muted #786674`, `--rose #a83f60`, `--strawberry #f28fa5`, `--pink #f7c5d0`, `--pink-soft #fce7ed`, `--pink-card #f9e4eb`, `--mint #bde5d3`, `--lavender #d8c9f0`, `--butter #f2dea2`, `--cream #fff0e8`, `--border #e9dce1`, `--line #9a7c8d`, `--focus #7251a6`) and clay shape tokens (`--shadow: 0 12px 35px #60495d0a`, `--radius: 28px`, card radius 22px, pill radius for chips, search, and buttons). `components.css` provides the generic components restyled to clay (soft fills, no outlines, no hard shadows): `Tile`, `Button`, `Tag`/chip, `TextField`/`CheckboxGroup`, `StateTile`. `PetCard` stays in `apps/web/src/modules/pet/ui` (it carries a pet concept) and follows the prototype card: pastel backdrop behind the illustration, name, sex, age and breed, area, a trait badge. The Discover grid is two columns below 1024px and four from 1024px, as in the prototype (FR-037). The Nunito font is the prototype's local TTF set loaded with `next/font/local`, so no external font host is used. Contrast pairs are verified by a unit test that computes WCAG ratios for the documented text/background pairs over the clay token file; failing pairs are adjusted by choosing `--plum` or `--text` for text.

Alternatives: keep the neo-brutalist system built earlier (rejected: PM decided to keep claymorphism); copy the prototype's CSS wholesale into `packages/ui` (rejected: it is landing-specific and class-coupled; only tokens and a small component layer are shared, the landing keeps its own `landing/styles`). The previously written neo-brutalist tokens and components are replaced, not kept side by side.

### D7a. UI language
Visitor-facing text is Vietnamese with `<html lang="vi">`. Enumerated DB values stay English (`Dog`, `Small`, ...); a presentation map in `modules/pet/ui` converts them to Vietnamese labels (Chó/Mèo/Khác, Nhỏ/Vừa/Lớn, Bé/Trẻ/Trưởng thành/Lớn tuổi, Đực/Cái). Missing values show "Chưa rõ". The API keeps English field names and enum values; only rendered text is translated. Seed descriptions and traits are Vietnamese.

### D9. Reusing the prototype branch
Assets and code are copied from `origin/prototype` into the app (not merged, to avoid its Spec Kit history and files): `public/landing/**` (webp illustrations, brand SVGs, `sources.json`, Nunito license), `src/landing/**` (components, content, fonts, motion, styles, tests), the prototype `layout.tsx`/`globals.css` pieces needed by the landing, and its e2e specs and Playwright config. Seeded pets use the clay pet illustrations as photos (`/landing/images/pet-*.webp`) with Vietnamese alt text; the eight prototype pets and shelters (Sunny Paws, Willow Lane) seed the eligible set, extra seed rows reuse the same illustrations, and pets of species Other have no photo so the placeholder is exercised. The landing page's own illustrative pet list stays static and presentation-only. The root layout carries fonts and `lang="vi"`; Discover and Pet Detail reuse the prototype header and footer components so navigation is consistent. New dependencies come with the landing: `gsap`, `three` (runtime) and Playwright, `@axe-core/playwright`, `sharp` (development). Alternatives: link to the prototype branch as a git dependency (rejected: unreviewable coupling); port only styles and assets, not the landing (rejected by decision: the whole landing is ported).

### D8. Testing approach
- Unit (domain): visibility policy truth table; parsers and enums.
- Integration (against local PostgreSQL via `pnpm db:up`, a dedicated test schema reset per run): gate with six state combinations, filter AND/OR, unknown attributes, keyword escaping, paging and ordering, uniform 404 for missing/malformed/ineligible.
- UI: component tests for empty, error, and unknown-value states; one browser pass through Discover → Detail → Apply as the demo script. Only checks actually run are reported.
- Test runner: add Vitest as a dev dependency (no runtime impact). Alternative: Node's built-in test runner; chosen Vitest for TS and React component testing support.
- Landing: its existing unit tests run with Vitest; its Playwright e2e and axe checks are ported and run only when browsers are installed, and results are reported as observed.

## Risks / Trade-offs

- [New dependencies `pg`, Vitest, `gsap`, `three`, Playwright, `@axe-core/playwright`, `sharp`, and the first schema, contrary to the "no ORM/schema without review" rule] → The proposal flags them; the team reviews them before they are installed. No ORM or service is added. The landing dependencies are installed only after that review.
- [Visibility gate drift between list and detail queries] → Single shared SQL fragment plus a test that runs each of six states through both endpoints.
- [`ILIKE` scans are slow at scale] → Acceptable for demo data; the port allows swapping to trigram or full-text later without changing specs.
- [Detail enumeration oracle (timing or status differences between missing and ineligible)] → One code path returns the same response; tested for equality of status and body.
- [Placeholder Apply and sign-in routes could be mistaken for finished features] → Marked "coming soon" and listed as non-goals; demo narration states this.
- [Porting the whole landing page widens scope and brings heavy dependencies] → It is a separate, last task group that can be cut without affecting UC04/UC05; the landing keeps its own tests and is not modified beyond what porting needs.
- [Prototype landing code assumes Vietnamese content and its own CSS tokens, which may collide with `packages/ui` names] → Shared tokens use the `--pl-` prefix and the landing keeps its own variables; the app is checked in the browser after porting.

## Migration Plan

1. `pnpm db:up`, then `pnpm db:migrate` creates tables; `pnpm db:seed` inserts about 24 fictional pets across all listing and availability states, two shelters, and sample photos.
2. Rollback: `pnpm db:down` and drop the volume, or run the down migration that drops the three tables. No production data exists.
3. Connection settings come from environment variables (`DATABASE_URL`) with a documented `.env.example`; real credentials are never committed.

## Open Questions

- Final age-group and size vocabulary (for example Baby/Young/Adult/Senior and Small/Medium/Large) follows open item OP in the business baseline; the seed uses these values and can be renamed without changing the requirements' structure.
- Whether `/sign-in` and `/applications/new` placeholders should be replaced by the real routes depends on when the identity and adoption features merge.
