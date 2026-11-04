# Interaction Contract: Behavior, Motion, Fallbacks, Accessibility

**Spec**: [../spec.md](../spec.md) | **Page contract**: [page-contract.md](./page-contract.md)

## Pet showcase

- Filter group: All, Dogs, Cats; one is selected at a time and exposes its pressed state.
- Search: trims, ignores case, matches name, breed, or area. Results update on every input and a polite live region announces the count. Text is never interpreted as markup.
- No match: the empty state appears and suggests clearing the search or choosing All.
- Card action opens a profile dialog. No save, favorite, share, status badge, or applicant data exists.

## Dialogs and notices

| Dialog | Opened by | Content | Closed by |
|---|---|---|---|
| Pet profile | "Meet [name]" | Name, species, breed, age, size, sex, traits, unknown attributes, illustrative shelter and area, label, "Apply to adopt" | Escape, close control, backdrop |
| Journey chooser | Start your journey, final call to action | Exactly two options, each leading to its journey | Escape, close control, backdrop, or choosing an option |
| Prototype notice | Sign in, Register, Apply to adopt, any submit/contact/schedule control | Real step name; "not available in this demo"; for apply, the approved next steps; no inputs | Escape, close control, backdrop |

Shared rules: one dialog at a time; focus moves into the dialog on open and returns to the trigger on close; background does not scroll; each dialog has an accessible title. Opening a notice from a pet dialog closes the pet dialog first, then restores focus to the original card control when the notice closes.

## FAQ

Native disclosure items. Enter or Space toggles; the expanded state is exposed to assistive technology; items are independent.

## Motion

| Effect | Behavior | Reduced motion | No 3D | No scripting |
|---|---|---|---|---|
| Section reveals | Staggered, eased, at most 1 s per element, reversible on scroll up | Instant or opacity-only | Unaffected | Content visible |
| Journey progress | Rail and current-step marker follow scroll through the journey | Stays live: follows scroll and updates directly, with no easing, smoothing, or transitions | Unaffected | Steps listed statically |
| Reading-progress bar | Thin fixed bar showing page progress | Stays live: follows scroll and updates directly, with no easing, smoothing, or transitions | Unaffected | Hidden |
| Value ribbon marquee | Continuous scroll; pauses on hover and focus | Static, wrapped, fully readable | Unaffected | Static |
| Hero ambient 3D | Drifting paws, hearts, sparkles; subtle pointer parallax (pointer devices); small scroll offset | Not started; static art | Static art, no error or blank area | Static art |
| Scrollbar styling | PawLink-colored rounded thumb on pink track, hover state | Unaffected | Unaffected | Unaffected |

**Informational indicators and decorative motion** (FR-034): the reading-progress bar, the journey rail, and the journey current-step marker are informational. They always reflect the scroll position, and under reduced motion they change directly with no easing, smoothing, interpolation, or animated transitions. Everything decorative is disabled under reduced motion: parallax, pointer-follow, scroll reveals and other scroll-scrubbed effects, the marquee, and the 3D scene.

Rules: animations never change scroll speed or direction and never block touch scrolling; only transform and opacity are animated; the hero reserves its space so nothing shifts when the scene starts or falls back; the scene pauses when off-screen or when the tab is hidden; it lowers detail and then stops itself if frames are slow.

## Navigation

Smooth scroll to the target (instant under reduced motion), target heading clear of the sticky header, keyboard focus moves to the target section, and the active nav item updates. A deep link opens at its section.

## Menu (below 1024 px)

The toggle exposes its expanded state.

- **Choosing an in-page link** closes the panel, scrolls to the section, and moves keyboard focus to that section (FR-033). Focus is not returned to the toggle afterwards.
- **Pressing Escape**, or **activating the toggle while the panel is open**, closes the panel without navigating and returns focus to the toggle.
- Choosing an action in the panel (Sign in, Register, Start your journey) closes the panel and opens its dialog, which follows the dialog focus rules above.

## Accessibility baseline

- Visible focus indicator on every interactive element; tab order follows visual order.
- Touch targets at least 44 by 44 px.
- Meaningful images have descriptive alt text using PawLink naming; decorative and animated layers are hidden from assistive technology.
- Text and essential controls meet 4.5:1 contrast (3:1 for large text and non-text controls).
- No horizontal scroll from 360 px up; content width is capped on very wide screens while backgrounds extend edge to edge.
