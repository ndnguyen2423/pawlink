-- UC23 creates an unnamed internal record. A public listing still needs a name.
ALTER TABLE pets DROP CONSTRAINT pets_name_check,
  ADD CONSTRAINT pets_name_check CHECK (
    length(name) BETWEEN 1 AND 80 OR
    (name = '' AND intake_request_id IS NOT NULL AND listing_status <> 'Published')
  );

-- Never rewrite existing pets or photos here. Run db/audit/intake-copy.sql
-- after 0011 to inspect potential copies without displaying private text.
