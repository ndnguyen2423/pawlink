-- D9-A: when one proposed time is confirmed, the other pending times of the same
-- request and type are cancelled automatically. Each automatic cancellation
-- event points at the confirmed appointment that caused it, so the history of
-- every discarded time can be traced to the winning confirmation.
ALTER TABLE appointment_events
  ADD COLUMN caused_by_appointment_id uuid REFERENCES appointments (id);
