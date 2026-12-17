import type pg from "pg";
import { PgShelterPolicyReader } from "../../modules/shelter/infrastructure/pg-shelter-policy";
import { getPool } from "../../shared/db/pool";
import { createIntakeDeps } from "../../modules/intake/infrastructure";
import type { IntakeDeps } from "../../modules/intake/application/ports";
import { notificationPublisher } from "../../modules/identity/infrastructure";
import { PgPetIntake } from "../../modules/pet/infrastructure/pg-pet-intake";
import { appointmentLifecycle } from "./appointment";

export function buildIntakeDeps(pool: pg.Pool = getPool()): IntakeDeps {
  return createIntakeDeps(pool, {
    pets: new PgPetIntake(),
    policies: new PgShelterPolicyReader(pool),
    appointments: appointmentLifecycle(pool),
    notifications: notificationPublisher(),
  });
}

export function intakeDeps(): IntakeDeps {
  return buildIntakeDeps(getPool());
}
