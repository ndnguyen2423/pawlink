-- F1 slice for PAW-51: accounts, sessions, staff membership, and the in-app
-- notification inbox (owned by the identity context).

CREATE TABLE users (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email          text NOT NULL CHECK (length(email) BETWEEN 3 AND 254),
  display_name   text NOT NULL CHECK (length(display_name) BETWEEN 1 AND 100),
  password_hash  text NOT NULL,
  role           text NOT NULL CHECK (role IN ('User', 'Staff')),
  status         text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Disabled')),
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- Email is unique ignoring letter case (BR01, UC01).
CREATE UNIQUE INDEX users_email_lower_key ON users (lower(email));

-- Only a hash of the session token is stored, never the token itself.
CREATE TABLE sessions (
  token_hash  text PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL
);

CREATE INDEX sessions_user_idx ON sessions (user_id);

-- Staff scope: a membership is active while revoked_at IS NULL.
CREATE TABLE staff_memberships (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  shelter_id  uuid NOT NULL REFERENCES shelters (id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  revoked_at  timestamptz
);

CREATE UNIQUE INDEX staff_memberships_active_key
  ON staff_memberships (user_id, shelter_id)
  WHERE revoked_at IS NULL;

-- In-app notifications: exactly one recipient, either a user or a shelter
-- workspace. One notification per event and recipient (dedupe_key).
CREATE TABLE notifications (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id     uuid REFERENCES users (id) ON DELETE CASCADE,
  recipient_shelter_id  uuid REFERENCES shelters (id),
  type                  text NOT NULL,
  summary               text NOT NULL CHECK (length(summary) BETWEEN 1 AND 500),
  target_type           text NOT NULL,
  target_id             uuid NOT NULL,
  dedupe_key            text NOT NULL,
  created_at            timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT notifications_one_recipient
    CHECK (num_nonnulls(recipient_user_id, recipient_shelter_id) = 1)
);

CREATE UNIQUE INDEX notifications_event_recipient_key
  ON notifications (dedupe_key, (coalesce(recipient_user_id, recipient_shelter_id)));
CREATE INDEX notifications_user_idx
  ON notifications (recipient_user_id, created_at DESC) WHERE recipient_user_id IS NOT NULL;
CREATE INDEX notifications_shelter_idx
  ON notifications (recipient_shelter_id, created_at DESC) WHERE recipient_shelter_id IS NOT NULL;
