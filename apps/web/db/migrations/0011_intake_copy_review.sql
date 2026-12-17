-- 0010 may already be recorded on a development database. Do not replay it.
-- Only a staff save of an individual pet can mark its public text as reviewed.
ALTER TABLE pets ADD COLUMN intake_copy_reviewed boolean NOT NULL DEFAULT false;

-- Expose only pet IDs and match flags to readers, never the private source.
-- Both types of intake used the same two free-text fields before PAW-91.
CREATE VIEW pending_intake_copy AS
SELECT p.id AS pet_id,
       btrim(p.name) = btrim(i.animal_name) AS copied_name,
       coalesce(btrim(p.description) = btrim(i.description), false) AS copied_description
FROM pets p JOIN intake_requests i ON i.id = p.intake_request_id
WHERE NOT p.intake_copy_reviewed
  AND (btrim(p.name) = btrim(i.animal_name)
       OR btrim(p.description) = btrim(i.description));
