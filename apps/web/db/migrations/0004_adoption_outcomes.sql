-- Visit outcomes saved by adoption when the appointment context records a visit
-- (UC22). One outcome per visit appointment makes a repeated recording safe and
-- lets a conclusion cite the exact completed visit. A cancelled or no-show
-- visit never gets a row, so it is never evidence of a visit.
CREATE TABLE adoption_visit_outcomes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id  uuid NOT NULL REFERENCES adoption_applications (id),
  appointment_id  uuid NOT NULL UNIQUE,
  outcome         text NOT NULL CHECK (outcome IN ('Suitable', 'NotSuitable', 'FurtherReview')),
  reason          text,
  decided_by      uuid NOT NULL REFERENCES users (id),
  decided_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT adoption_visit_outcomes_reason_required
    CHECK (outcome <> 'NotSuitable' OR (reason IS NOT NULL AND length(reason) > 0))
);

CREATE INDEX adoption_visit_outcomes_application_idx
  ON adoption_visit_outcomes (application_id, decided_at);

-- A conclusion must cite a recorded visit outcome.
ALTER TABLE adoption_conclusions
  ADD CONSTRAINT adoption_conclusions_visit_fk
  FOREIGN KEY (visit_appointment_id) REFERENCES adoption_visit_outcomes (appointment_id);
