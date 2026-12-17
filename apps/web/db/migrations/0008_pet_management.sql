-- Existing illustrations keep their local URLs. Newly uploaded photos are private by default.
ALTER TABLE pet_photos ADD COLUMN image_webp bytea;

CREATE TABLE pet_availability_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pet_id uuid NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  actor_id uuid NOT NULL REFERENCES users(id),
  previous text NOT NULL,
  current_state text NOT NULL,
  reason text,
  changed_at timestamptz NOT NULL DEFAULT now(),
  CHECK (previous <> 'On Hold' OR (reason IS NOT NULL AND length(trim(reason)) > 0))
);
