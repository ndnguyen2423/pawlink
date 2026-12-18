import type pg from "pg";
import { systemClock, type Clock } from "../../../shared/clock";
import { createTransactionRunner } from "../../../shared/db/transaction";
import type { AppointmentLifecycle } from "../../appointment/application/contracts";
import type { NotificationPort } from "../../identity/application/contracts";
import type { PetIntakeContract } from "../../pet/application/contracts";
import type { IntakeDeps } from "../application/ports";
import { PgIntakeReader, PgIntakeRepository } from "./pg-intake";

export { PgIntakeGateway } from "./pg-intake";

export interface IntakeWiring {
  policies: IntakeDeps["policies"];
  pets: PetIntakeContract;
  appointments: AppointmentLifecycle;
  notifications: NotificationPort;
  clock?: Clock;
}

export function createIntakeDeps(
  pool: pg.Pool,
  wiring: IntakeWiring,
): IntakeDeps {
  return {
    run: createTransactionRunner(pool),
    repo: new PgIntakeRepository(),
    reader: new PgIntakeReader(pool),
    pets: wiring.pets,
    policies: wiring.policies,
    appointments: wiring.appointments,
    notifications: wiring.notifications,
    clock: wiring.clock ?? systemClock,
  };
}
