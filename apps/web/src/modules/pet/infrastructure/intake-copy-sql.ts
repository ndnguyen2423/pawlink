// Shared projections for queries using pets p. A pending version cannot be
// submitted from an editor opened before the privacy guard was deployed.
export const REVIEW_JOIN = "LEFT JOIN pending_intake_copy r ON r.pet_id=p.id";
export const REVIEW_VERSION =
  "p.xmin::text || CASE WHEN r.pet_id IS NULL THEN '' ELSE ':review' END";
export const EDITABLE_NAME = "CASE WHEN r.copied_name THEN '' ELSE p.name END";
