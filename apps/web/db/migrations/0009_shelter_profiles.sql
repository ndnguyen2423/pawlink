-- PAW-65 / PAW-66. Existing shelters remain readable until their first edit.
ALTER TABLE shelters
  ADD COLUMN public_phone text,
  ADD COLUMN public_email text,
  ADD COLUMN address text,
  ADD COLUMN introduction text,
  ADD COLUMN opening_hours text,
  ADD COLUMN profile_revision integer NOT NULL DEFAULT 1,
  ADD COLUMN profile_updated_at timestamptz,
  ADD COLUMN profile_updated_by uuid REFERENCES users(id);

-- The original PA4 rows and adoption snapshots keep their IDs and versions.
ALTER TABLE shelter_policy_versions
  ADD COLUMN topic text NOT NULL DEFAULT 'adoption' CHECK (topic IN ('adoption','intake')),
  ADD COLUMN published_by uuid REFERENCES users(id),
  DROP CONSTRAINT shelter_policy_versions_shelter_id_version_key,
  ADD UNIQUE (shelter_id, topic, version);

-- A legacy or policy-free intake has no version to infer retrospectively.
ALTER TABLE intake_requests
  ADD COLUMN policy_version_id uuid REFERENCES shelter_policy_versions(id);
