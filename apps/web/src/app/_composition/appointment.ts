import type pg from "pg";
import { getPool } from "../../shared/db/pool";
import { createLifecycle } from "../../modules/appointment/application/lifecycle";
import type { AppointmentDeps } from "../../modules/appointment/application/ports";
import { createAppointmentDeps } from "../../modules/appointment/infrastructure";
import { notificationPublisher } from "../../modules/identity/infrastructure";
import { PgIntakeGateway } from "../../modules/intake/infrastructure";
import { PgPetSummaryReader } from "../../modules/pet/infrastructure/pg-pet-availability";
import { PgShelterProfileReader } from "../../modules/shelter/infrastructure/pg-shelter-profile";
import { adoptionOutcomes } from "./adoption";

/** Composition root for the appointment context. Tests pass their own pool. */
export function buildAppointmentDeps(
  pool: pg.Pool = getPool(),
): AppointmentDeps {
  return createAppointmentDeps(pool, {
    adoption: adoptionOutcomes(pool),
    intake: new PgIntakeGateway(),
    shelters: new PgShelterProfileReader(pool),
    petSummaries: new PgPetSummaryReader(pool),
    notifications: notificationPublisher(),
  });
}

export function appointmentDeps(): AppointmentDeps {
  return buildAppointmentDeps(getPool());
}

/** What the request contexts call to end or complete appointments. */
export function appointmentLifecycle(pool: pg.Pool = getPool()) {
  return createLifecycle(buildAppointmentDeps(pool));
}
