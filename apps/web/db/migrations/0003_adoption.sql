-- F5 adoption applications (PAW-51): policy versions, applications, history,
-- information requests, and the single post-visit conclusion.

CREATE TABLE shelter_policy_versions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shelter_id    uuid NOT NULL REFERENCES shelters (id),
  version       integer NOT NULL CHECK (version >= 1),
  content       text NOT NULL CHECK (length(content) BETWEEN 1 AND 5000),
  published_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (shelter_id, version)
);

CREATE TABLE adoption_applications (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              uuid NOT NULL REFERENCES users (id),
  pet_id               uuid NOT NULL REFERENCES pets (id),
  shelter_id           uuid NOT NULL REFERENCES shelters (id),
  status               text NOT NULL CHECK (status IN (
                         'Submitted', 'Under Review', 'Needs Information',
                         'Approved for Visit', 'Waitlisted', 'Approved for Handover',
                         'Rejected', 'Withdrawn', 'Closed', 'Completed')),
  contact_name         text NOT NULL CHECK (length(contact_name) BETWEEN 1 AND 100),
  contact_phone        text NOT NULL CHECK (length(contact_phone) BETWEEN 8 AND 20),
  contact_address      text NOT NULL CHECK (length(contact_address) BETWEEN 5 AND 200),
  housing_type         text NOT NULL CHECK (housing_type IN ('House', 'Apartment', 'Other')),
  housing_notes        text CHECK (housing_notes IS NULL OR length(housing_notes) <= 500),
  experience           text NOT NULL CHECK (length(experience) BETWEEN 1 AND 1000),
  care_plan            text NOT NULL CHECK (length(care_plan) BETWEEN 1 AND 1000),
  policy_version_id    uuid NOT NULL REFERENCES shelter_policy_versions (id),
  policy_snapshot      text NOT NULL,
  acknowledged_at      timestamptz NOT NULL,
  status_reason        text,
  version              integer NOT NULL DEFAULT 1,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

-- BR03: at most one non-terminal application per User and pet.
CREATE UNIQUE INDEX adoption_one_active_per_user_pet
  ON adoption_applications (user_id, pet_id)
  WHERE status NOT IN ('Rejected', 'Withdrawn', 'Closed', 'Completed');

-- BR04: at most one holder per pet, enforced by the database as a backstop.
CREATE UNIQUE INDEX adoption_one_holder_per_pet
  ON adoption_applications (pet_id)
  WHERE status IN ('Approved for Visit', 'Approved for Handover');

CREATE INDEX adoption_pool_idx ON adoption_applications (shelter_id, status, created_at);
CREATE INDEX adoption_pet_idx ON adoption_applications (pet_id);
CREATE INDEX adoption_user_idx ON adoption_applications (user_id, created_at DESC);

-- Append-only audit and history.
CREATE TABLE adoption_events (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES adoption_applications (id),
  actor_user_id  uuid REFERENCES users (id),
  event_type     text NOT NULL,
  from_status    text,
  to_status      text,
  reason         text,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX adoption_events_application_idx ON adoption_events (application_id, created_at);

CREATE TABLE adoption_information_requests (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id  uuid NOT NULL REFERENCES adoption_applications (id),
  question        text NOT NULL CHECK (length(question) BETWEEN 1 AND 1000),
  asked_by        uuid NOT NULL REFERENCES users (id),
  asked_at        timestamptz NOT NULL DEFAULT now(),
  answer          text CHECK (answer IS NULL OR length(answer) BETWEEN 1 AND 1000),
  answered_at     timestamptz
);

CREATE INDEX adoption_information_requests_application_idx
  ON adoption_information_requests (application_id, asked_at);

-- UC22-A2: at most one final conclusion per application. The reference to the
-- visit appointment is a plain id here; the appointment table arrives with
-- the visit-handover-appointments change.
CREATE TABLE adoption_conclusions (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id        uuid NOT NULL UNIQUE REFERENCES adoption_applications (id),
  visit_appointment_id  uuid NOT NULL,
  result                text NOT NULL CHECK (result IN ('Suitable', 'NotSuitable')),
  reason                text,
  decided_by            uuid NOT NULL REFERENCES users (id),
  decided_at            timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT adoption_conclusions_reason_required
    CHECK (result = 'Suitable' OR (reason IS NOT NULL AND length(reason) > 0))
);
