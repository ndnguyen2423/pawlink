# Scenario coverage: pet-discovery

Task 9.2. Each delta-spec scenario is mapped to the check that covers it. "Auto" means an automated test that was run and passed (`pnpm test`: 20 files, 198 tests). "Manual" means observed in the running production build (`next start`) with the browser or `curl`. Gaps are listed at the end; nothing here is claimed beyond what was run.

## pet-discovery

| Requirement and scenario | Coverage |
| --- | --- |
| Public catalogue: guest opens Discover | Manual (browser, no sign-in exists or is needed) |
| Public catalogue: browsing changes nothing | Not tested directly (queries are SELECT only); see gaps |
| Visibility gate: only eligible pets are listed | Auto: `public-pets.integration` "lists only Published + Available pets"; unit `isPubliclyVisible` truth table |
| Visibility gate: filters cannot widen the gate | Auto: integration "does not let keyword and filters surface ineligible pets" |
| Visibility gate: direct API call obeys the gate | Auto: `parseSearchParams` "ignores status-like parameters", integration "ignores status-like parameters", API test "ignores availability and listing parameters" |
| Visibility gate: counts do not leak | Auto: integration asserts `total` equals the eligible count; API test `total` is 1 |
| Keyword: matches name, breed, description, ignores case | Auto: integration "matches the keyword against name, breed and description, ignoring case" |
| Keyword: literal text, SQL-looking input | Auto: integration "keyword safety" (3 tests) |
| Keyword: overlong rejected | Auto: unit parser + API test "rejects an overlong keyword" (400) |
| Filters: single, combined AND, OR within a filter | Auto: integration "filters" |
| Filters: unknown attribute not matched, listed when cleared | Auto: integration "does not match unknown attributes" |
| Filters: invalid value rejected | Auto: unit parser "rejects unsupported enum values"; API test 400 with field errors |
| Ordering and paging: stable order, 24 per page, past last page | Auto: integration "paging and ordering" (3 tests) |
| Empty state (UC04-A1) | Manual (browser screenshot of "Chưa có bé nào phù hợp" with reset); component test for `StateTile role=status` |
| Pet put on hold disappears (UC04-A2) | Auto: integration "drops a pet from results as soon as it goes On Hold"; Manual: Mochi listed, On Hold gives 0 cards and detail 404, restored gives 1 card |
| Stale card opens the neutral page | Auto: detail not_found tests; Manual: 404 for On Hold pet |
| Failure handling: read failure | Auto: API 503 generic body. Discover error state: component test only |
| Cards show only public facts | Auto: integration "summaries expose only public listing fields"; `PetCard` test "does not render internal or status fields" |

## pet-detail

| Requirement and scenario | Coverage |
| --- | --- |
| Eligibility checked: open from catalogue and by direct link | Manual (browser click-through, `curl` 200) |
| Eligibility rechecked on every access | Auto: use-case "re-checks the domain rule even if a reader returns an ineligible row"; integration detail tests |
| Public details: full profile | Auto: integration "detail includes photos and the shelter summary"; Manual screenshot |
| Public details: no photo | Auto: `PetCard` no-photo test; Manual: placeholder on a pet without photo (`curl`) |
| Unknown information labelled (UC05-A2) | Auto: `PetCard` unknown test, `labelOrUnknown`, `orUnknown`; Manual: "Chưa rõ" for age and size (`curl`) |
| Neutral response: ineligible, missing, malformed (UC05-A1) | Auto: use-case, integration, API test "identical 404 ... every ineligible pet". Manual: 11 requests (missing UUID and every ineligible state) returned byte-identical bodies; screenshot of the unavailable page |
| Neutral response: API does not leak | Auto: API test, body is exactly `{"error":"not_found"}` |
| Apply: guest selects Apply (UC05-A3) | Manual: browser click from detail to sign-in with `next`, Continue returns to the application entry; Auto: `safeNextPath` unit tests (open redirect) |
| Apply: pet became ineligible during sign-in | Manual only: `/applications/new?petId=` of an On Hold pet returns 404 (`curl`) |
| Apply: signed-in user applies | Not testable: no session or identity feature exists yet |
| Read-only and failure behavior | Auto: API 503. Page error boundary (`error.tsx`): not triggered in a browser |

## public-ui-design-system

| Requirement and scenario | Coverage |
| --- | --- |
| Palette and tokens: single token source | Auto: contrast test reads the token file. No automated check that screens avoid literal colors |
| Claymorphism surfaces: card style and pill controls | Auto: token tests (soft blurred shadow, 28px/22px/100px radii, 44px touch) and "no thick outlines or hard shadows"; Manual: computed card shadow `0 12px 35px` and radius 22px |
| Responsive grid: wide screen | Manual: 4 columns measured at 1470px (CSS from the prototype switches at 1024px; 1280px not measured) |
| Responsive grid: phone | Manual: 375px measured through a same-origin frame on 6 pages (landing, Discover, empty state, detail, unavailable, sign-in): no horizontal scroll on any; the grids on the landing and Discover show 2 columns |
| Assets reused and served locally | Build passes with `next/font/local`; images from `/landing/images`. Seeded alt text not asserted by a test |
| Vietnamese text and document language | Auto: label tests; Manual: `<html lang="vi">`, Vietnamese copy on every screen |
| Accessibility: contrast | Auto: 29 token pairs at 4.5:1 or 3:1 |
| Accessibility: keyboard use | Manual: Tab order (logo, navigation, search, chips) and a 3px focus ring on the search field and a chip. Not repeated on the detail page |
| Accessibility: reduced motion | Landing unit tests for motion capability detection; CSS `prefers-reduced-motion` rules. Not exercised in a browser |
| Prototype landing at the root | Manual: browser screenshot of `/`, link to Discover present; build prerenders `/`. Playwright e2e and axe specs ported but not run |
| Landing does not replace the catalogue | Manual: the landing links to Discover; its pets are static and unrelated to the database |

## Gaps (not covered by a run check)

- Browsing changes no record: true by construction (read-only queries), no test.
- Signed-in Apply path: blocked until the identity feature exists.
- Page-level error boundaries (`discover` error tile, `pets/[id]/error.tsx`) were not triggered in a browser; only the shared tile and the API 503 are tested.
- A malformed id such as `abc` renders the same visible page as the others, but its HTML differs from the missing-UUID and ineligible responses in the position of one internal framework chunk. Byte equality was verified for missing UUID and all ineligible states, not for malformed ids.
- Keyboard pass covered Discover only; screen reader behavior was not tested.
- Playwright e2e and axe specs of the landing were not run (browsers are not installed).
- 1280px width was not measured; 1470px and 375px were.
