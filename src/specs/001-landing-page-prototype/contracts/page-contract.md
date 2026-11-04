# Page Contract: Sections, Navigation, Labels

**Spec**: [../spec.md](../spec.md) | **Applies to**: the landing page at `/`

This contract states what a visitor and a test can rely on. It is not an API; the page exposes no endpoints.

## Sections (in order)

| # | Section | Anchor id | Required content | Spec refs |
|---|---|---|---|---|
| 1 | Header (sticky) | none | PawLink logo (returns to top); links to Pet showcase, How it works, AI Matching, FAQ; Sign in; Register; Start your journey | FR-006, FR-007 |
| 2 | Hero | `top` | Purpose statement; primary "Find a pet"; secondary "Rehome or report a found animal"; reused mascot art; ambient 3D layer | FR-010, FR-029 |
| 3 | Value ribbon | none | Short value phrases, scrolling | FR-031 |
| 4 | Pet showcase | `pets` | Illustrative label; species filter; search; 4 to 8 cards; empty state; profile dialog | FR-013 to FR-018 |
| 5 | Adoption journey | `adoption` | Six ordered steps; required statements; progress indicator | FR-019, FR-021 |
| 6 | Intake and Surrender journey | `intake` | Six ordered steps; both request types named; required statements; progress indicator | FR-020, FR-021 |
| 7 | What PawLink helps with | `capabilities` | Seven approved capabilities only | FR-022, FR-023 |
| 8 | AI Matching preview | `matching` | Illustrative label; example request; interpreted criteria; suggestion; unknown attribute; limits statement | FR-024 to FR-026 |
| 9 | Illustrative story | `stories` | One or two stories, each labeled | FR-027 |
| 10 | Guidance and FAQ | `faq` | At least six items; disclaimer note | FR-028 |
| 11 | Final call to action | `start` | Adopt or rehome choice | FR-011 |
| 12 | Footer | none | Section links; tagline; `.example` contact; prototype disclaimer; year; no social links | FR-009 |

"How it works" in the header scrolls to `adoption`. Each section's heading is reachable by keyboard and is not covered by the sticky header after navigation.

## Navigation behavior

- Header link and call-to-action targets: "Find a pet" → `pets`; "Rehome or report a found animal" → `intake`; journey chooser "I want to adopt" → `adoption`; "I need a shelter to take in an animal" → `intake`.
- The link for the section currently in view carries `aria-current="true"`.
- Below 1024 px the links move into a menu panel that also holds Sign in, Register, and Start your journey.
- A "Skip to content" link is the first focusable element.

## Required labels and statements

| Where | Exact intent |
|---|---|
| Pet showcase | "Illustrative profiles" label visible without interaction; each profile dialog shows "Illustrative profile" |
| Matching preview | Labeled as an illustrative preview |
| Story | "Illustrative story" |
| Footer | "PawLink PA2 prototype — all pets, shelters, stories, and quotes are illustrative" |
| Matching limits | AI suggests and explains but does not approve or reject adoptions; only available pets are suggested; shelters decide |
| FAQ | Answers are general guidance and do not replace a shelter's official response |

## Forbidden content (must never appear in visible text, title, metadata, alt text, or links)

- The old brand and mascot names, including variants and its domain.
- Health tracking, weight charts, vaccination schedules, daily-care routines, care reminders.
- Community or social-network features and links; star ratings; review counts.
- Pet states other than available (On Hold, Adopted, Not Ready, waitlisted), applicant counts or details.
- Payments, live chat, pick-up or rescue dispatch, calendar sync.
- Any form field that collects personal data.

## Metadata

Title and description name PawLink and say it is a prototype. Favicon is the PawLink mark. Document language is Vietnamese (`vi`), and all visitor-facing text is Vietnamese (FR-044).
