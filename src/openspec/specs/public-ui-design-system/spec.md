# public-ui-design-system Specification

## Purpose

Defines the claymorphism visual system for PawLink's public screens and landing page: palette, soft surfaces, language, assets, and accessibility floors. It keeps the style of the existing landing prototype instead of introducing a new one.

## Requirements

### Requirement: Palette and tokens from the PawLink prototype
The design system SHALL define its color, radius, shadow, and type tokens once in a shared token set, taken from the PawLink prototype (background, plum, text, muted, rose, strawberry, pink, mint, lavender, butter, cream, border, line, focus). Screens SHALL use those tokens and SHALL NOT hard-code colors.

#### Scenario: Single token source
- **WHEN** a public screen needs a color
- **THEN** it takes the value from the shared token set rather than a literal

### Requirement: Claymorphism surfaces
Cards, buttons, inputs, chips, and tags SHALL use the clay language of the prototype: soft pastel fills, large corner radii (cards 22px or more, containers up to 28px), pill-shaped buttons and chips, and soft diffuse shadows. The system SHALL NOT use thick dark outlines or hard offset shadows.

#### Scenario: Card style
- **WHEN** a pet card is rendered
- **THEN** it has a large radius, a pastel backdrop behind the illustration, and a soft diffuse shadow with no hard offset

#### Scenario: Pill controls
- **WHEN** filter chips, the search field, and primary buttons are rendered
- **THEN** they are pill-shaped and keep a minimum 44px touch height

### Requirement: Responsive card grid
Discover SHALL lay pet cards out in a grid that shows two cards per row below 1024px and four cards per row from 1024px, and SHALL never scroll horizontally at 375px width. Other sections of the public pages SHALL collapse to a single readable column on narrow screens.

#### Scenario: Wide screen
- **WHEN** the viewport is 1280px wide
- **THEN** the Discover grid shows four cards per row

#### Scenario: Phone screen
- **WHEN** the viewport is 375px wide
- **THEN** the Discover grid shows two cards per row and the page has no horizontal scroll

### Requirement: Assets reused from the prototype
Photos, illustrations, brand marks, and the Nunito font used by the public screens SHALL be the assets of the prototype branch, served locally (no external font or image host), with their recorded sources and licenses kept alongside them. Seeded pets SHALL use the clay pet illustrations as their photos with descriptive alternative text.

#### Scenario: Local assets
- **WHEN** a public page loads
- **THEN** its fonts and images are served from the application's own origin

#### Scenario: Pet illustration alt text
- **WHEN** a seeded pet's photo is rendered
- **THEN** it has a descriptive text alternative in Vietnamese

### Requirement: Vietnamese visitor-facing text
The public screens, including Discover, Pet Detail, their empty, error, and unavailable states, and the landing page, SHALL present visitor-facing text in Vietnamese, with the document language set to Vietnamese. Enumerated recorded values (species, age group, size, sex) SHALL be shown with Vietnamese labels.

#### Scenario: Document language
- **WHEN** any public page is opened
- **THEN** the document language is Vietnamese and visitor-facing labels are Vietnamese

#### Scenario: Unknown value label
- **GIVEN** a pet with a missing recorded attribute
- **WHEN** its card or detail is rendered
- **THEN** the value is labelled "Chưa rõ" and not guessed

### Requirement: Accessibility floors
Text and interactive elements SHALL meet WCAG 2.2 AA contrast (4.5:1 for body text, 3:1 for large text and component boundaries). Every interactive element SHALL be keyboard reachable with a visible focus indicator. Filter, search, and Apply controls SHALL have accessible names. Pet photos SHALL have text alternatives, and state SHALL NOT be conveyed by color alone. Motion SHALL respect the reduced-motion preference.

#### Scenario: Keyboard use
- **WHEN** an actor navigates Discover and Pet Detail using only the keyboard
- **THEN** every control is reachable in a logical order and shows a visible focus ring

#### Scenario: Contrast
- **WHEN** token pairs used for text on a background are checked
- **THEN** each pair meets its required contrast ratio

#### Scenario: Reduced motion
- **GIVEN** the visitor prefers reduced motion
- **WHEN** a page with animation loads
- **THEN** non-essential animation is not played

### Requirement: Prototype landing page at the root
The landing page at `/` SHALL be the prototype landing page ported with its existing content, behavior, and styles, and SHALL link visitors to Discover. Its illustrative pets SHALL stay presentation-only and SHALL NOT bypass the visibility gate of the catalogue.

#### Scenario: Landing available
- **WHEN** a visitor opens `/`
- **THEN** the prototype landing page is shown in the clay style and offers a way to Discover

#### Scenario: Landing does not replace the catalogue
- **WHEN** a visitor looks for the list of adoptable pets
- **THEN** the authoritative list is Discover, which is gated by the server
