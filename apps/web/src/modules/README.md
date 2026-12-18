# Bounded contexts

Each context owns its domain rules and application use cases. Its `infrastructure/` layer implements adapters and repository ports introduced by reviewed feature specs. Do not import another context's internal implementation; communicate through stable contracts and identifiers.

| Context       | Owns                                                                             |
| ------------- | -------------------------------------------------------------------------------- |
| `identity`    | User identity, staff membership, and access policy                               |
| `shelter`     | Shelter profile, contact information, and published policies                     |
| `pet`         | Internal pet records, availability, and public listings                          |
| `adoption`    | Adoption applications, reviews, reservations, and waitlists                      |
| `intake`      | Owner Surrender and Found Animal requests and physical receipt confirmation      |
| `appointment` | Visit/handover proposals, status changes, and history                            |
| `matching`    | Criteria interpretation, eligible candidates, ranking, and grounded explanations |

## Layer responsibilities

- `domain/`: domain entities, value objects, invariants, and domain policies. It has no Next.js, React, or persistence-library dependencies.
- `application/`: use cases, input/output models, orchestration, and ports required by the use cases.
- `infrastructure/`: concrete database, notification, and AI-provider adapters. Add persistence libraries only when a reviewed feature spec chooses them.

Do not place business rules in App Router pages, Route Handlers, or Server Actions. Keep `src/shared/` for code that is genuinely generic across contexts.
