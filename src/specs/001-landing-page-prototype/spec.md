# Feature Specification: PawLink Landing Page Prototype (PA2 Demo)

**Feature Branch**: `feature/PAW-23-landing-page-prototype`

**Spec Directory**: `specs/001-landing-page-prototype`

**Jira**: PAW-23 — "PA2 - PawLink landing page prototype"

**Created**: 2026-11-03

**Status**: Approved for implementation (approved by the team on 2026-11-04)

**Input**: User description: "Create an English-language specification for a single-page PawLink landing-page prototype for the PA2 demo. Jira context: PAW-23, 'PA2 - PawLink landing page prototype'. Before drafting, read AGENTS.md, docs/requirements/Luồng Đồ Án.md, and src/.specify/memory/constitution.md. Use ~/Downloads/File/Milo-Miu as a visual reference (it's the visual draft for Pawlink); the folder contains Milo & Miu branding, so the specification must describe a PawLink-branded experience and re-usd assets from Milo-Miu. Enhance the reference prototype with animation scrolling (3.js. gsap), customize scroll bar,.. etc,... to create an appealing landing page. Specify user goals, page content and navigation, observable interactions, responsive expectations, and measurable user-focused success criteria. Keep the scope to a demo prototype. Align behavior with the approved PawLink requirements. Do not assume backend services, accounts, real adoption submissions, or real pet/shelter data. Clearly label any illustrative content. Do not carry over health tracking or social/community features unless the approved requirements and PAW-23 support them."

## Overview

PawLink connects people who want to adopt a pet, or who need a shelter to take in an animal, with shelters that manage those requests. This feature is a single public landing page, shown as a prototype in the PA2 demo. It introduces PawLink's purpose and its two approved workflows (Pet Adoption and Animal Intake & Surrender). It also presents AI-Powered Pet Matching and Adoption Guidance & FAQs as approved MVP capabilities.

The visual direction comes from the "Milo & Miu" visual draft: a sweet pastel palette, soft 3D clay-style illustrations, rounded typography, and a warm tone. The page carries PawLink branding only. It reuses the draft's illustrations, mascot artwork, fonts, palette, and icon motif. It adds scroll-driven motion, an interactive depth/3D hero scene, and a branded scrollbar so the demo looks polished.

The page is a front-end prototype. It has no backend, accounts, persisted submissions, or real pet or shelter data. Every pet, shelter, story, and quote on it is illustrative and labeled that way.

### Reference-to-PawLink content mapping

| Reference section (Milo & Miu) | PawLink landing page | Reason |
|---|---|---|
| Header, "Get started" | PawLink header with section navigation and a "Start your journey" call to action | Rebrand; CTA routes to the journey chooser |
| Hero with mascot duo | Hero with reused mascot artwork, PawLink headline, depth/3D scene | Reuse asset; enhancement requested |
| Pet cards, filter, search, save | Illustrative pet showcase with species filter and search; **no saving** | Pet Discovery is approved; favorites/saving are not in the approved MVP |
| "A little journey" 3 steps | Two guided journeys: Adoption and Intake & Surrender, following approved workflow steps | Must match approved workflows |
| Pet care bento (profile, health tracking, vaccination, daily care, reminders) | **Removed.** Replaced by a "What PawLink helps with" feature overview of approved MVP capabilities | Health tracking, vaccination, daily care, and reminders are not approved |
| Stories (testimonials, star rating) | Optional illustrative journey story, labeled fictional, **no star ratings** | Keeps warmth without implying real reviews |
| Community section, social buttons | **Removed.** Replaced by Adoption Guidance & FAQ | Social/community features are not approved |
| Final CTA | PawLink final CTA with adopt / rehome choice | Rebrand and align with workflows |
| Footer with brand guide link and socials | PawLink footer with section links, prototype disclaimer, `.example` contact | Remove socials; label prototype |

## Clarifications

### Session 2026-11-04

- Q: Which language should the page use? → A: Vietnamese, for all visitor-facing text, alt text, and the document language (team review of the prototype, 2026-11-04). See FR-044 and SC-014.
- Q: After choosing a link in the mobile menu, where should keyboard focus go, and where does it go when the menu closes without navigating? → A: Choosing an in-page link closes the menu and moves focus to the target section (FR-033). Escape, or activating the menu control while it is open, closes the menu and returns focus to the menu control. Focus is not returned to the menu control after a link has navigated (team decision, task T100).
- Q: Under reduced motion, should the reading-progress bar and the journey progress and current-step marker stop following scroll, or stay live? → A: They stay live as informational indicators and update directly with scroll position, without easing, smoothing, interpolation, or animated transitions. Decorative scroll-linked motion stays disabled (team decision, task T092).
- Review finding: text overlapped in the pet profile dialog, and the dialog kept the browser's default scrollbar. FR-032 now covers scrolling dialogs, and FR-038 is unchanged.

### Session 2026-11-03

- Q: Should the page header have a visible "Sign in" / "Register" control, or leave sign-in to appear only when a visitor tries to apply or submit a request? → A: Header shows "Sign in" and "Register" controls, both opening a prototype notice.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Understand what PawLink is and choose a path (Priority: P1)

A first-time visitor, such as a prospective adopter, a person who needs to rehome a pet, or a demo reviewer, opens the page. They learn what PawLink does from the hero section and choose whether they want to adopt or need a shelter to take in an animal.

**Why this priority**: The landing page's main job is to tell people what the product is and point them to the right journey. It also anchors the PA2 demo narrative.

**Independent Test**: Open the page at desktop and mobile widths. Without scrolling, confirm that the PawLink name, a one-sentence value statement, and calls to action for both paths are visible. Activate each call to action and confirm it leads to the matching content.

**Acceptance Scenarios**:

1. **Given** a visitor opens the page on a 1440 px wide screen, **When** the first screen loads, **Then** the PawLink logo, headline, supporting sentence, a primary "Find a pet" action, and a secondary "Rehome or report a found animal" action are visible without scrolling.
2. **Given** a visitor is on the page, **When** they activate "Find a pet", **Then** the page scrolls smoothly to the pet showcase section and the matching navigation item becomes highlighted.
3. **Given** a visitor is on the page, **When** they activate "Rehome or report a found animal", **Then** the page scrolls to the Intake & Surrender journey.
4. **Given** a visitor activates the header "Start your journey" action, **When** the journey chooser opens, **Then** it offers exactly two choices, "I want to adopt" and "I need a shelter to take in an animal", and each choice leads to its journey section.
5. **Given** any page content, **When** a reviewer inspects branding, **Then** no "Milo & Miu", "milo&miu", or `miloandmiu` text appears in visible text, page title, alt text, or links.

---

### User Story 2 - Browse illustrative pets ready for adoption (Priority: P1)

A prospective adopter scrolls to the pet showcase, filters by species, searches by name, breed, or area, and opens an illustrative pet profile to see recorded details and the shelter it belongs to.

**Why this priority**: Pet Discovery is the entry point of the approved adoption workflow and the most concrete thing to show in a demo.

**Independent Test**: Use only the pet showcase. Apply each filter, run matching and non-matching searches, open and close a profile with the mouse and with the keyboard, and confirm the counts and the empty state.

**Acceptance Scenarios**:

1. **Given** the showcase shows all illustrative pets, **When** the visitor selects "Cats", **Then** only cat profiles are shown and a screen-reader announcement states the number of results.
2. **Given** the visitor types a term that matches no pet, **When** results update, **Then** a friendly empty state appears and suggests clearing the search or choosing "All".
3. **Given** a pet card, **When** the visitor activates "Meet [name]", **Then** a profile dialog opens with the pet's name, species, approximate age, size, recorded temperament traits, illustrative shelter name and area, and an "Illustrative profile" label.
4. **Given** a profile dialog is open, **When** the visitor presses Escape or activates the close control, **Then** the dialog closes and focus returns to the control that opened it.
5. **Given** a profile dialog is open, **When** the visitor activates "Apply to adopt", **Then** a prototype notice explains that a real application requires signing in, that submissions are not part of this demo, and lists the approved next steps (shelter review → mandatory visit → handover confirmed by the shelter). No form data is collected.
6. **Given** any illustrative pet, **When** it is displayed, **Then** it is presented only as available for adoption. No pet is shown as "On Hold", "Adopted", waitlisted, or with applicant counts.

---

### User Story 3 - Learn how adoption and intake work (Priority: P1)

A visitor scrolls through two guided journeys that explain the approved steps for adoption and for intake/surrender. Scroll-linked animation reveals each step.

**Why this priority**: The page must reflect the approved business workflows accurately. It is what tells PawLink apart from a pet-listing site, and it is the main thing reviewers will check.

**Independent Test**: Scroll through both journeys and compare each step label and caption with the approved workflow in `docs/requirements/Luồng Đồ Án.md`. Repeat with reduced motion enabled.

**Acceptance Scenarios**:

1. **Given** the Adoption journey, **When** it is fully revealed, **Then** it shows these steps in order: Discover a pet → Sign in and apply → Shelter reviews your application → Mandatory meet-and-greet visit → Arrange handover → Shelter confirms the handover and the adoption is complete.
2. **Given** the Adoption journey copy, **When** read, **Then** it states that approval to visit is not approval to adopt, that the adoption is complete only after the shelter confirms the real handover, and that the applicant can withdraw at any stage before completion.
3. **Given** the Intake & Surrender journey, **When** it is fully revealed, **Then** it names both request types (Owner Surrender and Found Animal) and shows these steps in order: Sign in and submit a request → Shelter reviews it → Accepted for handover → Agree on a drop-off time → You bring the animal to the shelter → Shelter confirms it received the animal.
4. **Given** the Intake journey copy, **When** read, **Then** it states that acceptance does not mean the animal has been received, that the person submitting brings the animal to the shelter (PawLink does not offer pick-up), and that reporting a found animal does not make the finder its owner.
5. **Given** the visitor scrolls through a journey, **When** each step enters the viewport, **Then** a progress indicator advances and the step animates into view. **When** the visitor scrolls back up, **Then** the animation reverses smoothly without visual jumps.

---

### User Story 4 - Preview AI-assisted matching responsibly (Priority: P2)

A visitor sees how PawLink's AI Matching helps describe needs in plain language, and what it will and will not do.

**Why this priority**: AI Matching is an approved MVP capability and a key differentiator, but this prototype must not suggest that live AI or real decisions exist.

**Independent Test**: View the matching section and confirm that its example request, illustrative suggestion, "missing information" note, and limitation statements are present and labeled.

**Acceptance Scenarios**:

1. **Given** the matching section, **When** viewed, **Then** it shows an example natural-language request (e.g., "I live in an apartment and prefer a calm dog that doesn't need much daily exercise"), the criteria interpreted from it, and at least one illustrative suggested pet with a short explanation based on recorded traits.
2. **Given** an illustrative suggestion, **When** a recorded attribute is unknown, **Then** the preview says it is unknown ("Energy level: not recorded yet") rather than guessing.
3. **Given** the matching section, **When** read, **Then** it states plainly that AI suggestions do not approve or reject adoptions, only available pets are suggested, and shelters make every decision.
4. **Given** the matching preview, **When** the visitor views it, **Then** it is a static, clearly labeled illustrative example with no input field, and no visitor input is collected or sent anywhere.

---

### User Story 5 - Get answers from Adoption Guidance & FAQs (Priority: P2)

A visitor opens the FAQ to learn what to prepare before applying, why the visit is mandatory, how to track a request, and what to prepare before asking a shelter to take in an animal.

**Why this priority**: Guidance & FAQs is an approved MVP capability. It replaces the reference's community section and answers the questions visitors are most likely to have.

**Independent Test**: Expand and collapse each FAQ item with the mouse and keyboard, and confirm that the answers are consistent with the approved requirements.

**Acceptance Scenarios**:

1. **Given** the FAQ section, **When** viewed, **Then** it lists at least 6 questions covering: adoption steps, what to prepare before applying, the mandatory visit, tracking applications and appointments, withdrawing an application or request, and preparing an intake/surrender request.
2. **Given** a collapsed FAQ item, **When** activated by click, Enter, or Space, **Then** it expands, its expanded state is announced, and other items stay usable.
3. **Given** the FAQ, **When** read, **Then** a note states that FAQ answers are general guidance and do not replace a shelter's official response.

---

### User Story 6 - Enjoy a polished, branded, motion-rich experience (Priority: P2)

A demo audience member scrolls the page and sees cohesive PawLink branding, a depth-rich animated hero, scroll-linked reveals, a branded scrollbar, and a reading-progress indicator. Motion never gets in the way of reading or navigation.

**Why this priority**: PAW-23 asks for an appealing landing page, and motion is the main enhancement over the reference. It comes after the content stories because content accuracy matters more than visual effects.

**Independent Test**: Scroll the full page on a desktop browser with motion enabled, then with reduced motion enabled, then in a browser where 3D rendering is unavailable. Confirm that all content stays readable and usable in all three cases.

**Acceptance Scenarios**:

1. **Given** motion is enabled, **When** the hero loads, **Then** an ambient 3D layer of floating clay-style paws, hearts, and sparkles surrounds the reused 2D mascot artwork, drifts within 20 px of each object's resting position (one full drift cycle takes at least 8 seconds), shifts by at most 24 px in response to pointer movement on desktop, and shifts by at most 40 px in response to scroll position on all devices.
2. **Given** motion is enabled, **When** sections enter the viewport, **Then** headings, cards, and illustrations reveal with staggered, eased motion lasting no more than 1 second per element. Content is never hidden permanently if an animation fails to run.
3. **Given** the page is scrollable, **When** viewed on a desktop browser that supports scrollbar styling, **Then** the scrollbar uses PawLink colors (a rounded berry-rose thumb on a milk-pink track) and keeps a visible hover state. A thin reading-progress bar at the top shows how far the visitor has scrolled.
4. **Given** the operating system's reduced-motion preference is on, **When** the page loads, **Then** parallax, pointer-follow, decorative scroll-linked motion (scroll-scrubbed effects and scroll reveals), the auto-scrolling marquee, and 3D motion are disabled or replaced by instant or opacity-only transitions, and the hero shows a static image. The reading-progress bar and the journey progress and current-step marker are informational and stay live: they follow the scroll position and update directly, without easing, smoothing, interpolation, or animated transitions.
5. **Given** 3D rendering is unavailable or fails, **When** the page loads, **Then** the hero shows the static mascot artwork with no error message, blank area, or layout shift.
6. **Given** the visitor uses in-page navigation, **When** a link is activated, **Then** the page scrolls smoothly to the section (instantly under reduced motion), the section heading is not covered by the sticky header, and keyboard focus moves to that section.

---

### User Story 7 - Use the page comfortably on any screen and with assistive technology (Priority: P3)

A visitor on a phone, tablet, or desktop, or someone using a keyboard or screen reader, can reach all content and interactions.

**Why this priority**: The demo may be shown on several devices, and accessibility is a baseline quality expectation. It is P3 only because it runs across every other story.

**Independent Test**: Load the page at 360, 390, 768, 1024, and 1440 px widths. Complete the main flows with the keyboard only and with a screen reader.

**Acceptance Scenarios**:

1. **Given** a viewport between 360 px and 1440 px wide, **When** the page is shown, **Then** nothing scrolls horizontally and no text overlaps or is clipped.
2. **Given** a viewport narrower than 1024 px, **When** the visitor opens the menu control, **Then** a mobile navigation panel opens. Choosing an in-page link closes the panel, scrolls to the section, and moves keyboard focus to that section (FR-033); focus does not go back to the menu control. Pressing Escape, or activating the menu control while the panel is open, closes the panel without navigating and returns focus to the menu control.
3. **Given** a keyboard-only visitor, **When** they press Tab from the top of the page, **Then** a "Skip to content" link appears first, every interactive element shows a visible focus indicator, and the tab order follows the visual order.
4. **Given** a screen reader, **When** the visitor moves through the page, **Then** every meaningful image has descriptive alternative text, decorative motion elements are hidden from assistive technology, and dialogs announce their titles.

---

### Edge Cases

- **Reduced motion**: All content and interactions work. Only motion is removed or simplified.
- **3D rendering unsupported, disabled, or slow device**: The hero falls back to static artwork. If the animated scene cannot hold smooth motion, it lowers its detail or switches to the static fallback rather than making scrolling stutter.
- **Scripting disabled or animation failure**: All section content stays visible in reading order. Elements never stay invisible while waiting for an animation that never runs.
- **Slow network**: Text and layout appear first. Large illustrations reserve their space to avoid layout shift and show a soft placeholder until loaded.
- **Browsers without scrollbar styling**: The native scrollbar is shown. The reading-progress bar still works.
- **Touch devices**: Pointer-follow effects are not required. Scroll-linked effects must not block native scrolling or cause scroll-jacking (the page always scrolls at the visitor's own speed).
- **Very wide screens (> 1440 px)**: Content stays centered within a maximum width, and backgrounds extend edge to edge.
- **Deep link to a section** (e.g., `#faq`): The page opens at that section with its heading visible below the sticky header.
- **Dialogs**: Only one dialog is open at a time. Background content does not scroll while a dialog is open. Clicking the backdrop or pressing Escape closes it.
- **Search input**: Leading and trailing spaces are ignored and matching is case-insensitive. Text that looks like markup is treated as plain text and never rendered as page content.
- **Prototype actions** (sign in, apply, submit request, contact): Each one opens a prototype notice. None appears to succeed, and none collects personal data.

## Requirements *(mandatory)*

### Functional Requirements

**Branding and assets**

- **FR-001**: The page MUST present PawLink as the only product brand in the visible logo/wordmark, page title, browser tab icon, metadata, alt text, copy, and footer.
- **FR-002**: The page MUST reuse visual assets from the Milo & Miu draft: mascot artwork, clay illustrations, illustrative pet portraits, story imagery, the paw-and-heart icon motif, the color palette, and the licensed typefaces. Wordmark, copy, and alt text that contain the old brand name MUST be replaced.
- **FR-003**: Reused fonts MUST keep their license files with the shipped assets.
- **FR-004**: Text and interactive controls MUST use the reference palette's high-contrast pairs (e.g., deep plum text on milk canvas; white on berry-rose buttons). Pastel colors MUST be used mainly for surfaces and illustrations.

**Page structure and navigation**

- **FR-005**: The page MUST be a single scrollable page with these sections in order: Header, Hero, Value ribbon, Pet showcase, Adoption journey, Intake & Surrender journey, What PawLink helps with, AI Matching preview, Illustrative story, Guidance & FAQ, Final call to action, Footer.
- **FR-006**: The header MUST stay available while scrolling (sticky). It MUST contain the PawLink logo (which returns to the top), links to the Pet showcase, How it works (journeys), AI Matching, and FAQ, "Sign in" and "Register" controls, and a "Start your journey" action. "Sign in" and "Register" open a prototype notice (FR-012).
- **FR-007**: The header navigation MUST highlight the section currently in view.
- **FR-008**: Below 1024 px width, the header navigation MUST collapse into a menu control that opens an accessible navigation panel. The panel MUST include the "Sign in", "Register", and "Start your journey" actions. Choosing a link in the panel closes it and applies FR-033 (focus moves to the target section, never back to the menu control). Closing the panel without navigating, by pressing Escape or by activating the menu control while it is open, returns focus to the menu control.
- **FR-009**: The footer MUST include section links, the tagline, a contact address on an `.example` domain, the text "PawLink PA2 prototype — all pets, shelters, stories, and quotes are illustrative", and the current year. It MUST NOT include social-network links.

**Hero and calls to action**

- **FR-010**: The hero MUST state PawLink's purpose (connecting adopters and people who need to rehome or report animals with shelters). It MUST offer a primary "Find a pet" action and a secondary "Rehome or report a found animal" action.
- **FR-011**: The "Start your journey" and final call-to-action controls MUST open a journey chooser with two options: adopt, or ask a shelter to take in an animal. Each option scrolls to its journey section.
- **FR-012**: Any control that represents an action needing an account or a backend (sign in, register, apply, submit intake request, contact a shelter, schedule a visit) MUST open a prototype notice. The notice names the real-product step, says it is not available in this demo, and collects no input.

**Pet showcase (illustrative Pet Discovery)**

- **FR-013**: The showcase MUST display 4 to 8 illustrative pet profiles, including both dogs and cats. Each profile has a name, species, approximate age, size, sex, 1–3 recorded temperament traits, an illustrative shelter name, and an area. The showcase MUST show an "Illustrative profiles" label.
- **FR-014**: The showcase MUST provide species filters (All, Dogs, Cats) and a search that matches name, breed, or area. It MUST update results immediately and announce the result count to assistive technology.
- **FR-015**: When no profile matches, the showcase MUST show an empty state with guidance to change the search or filter.
- **FR-016**: Each profile MUST open a detail dialog with the profile fields, an illustrative shelter summary, an "Apply to adopt" action (handled by FR-012), and an "Illustrative profile" label.
- **FR-017**: Every illustrative pet MUST be presented as published and available. The page MUST NOT show any pet as On Hold, Adopted, Not Ready, or waitlisted, and MUST NOT show applicant counts or other applicants' details.
- **FR-018**: The showcase MUST NOT offer save, favorite, or share features.

**Workflow journeys**

- **FR-019**: The Adoption journey MUST show the six approved steps listed in User Story 3, Scenario 1, in order. It MUST state: approval to visit is not completion; the visit is mandatory before handover; adoption completes only after the shelter confirms the real handover; the applicant can withdraw before completion; and a cancelled or missed appointment does not by itself end an application.
- **FR-020**: The Intake & Surrender journey MUST show the approved steps listed in User Story 3, Scenario 3, in order. It MUST name Owner Surrender and Found Animal, and state: acceptance is not receipt; the submitter brings the animal to the shelter (no pick-up service); the shelter creates a pet record only after confirming receipt; and a finder is not presumed to be the owner.
- **FR-021**: Each journey MUST show a scroll-linked progress indicator that marks the current step.

**Capabilities overview**

- **FR-022**: The "What PawLink helps with" section MUST describe only approved MVP capabilities: Pet Discovery, Shelter Profiles & Adoption Policies, Adoption Application tracking, Visit & Handover Coordination, Animal Intake & Surrender, AI-Powered Pet Matching, and Adoption Guidance & FAQs.
- **FR-023**: The page MUST NOT present health tracking, weight charts, vaccination schedules, daily-care routines, care reminders, community/social features, live chat, payments, pick-up/rescue dispatch, or third-party calendar sync as PawLink features.

**AI Matching preview**

- **FR-024**: The AI Matching section MUST show an example plain-language request, the criteria interpreted from it, at least one illustrative suggestion with an explanation based on recorded traits, and at least one attribute marked as unknown. It MUST be labeled as an illustrative preview.
- **FR-025**: The section MUST state that AI suggests and explains but does not approve or reject adoptions, suggests only available pets, and leaves decisions to shelters.
- **FR-026**: The AI Matching preview MUST be a static illustrative example with no text input. No visitor-entered data may be collected, sent, or stored.

**Story and guidance**

- **FR-027**: The page MUST include one to two illustrative journey stories, each labeled "Illustrative story". Stories MUST NOT show star ratings, review counts, or claims of real outcomes.
- **FR-028**: The Guidance & FAQ section MUST provide at least 6 expandable questions on the topics in User Story 5. Answers MUST match the approved requirements, and the section MUST include the note that FAQ answers do not replace a shelter's official response.

**Motion and visual enhancements**

- **FR-029**: The hero MUST include an ambient 3D scene of floating clay-style paws, hearts, and sparkles around the reused 2D mascot artwork. Objects drift within 20 px of their resting position (one full drift cycle takes at least 8 seconds), rotate no faster than one full turn per 20 seconds, shift by at most 24 px in response to pointer movement on pointer devices, and shift by at most 40 px in response to scroll position. A fully three-dimensional mascot model is out of scope.
- **FR-030**: Sections MUST reveal content with scroll-linked, eased, staggered motion. Animations play forward while scrolling down and reverse while scrolling up, and never take over native scroll speed or direction.
- **FR-031**: The value ribbon MUST scroll continuously as a marquee. It MUST pause on hover or focus and remain readable.
- **FR-032**: The page MUST style the scrollbar with PawLink colors on browsers that support it and MUST show a reading-progress bar at the top of the viewport. The scrollbar styling also applies to any panel that scrolls on its own, such as a profile dialog.
- **FR-033**: In-page navigation MUST scroll smoothly, offset for the sticky header, and move keyboard focus to the target section.
- **FR-034**: When the reduced-motion preference is on, the page MUST disable parallax, pointer-follow, decorative scroll-linked motion (scroll-scrubbed effects and scroll reveals), the marquee, and 3D motion, and use instant or opacity-only transitions. Informational position indicators (the reading-progress bar, the journey progress rail, and the journey current-step marker) MUST stay live: they reflect the scroll position and update directly, without easing, smoothing, interpolation, or animated transitions.
- **FR-035**: When 3D rendering is unavailable or fails, the hero MUST show static artwork with no visible error and no layout shift.
- **FR-036**: All content MUST stay visible and readable if animations do not run.

**Responsiveness and accessibility**

- **FR-037**: The layout MUST adapt from 360 px to 1440 px and above with no horizontal scroll: below 768 px, sections stack in one column and pet cards show two per row; from 768 to 1023 px, the hero stacks (copy above art), journeys show as one vertical list, and pet cards show two per row; from 1024 px up, the hero is two columns and pet cards show four per row (two rows of four).
- **FR-038**: All interactive elements MUST be keyboard operable and have a visible focus indicator and an accessible name. Dialogs MUST trap focus, close on Escape, and return focus to their trigger.
- **FR-039**: Meaningful images MUST have descriptive alt text that uses PawLink naming. Decorative and animated layers MUST be hidden from assistive technology.
- **FR-040**: Touch targets MUST be at least 44 × 44 px.

**Prototype boundaries and privacy**

- **FR-041**: The page MUST NOT call any backend service, create accounts, submit or persist applications or intake requests, or load real pet, shelter, or user data.
- **FR-042**: The page MUST NOT collect personal information. It MUST NOT store visitor data beyond non-personal display preferences, if any.
- **FR-043**: All pet, shelter, story, quote, and contact content MUST be fictional and labeled illustrative where shown.
- **FR-044**: All visitor-facing text MUST be in Vietnamese: headings, body copy, buttons, labels, placeholders, dialog text, alt text, accessible names, the page title and description, and the document language. Only the brand name "PawLink" and the abbreviation "AI" appear as they are. Text MUST render with correct Vietnamese diacritics and without overlapping or clipped glyphs.

### Key Entities *(illustrative, local to the prototype)*

- **Illustrative Pet Profile**: A fictional pet shown in the showcase and matching preview. Attributes: name, species, breed, approximate age, size, sex, temperament traits, optional unknown attributes, illustrative shelter, area, portrait. Always presented as published and available.
- **Illustrative Shelter**: A fictional shelter name, area, and short adoption-policy summary attached to pet profiles. Not a real organization.
- **Journey Step**: An ordered step in the Adoption or Intake journey, with a title, a short explanation, and an illustration, taken from the approved workflow.
- **FAQ Item**: A question and answer drawn from the approved Adoption Guidance & FAQs scope.
- **Illustrative Story**: A fictional adoption narrative with an image, quote, and "Illustrative story" label.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a 5-second test with a group of at least 5 viewers who have not seen the page, at least 80% of the group (4 of 5) can correctly say that PawLink connects people with shelters for adoption and for rehoming or found animals.
- **SC-002**: In the same group, at least 80% reach the pet showcase or the intake journey from the first screen in one action and under 10 seconds.
- **SC-003**: In the same group, at least 80% correctly state, after reading the journeys, that an adoption is complete only after the shelter confirms the handover and that an accepted intake request does not mean the animal has been received.
- **SC-004**: 100% of the approved adoption and intake steps appear in the correct order, and a reviewer finds zero statements that contradict `docs/requirements/Luồng Đồ Án.md`.
- **SC-005**: Zero occurrences of the old brand name in visible text, metadata, or alt text, and zero health-tracking, vaccination, daily-care, reminder, or social/community feature claims.
- **SC-006**: Every illustrative pet, shelter, story, and matching example carries an "illustrative" label that a viewer can see without opening developer tools.
- **SC-007**: The first screen's text and calls to action become visible within 2.5 seconds on a typical mid-range laptop on a home broadband connection, and scrolling feels smooth (no visible stutter) through the full page on the same device.
- **SC-008**: During load and the first scroll, visible layout shift stays at or below 0.1 (the standard "good" threshold), and no content jumps after the first screen appears. Measured on the production build.
- **SC-009**: At widths of 360, 390, 768, 1024, and 1440 px, there is no horizontal scrolling and no overlapping or clipped text.
- **SC-010**: A keyboard-only user can reach and operate 100% of the interactive controls (navigation, filters, search, pet dialogs, journey chooser, FAQ, menu) and close every dialog with Escape.
- **SC-011**: With reduced motion on, and separately with 3D rendering unavailable, 100% of the content and interactions remain available, and none of the motion types listed in FR-034 play.
- **SC-012**: Text and essential controls meet at least a 4.5:1 contrast ratio (3:1 for large text and non-text controls).
- **SC-013**: In the PA2 demo, the presenter can walk through hero → pets → journeys → AI Matching → FAQ → final call to action in under 3 minutes with no visible errors, broken images, or unresponsive controls.
- **SC-014**: A scan of the rendered page, its dialogs, and its attributes finds no English words other than the brand name "PawLink", "AI", and fictional proper names, and the document language is Vietnamese.

## Assumptions

- **Audience**: The page is for the PA2 demo audience (instructors, team, peers) and for future prospective adopters or people rehoming animals. It is presented as a prototype, not a live service.
- **Language**: All visitor-facing text is in Vietnamese. The first draft assumed English only; the team changed this on 2026-11-04 after reviewing the prototype. This specification, the plan, and the other project documents stay in English. Quoted English interface strings in this specification identify a string by its meaning; the Vietnamese wording is in `apps/web/src/landing/content/` and is checked by tests. "Trạm cứu hộ" is the term for a shelter. Other languages are out of scope.
- **Brand assets**: The Milo & Miu draft is the team's own visual draft for PawLink, and its illustrations and mascot artwork may be reused. The bundled fonts are reused under their included SIL Open Font License. The outlined "milo&miu" wordmark is not reused; a PawLink wordmark replaces it, and the paw-and-heart icon may serve as the PawLink mark.
- **Mascots**: The reused dog and cat mascots appear without the names "Milo" and "Miu" (or are described generically as "PawLink's friends") so that the PawLink brand stays unambiguous.
- **Illustrative data**: Pet names, breeds, ages, areas, and shelters are fictional. Areas are generic (e.g., "District 7") and do not refer to real shelters. The reference's US city locations may be replaced.
- **Prototype actions**: Sign-in, application, intake, scheduling, and contact actions are represented only by prototype notices. There is no form entry.
- **Removed reference features**: Saving or favoriting pets, the "Explore App" care dashboard, health tracking, vaccination, daily care, reminders, community cards, social buttons, star ratings, and the brand-guide link are removed because they are not in the approved MVP or PAW-23.
- **Tool preferences**: The team allows external packages, such as a 3D-rendering library and a scroll-animation library, when they make the prototype better. Choosing specific packages and justifying them against the constitution's rule on new dependencies is deferred to planning.
- **Hosting and placement**: Whether the page lives in the existing web app or as a standalone demo artifact is decided during planning. This spec does not depend on that choice.
- **Browsers**: The target is current desktop Chrome, Edge, Safari, and Firefox, plus current mobile Safari and Chrome. Older browsers get the static, reduced-motion experience.
- **Performance baseline**: The reference device for performance checks is a Mac M5 with 16 GB of RAM running current Chrome, or the demo laptop (named when measured), on a home broadband connection. "Typical mid-range laptop" in the success criteria means this reference device.
- **Dependencies**: The approved business baseline (`docs/requirements/Luồng Đồ Án.md`), the ratified constitution, and the Milo & Miu asset folder stay available and unchanged during this feature.
- **Out of scope**: A fully 3D mascot model, free-text or scripted AI Matching interaction, backend, authentication, real data, real AI calls, analytics or tracking, SEO beyond basic metadata, dark mode, CMS-managed content, and any functionality beyond this single landing page.
