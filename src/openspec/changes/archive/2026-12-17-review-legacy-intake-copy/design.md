## Context

Intake names and descriptions were once copied automatically. The original uploader also used names as photo labels. Existing migrations are tracked by filename.

## Goals / Non-Goals

Keep stored records intact during rollout. Avoid inferring consent from an old match. Do not attempt to classify arbitrary prose, change requests, or restore values removed by a previously run migration.

## Decisions

- Keep only the name constraint in 0010. Use a separate DDL-only 0011 so databases that already recorded 0010 also receive the guard. Add a boolean for individually saved public copy, default false, and a read-only view of matching fields with IDs and flags only. A distinct edited name or description survives. A separate audit SELECT reports risks without original text.
- Exclude unresolved records before search, counts, detail, photos, matching and adoption. Mask inherited fields in the editor. Require a fresh scoped save of public fields before eligibility. This allows staff to type the same valid name after review. Reject old forms by distinguishing unresolved versions. Derive linked photo labels from the public name, including when labels predate a rename.
- Only a deliberate save by authorised staff changes a single pet. Preserve availability and listing state. Explain that saving an already Published and Available pet restores visibility. A draft still needs explicit publication.

## Risks / Trade-offs

Exact trimmed matches can include independently chosen values. The guard favours privacy until staff review those records. Stop old writers before rollout. Review the DDL and read-only audit with the team before running on shared data. Never replay the superseded migration or attempt an automatic reversal.
