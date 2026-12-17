-- PA5 F6: real intake requests (UC12, UC21, UC10, UC25, UC23). Seeded requests of
-- migration 0005 stay as they are and stay marked simulated.

-- A shelter can be closed to new intake requests (UC12 A4).
ALTER TABLE shelters ADD COLUMN accepts_intake boolean NOT NULL DEFAULT true;

-- Requests created by Users are real data.
ALTER TABLE intake_requests ALTER COLUMN simulated SET DEFAULT false;

-- Fields of the minimum forms (D7-A). Owner Surrender uses the carer and the
-- reason; Found Animal uses time, place, features and condition.
ALTER TABLE intake_requests
  ADD COLUMN carer_name           text CHECK (carer_name IS NULL OR length(carer_name) BETWEEN 1 AND 100),
  ADD COLUMN surrender_reason     text CHECK (surrender_reason IS NULL OR length(surrender_reason) BETWEEN 1 AND 1000),
  ADD COLUMN found_at             timestamptz,
  ADD COLUMN found_location       text CHECK (found_location IS NULL OR length(found_location) BETWEEN 1 AND 200),
  ADD COLUMN identifying_features text CHECK (identifying_features IS NULL OR length(identifying_features) BETWEEN 1 AND 1000),
  ADD COLUMN observed_condition   text CHECK (observed_condition IS NULL OR length(observed_condition) BETWEEN 1 AND 1000);

-- The fields of the chosen type are present and those of the other type are empty.
-- Seeded rows (simulated) predate the forms and are exempt.
ALTER TABLE intake_requests ADD CONSTRAINT intake_requests_form_matches_kind CHECK (
  simulated
  OR (kind = 'Owner Surrender'
      AND carer_name IS NOT NULL AND surrender_reason IS NOT NULL
      AND found_at IS NULL AND found_location IS NULL
      AND identifying_features IS NULL AND observed_condition IS NULL)
  OR (kind = 'Found Animal'
      AND found_at IS NOT NULL AND found_location IS NOT NULL
      AND identifying_features IS NOT NULL AND observed_condition IS NOT NULL
      AND carer_name IS NULL AND surrender_reason IS NULL)
);

-- Append-only history of status changes.
CREATE TABLE intake_events (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intake_request_id  uuid NOT NULL REFERENCES intake_requests (id),
  actor_user_id      uuid REFERENCES users (id),
  event_type         text NOT NULL,
  from_status        text,
  to_status          text,
  reason             text,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX intake_events_request_idx ON intake_events (intake_request_id, created_at);

-- Staff questions and the owner's answers (UC21 A1, UC10).
CREATE TABLE intake_information_requests (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intake_request_id  uuid NOT NULL REFERENCES intake_requests (id),
  question           text NOT NULL CHECK (length(question) BETWEEN 1 AND 1000),
  asked_by           uuid NOT NULL REFERENCES users (id),
  asked_at           timestamptz NOT NULL DEFAULT now(),
  answer             text CHECK (answer IS NULL OR length(answer) BETWEEN 1 AND 2000),
  answered_at        timestamptz,
  CONSTRAINT intake_information_answer_pair CHECK ((answer IS NULL) = (answered_at IS NULL))
);

-- At most one open question per request.
CREATE UNIQUE INDEX intake_information_one_open
  ON intake_information_requests (intake_request_id) WHERE answered_at IS NULL;
