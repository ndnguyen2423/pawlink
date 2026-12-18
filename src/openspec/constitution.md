# PawLink Constitution

## Core Principles

### I. Modular Monolith and Bounded-Context Ownership

PawLink MUST remain a single full-stack Next.js application in a pnpm/Turborepo
workspace unless a reviewed feature specification and team approval authorize a
structural change. Each bounded context MUST own its business rules and expose
only stable contracts to other contexts. Domain code MUST remain independent of
Next.js, React, and persistence libraries. Generic cross-context utilities MAY
live in `shared/`; business concepts MUST remain in their owning context.

### II. Approved Business Rules and Consistent Lifecycles

The approved business baseline in `docs/requirements/Luồng Đồ Án.md` governs
product behavior. Public discovery MUST return only pets whose listing is
`Published` and availability is `Available`. Intake MUST become `Received`,
and create or activate its pet record, only after staff confirms physical
handover. Adoption MUST become `Completed` only after staff confirms the real
handover. Appointment cancellation or no-show MUST NOT by itself terminate an
adoption or intake request. Reservation and waitlist changes MUST stay
consistent under concurrent requests.

### III. Server-Side Security and Privacy

Authentication, ownership, and shelter scope MUST be enforced by server-side
application logic for every protected operation. Users MUST access only their
own requests; staff MUST access only data belonging to shelters for which they
are authorized. All untrusted inputs MUST be validated, secrets MUST stay out
of version control, and personal information sent to external services MUST be
limited to what the reviewed use case requires.

### IV. Grounded AI; Human Decisions

AI matching MUST use recorded facts, identify missing attributes, and handle
service failures and invalid output. AI MUST NOT approve, reject, or otherwise
make adoption decisions. Students MUST understand and validate AI-assisted
code. AI usage records MUST identify the tool and model, time, prompts or
transcript, affected content, human edits, validation, and supporting evidence.
No report, result, test, or evidence may be fabricated, and AI MUST NOT write
an entire course report.

### V. Spec-Driven and Verifiable Delivery

Every product feature MUST have an approved, testable specification before
implementation. Implementation MUST follow the reviewed tasks and acceptance
criteria, and relevant checks MUST cover permissions, lifecycle transitions,
privacy boundaries, and failure paths. Contributors MUST report only checks
that were actually run and MUST resolve conflicts with the approved business
baseline before coding.

## Product and Technical Constraints

- The product is a modular monolith with one app at `apps/web`. Its seven
  bounded contexts are `identity`, `shelter`, `pet`, `adoption`, `intake`,
  `appointment`, and `matching`.
- Each context MUST separate `domain`, `application`, and `infrastructure`.
  Route Handlers and Server Actions MUST remain thin entry points into
  application use cases. A context MUST NOT import another context's internal
  implementation.
- Shared UI and tooling belong in `packages/`. PostgreSQL is local development
  infrastructure only. A reviewed feature specification MUST justify any new
  ORM, database schema, service, or external provider before it is added.
- The team baseline is Node.js 24 and pnpm 10.32.1. Markdown and MDX MUST stay
  excluded from Prettier and Husky formatting.

## Feature Workflow and Quality Gates

- OpenSpec artifacts MUST remain under `src/openspec/`. For each feature,
  contributors MUST follow the team's OpenSpec workflow: optionally explore;
  propose a change; review or update its proposal, delta specifications,
  optional design, and tasks; apply approved tasks; sync accepted specifications
  to the main specs; and archive the change after implementation and relevant
  checks. Requirements and acceptance scenarios MUST remain with the relevant
  OpenSpec change.
- A Jira task MUST exist before work begins and have exactly one assignee.
  Use `feature/<JIRA-KEY>-<short-name>` or
  `chore/<JIRA-KEY>-<short-name>` branches from `dev`. A different team member
  MUST review each change before it merges into `dev`; reviewed integration
  goes to `main` only after checks and review.
- Tests and other checks MUST be derived from acceptance criteria. Contributors
  MUST record actual outcomes and MUST NOT present a proposed check as a passed
  check.
- Course deliverables MUST use English Markdown and Mermaid diagrams where
  appropriate. Each report section MUST identify who performed, reviewed, and
  edited it. Submit Markdown sources and PDF exports when required. Required
  `Changes.md` files and OpenSpec-derived acceptance and test scenarios MUST
  be retained with their respective PA submissions and reviewed or refined
  for PA5.
- After every OpenSpec change is archived, append that change's AI usage record
  to `docs/AI-LOG.md`. The log MUST preserve prompts or a durable transcript
  reference, tool/model/version, local date and time with timezone, purpose,
  affected content, human edits, validation, and evidence. Unknown metadata
  MUST be marked `Unknown` and confirmed with the person who used the tool. The
  log does not replace the AI Usage Notes appendix in a PA submission.

## Governance

This constitution defines engineering and delivery principles; it does not
override the approved business baseline. A proposed change to a business rule
MUST document its reason and impact, update the affected requirement and
acceptance criteria, and receive team review before implementation. A proposed
constitution amendment MUST be recorded in Jira, reviewed by the team, and
versioned before it takes effect. MAJOR increments signal incompatible changes
to principles; MINOR increments add a principle or materially expand guidance;
PATCH increments clarify wording without changing meaning. Compliance MUST be
reviewed during specification review and code review.

The team has approved and ratified this constitution. The last-amended date
records the date of the latest approved text change.

**Version**: 1.1.0 | **Ratified**: 2026-11-03 | **Last Amended**: 2026-11-06
