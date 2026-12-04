-- F7 visit and handover appointments (PAW-52): shelter time zone, a minimal
-- intake request (seeded simulated data only; F6 is not delivered), appointments
-- and their append-only history.

ALTER TABLE shelters ADD COLUMN timezone text NOT NULL DEFAULT 'Asia/Ho_Chi_Minh';

CREATE TABLE intake_requests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES users (id),
  shelter_id    uuid NOT NULL REFERENCES shelters (id),
  kind          text NOT NULL CHECK (kind IN ('Owner Surrender', 'Found Animal')),
  status        text NOT NULL CHECK (status IN (
                  'Submitted', 'Under Review', 'Needs Information', 'Accepted for Handover',
                  'Received', 'Declined', 'Withdrawn', 'Closed')),
  animal_name   text NOT NULL CHECK (length(animal_name) BETWEEN 1 AND 80),
  species       text NOT NULL CHECK (species IN ('Dog', 'Cat', 'Other')),
  description   text CHECK (description IS NULL OR length(description) <= 2000),
  -- Seeded demo data is marked so the interface never presents it as a real request.
  simulated     boolean NOT NULL DEFAULT true,
  status_reason text,
  received_at   timestamptz,
  received_by   uuid REFERENCES users (id),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX intake_requests_user_idx ON intake_requests (user_id, created_at DESC);
CREATE INDEX intake_requests_shelter_idx ON intake_requests (shelter_id, status);

-- D3-A: receipt creates exactly one pet record; the unique link makes a second one impossible.
ALTER TABLE pets
  ADD COLUMN intake_request_id uuid UNIQUE REFERENCES intake_requests (id);

CREATE TABLE appointments (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  adoption_application_id  uuid REFERENCES adoption_applications (id),
  intake_request_id        uuid REFERENCES intake_requests (id),
  -- Denormalized at creation so access and recipients never depend on another context's tables.
  owner_user_id            uuid NOT NULL REFERENCES users (id),
  shelter_id               uuid NOT NULL REFERENCES shelters (id),
  type                     text NOT NULL CHECK (type IN ('Adoption Visit', 'Adoption Handover', 'Intake Handover')),
  status                   text NOT NULL CHECK (status IN (
                             'Pending Confirmation', 'Confirmed', 'Declined', 'Cancelled', 'Completed', 'No-show')),
  proposed_by_user_id      uuid NOT NULL REFERENCES users (id),
  proposed_by_role         text NOT NULL CHECK (proposed_by_role IN ('User', 'Staff')),
  starts_at                timestamptz NOT NULL,
  location                 text NOT NULL CHECK (length(location) BETWEEN 1 AND 200),
  replaces_appointment_id  uuid REFERENCES appointments (id),
  reason                   text,
  absent_party             text CHECK (absent_party IS NULL OR absent_party IN ('User', 'Staff')),
  version                  integer NOT NULL DEFAULT 1,
  created_at               timestamptz NOT NULL DEFAULT now(),
  updated_at               timestamptz NOT NULL DEFAULT now(),
  request_id               uuid GENERATED ALWAYS AS (COALESCE(adoption_application_id, intake_request_id)) STORED,
  CONSTRAINT appointments_one_request
    CHECK (num_nonnulls(adoption_application_id, intake_request_id) = 1),
  CONSTRAINT appointments_type_matches_request
    CHECK ((type = 'Intake Handover' AND intake_request_id IS NOT NULL)
        OR (type IN ('Adoption Visit', 'Adoption Handover') AND adoption_application_id IS NOT NULL))
);

-- BR07: at most one Confirmed appointment per request and type, even under concurrent confirms.
CREATE UNIQUE INDEX appointments_one_confirmed
  ON appointments (request_id, type)
  WHERE status = 'Confirmed';

CREATE INDEX appointments_request_idx ON appointments (request_id, created_at);
CREATE INDEX appointments_owner_idx ON appointments (owner_user_id);
CREATE INDEX appointments_shelter_idx ON appointments (shelter_id, status);

CREATE TABLE appointment_events (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id  uuid NOT NULL REFERENCES appointments (id),
  actor_user_id   uuid REFERENCES users (id),
  event_type      text NOT NULL,
  from_status     text,
  to_status       text,
  reason          text,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX appointment_events_appointment_idx ON appointment_events (appointment_id, created_at);
