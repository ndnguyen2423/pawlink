# PawLink diagrams

This folder contains editable Mermaid source files only; rendered previews are not included. The diagrams express the rules in [PawLink project specification](../../requirements/current/PawLink-Project-Specification.md); if a business rule changes, update the specification and source diagram together. Each `.mmd` file was syntax-checked with Mermaid before delivery.

| Diagram | Purpose |
|---|---|
| `01-system-overview` | Main user, staff, discovery, adoption, intake, and shared-service paths |
| `02-pet-visibility` | Separate pet availability from listing publication and public visibility |
| `03-adoption-withdrawal` | Adoption application decisions, withdrawal, appointment cleanup, and hold release |
| `04-competing-applications` | Single hold, private waitlist, release, re-review, and completion |
| `05-appointment-lifecycle` | Proposal, confirmation, decline, cancellation, alternative time, completion, and no-show |
| `06-intake-workflow` | Intake review, withdrawal before receipt, appointment, and physical handover |
| `07-ai-matching` | Candidate visibility gate, grounded ranking, clarification, and fallback |
| `08-ddd-modular-monolith` | Proposed Next.js modular-monolith layers and infrastructure boundaries |
| `09-domain-model` | Conceptual PawLink records and their relationships; request type selects exactly one request subtype |

In `09-domain-model`, the `request_id` of each request subtype is also its foreign key to `BUSINESS_REQUEST`; the diagram labels it as a primary key and shows the relationship separately. Enforce that each `BUSINESS_REQUEST` has exactly one subtype in the application/database rules.

