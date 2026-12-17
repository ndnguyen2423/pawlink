-- UC23 creates an unnamed internal record. A public listing still needs a name.
ALTER TABLE pets DROP CONSTRAINT pets_name_check,
  ADD CONSTRAINT pets_name_check CHECK (
    length(name) BETWEEN 1 AND 80 OR
    (name = '' AND intake_request_id IS NOT NULL AND listing_status <> 'Published')
  );

-- The former uploader used the pet name as alt text. A later rename did not
-- update those labels. Remove inherited labels even for already edited pets.
UPDATE pet_photos f
SET alt_text = 'Ảnh thú cưng'
FROM pets p JOIN intake_requests i ON i.id = p.intake_request_id
WHERE f.pet_id = p.id AND btrim(f.alt_text) = btrim(i.animal_name);

-- Keep private originals, distinct staff edits, hold state and the UC23 link.
-- Matching text has no reliable authorship history. Withdraw affected live
-- listings for staff review. Updating the row also invalidates old editor forms.
UPDATE pets p
SET name = CASE WHEN btrim(p.name) = btrim(i.animal_name) THEN '' ELSE p.name END,
    description = CASE WHEN btrim(p.description) = btrim(i.description) THEN NULL ELSE p.description END,
    listing_status = CASE WHEN p.listing_status = 'Published' THEN 'Hidden' ELSE p.listing_status END
FROM intake_requests i
WHERE p.intake_request_id = i.id
  AND (btrim(p.name) = btrim(i.animal_name) OR btrim(p.description) = btrim(i.description));
