-- F2 Pet Discovery: public read model for the pet and shelter contexts.
-- Unknown attributes are NULL. Internal-only data is intentionally absent.

CREATE TABLE shelters (
  id          uuid PRIMARY KEY,
  name        text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  policy_url  text
);

CREATE TABLE pets (
  id              uuid PRIMARY KEY,
  shelter_id      uuid NOT NULL REFERENCES shelters (id),
  name            text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  species         text NOT NULL CHECK (species IN ('Dog', 'Cat', 'Other')),
  breed           text CHECK (breed IS NULL OR length(breed) <= 80),
  sex             text CHECK (sex IS NULL OR sex IN ('Female', 'Male')),
  age_group       text CHECK (age_group IS NULL OR age_group IN ('Baby', 'Young', 'Adult', 'Senior')),
  size            text CHECK (size IS NULL OR size IN ('Small', 'Medium', 'Large')),
  description     text CHECK (description IS NULL OR length(description) <= 2000),
  traits          text[] NOT NULL DEFAULT '{}',
  listing_status  text NOT NULL CHECK (listing_status IN ('Draft', 'Published', 'Hidden')),
  availability    text NOT NULL CHECK (availability IN ('Not Ready', 'Available', 'On Hold', 'Adopted')),
  published_at    timestamptz
);

CREATE TABLE pet_photos (
  id        uuid PRIMARY KEY,
  pet_id    uuid NOT NULL REFERENCES pets (id) ON DELETE CASCADE,
  url       text NOT NULL,
  alt_text  text NOT NULL,
  position  integer NOT NULL DEFAULT 0
);

-- Supports the fixed public gate and its ordering.
CREATE INDEX pets_public_gate_idx
  ON pets (listing_status, availability, published_at DESC, id);
CREATE INDEX pets_species_idx ON pets (species);
CREATE INDEX pet_photos_pet_idx ON pet_photos (pet_id, position);
