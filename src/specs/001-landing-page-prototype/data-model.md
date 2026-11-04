# Data Model: PawLink Landing Page Prototype

**Date**: 2026-11-03 | **Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

All entities are static, fictional content compiled into the page. Nothing is stored, fetched, or submitted (FR-041, FR-042). The entities below are not records of the `pet`, `shelter`, `adoption`, or `intake` bounded contexts and must never be imported by them.

## IllustrativePet

| Field | Type | Rules |
|---|---|---|
| `id` | string slug | Unique, URL-safe |
| `name` | string | Fictional |
| `species` | `dog` or `cat` | Drives the species filter |
| `breed` | string | Free text |
| `ageLabel` | string | Approximate, e.g. "2 years" |
| `size` | `small`, `medium`, or `large` | |
| `sex` | `female` or `male` | Shown with an accessible text label, not a symbol alone |
| `traits` | 1 to 3 strings | Recorded temperament traits only |
| `unknownAttributes` | optional list of strings | Attributes shown as "not recorded yet" |
| `shelterId` | reference to `IllustrativeShelter` | Must exist |
| `area` | string | Generic and fictional, no real city or organization |
| `portrait` | image reference with alt text | One of the four supplied transparent clay illustrations; backdrop color is a presentation detail |

**Rules**
- There is no status field. Every pet is presented as published and available, so On Hold, Adopted, Not Ready, and waitlist states cannot be expressed (FR-017).
- There is no applicant, count, or favorite field (FR-017, FR-018).
- The collection holds 4 to 8 items and includes at least one dog and one cat (FR-013).
- Search matches `name`, `breed`, and `area`, case-insensitively, after trimming the query. Input is treated as plain text.

## IllustrativeShelter

| Field | Type | Rules |
|---|---|---|
| `id` | string slug | Unique |
| `name` | string | Fictional, labeled illustrative where shown |
| `area` | string | Generic |
| `policySummary` | string | One or two sentences that match the approved workflow (application, mandatory visit, handover confirmed by the shelter) |

## JourneyStep and Journey

| Field | Type | Rules |
|---|---|---|
| `journey` | `adoption` or `intake` | |
| `order` | integer from 1 | Sequential, no gaps |
| `title` | string | |
| `body` | string | Short explanation |
| `art` | optional image reference | Clay illustration with alt text, or decorative |

**Approved order** (the content test in tasks T040 checks this wording; if it changes here, update spec US3, FR-019, FR-020, and T040 together)
- Adoption: Discover a pet; Sign in and apply; Shelter reviews your application; Mandatory meet-and-greet visit; Arrange handover; Shelter confirms the handover and the adoption is complete.
- Intake: Sign in and submit a request; Shelter reviews it; Accepted for handover; Agree on a drop-off time; You bring the animal to the shelter; Shelter confirms it received the animal.

**Journey notes (required statements)**
- Adoption: approval to visit is not approval to adopt; the visit is mandatory; completion only after the shelter confirms the real handover; withdrawal is possible before completion; a cancelled or missed appointment does not by itself end an application.
- Intake: Owner Surrender and Found Animal are both named; acceptance is not receipt; the submitter brings the animal (no pick-up); a pet record is created only after the shelter confirms receipt; a finder is not presumed to be the owner.

## Capability

| Field | Type | Rules |
|---|---|---|
| `id` | string | |
| `title` | string | Only the seven approved capabilities (FR-022) |
| `summary` | string | |

Allowed titles: Pet Discovery; Shelter Profiles and Adoption Policies; Adoption Application tracking; Visit and Handover Coordination; Animal Intake and Surrender; AI-Powered Pet Matching; Adoption Guidance and FAQs.

## MatchingExample

| Field | Type | Rules |
|---|---|---|
| `request` | string | Example plain-language request |
| `interpretedCriteria` | list of `{ label, kind }` | `kind` is `required` or `preference` |
| `suggestion` | `{ petId, explanation, knownFacts, unknownFacts }` | Refers to an `IllustrativePet`; the explanation uses only recorded facts; at least one unknown fact (FR-024) |
| `limits` | list of statements | AI does not approve or reject; only available pets are suggested; shelters decide (FR-025) |

The example is static. It has no input and nothing is sent anywhere (FR-026).

## FaqItem

| Field | Type | Rules |
|---|---|---|
| `question` | string | |
| `answer` | string | Matches the approved requirements |
| `topic` | enum | One of: adoption steps, what to prepare, mandatory visit, tracking, withdrawing, intake preparation |

At least six items, covering every topic. A fixed note states that FAQ answers do not replace a shelter's official response (FR-028).

## IllustrativeStory

| Field | Type | Rules |
|---|---|---|
| `id` | string | |
| `title`, `quote`, `byline` | string | Fictional |
| `image` | image reference with alt text | |
| `label` | fixed string "Illustrative story" | Required |

No rating, review count, or real-outcome claim (FR-027).

## PrototypeNotice

| Field | Type | Rules |
|---|---|---|
| `actionKey` | enum | `sign-in`, `register`, `apply`, `intake-request` (only keys that a control on the page opens) |
| `realStep` | string | Name of the real product step |
| `message` | string | States that the step is unavailable in this demo |
| `nextSteps` | optional list | For `apply`: shelter review, mandatory visit, handover confirmed by the shelter |

A notice has no inputs and collects nothing (FR-012, FR-042).

## Navigation

Ordered list of `{ label, targetId }` for Pet showcase, How it works, AI Matching, and FAQ, plus header actions (Sign in, Register, Start your journey). Mirrors [contracts/page-contract.md](./contracts/page-contract.md).
