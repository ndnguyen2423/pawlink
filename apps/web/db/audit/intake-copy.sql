-- PAW-91. Use after 0011 on a read-only connection. Do not export private text.
SELECT p.id AS pet_id, p.listing_status, p.availability,
       coalesce(r.copied_name, false) AS copied_name,
       coalesce(r.copied_description, false) AS copied_description,
       labels.matches AS matching_photo_labels
FROM pets p
JOIN intake_requests i ON i.id = p.intake_request_id
LEFT JOIN pending_intake_copy r ON r.pet_id = p.id
CROSS JOIN LATERAL (
  SELECT count(*) AS matches FROM pet_photos f
  WHERE f.pet_id = p.id AND btrim(f.alt_text) = btrim(i.animal_name)
) labels
WHERE r.pet_id IS NOT NULL OR labels.matches > 0
ORDER BY p.id;
