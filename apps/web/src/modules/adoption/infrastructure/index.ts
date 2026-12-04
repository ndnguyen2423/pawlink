import type pg from "pg";
import { systemClock, type Clock } from "../../../shared/clock";
import { createTransactionRunner } from "../../../shared/db/transaction";
import type { NotificationPort } from "../../identity/application/contracts";
import type {
  PetAvailabilityContract,
  PetSummaryReader,
} from "../../pet/application/contracts";
import type { ShelterPolicyReader } from "../../shelter/application/contracts";
import type { AdoptionDeps, AppointmentCanceller } from "../application/ports";
import {
  PgApplicationReader,
  PgApplicationRepository,
} from "./pg-application-repository";

/** Until the appointment context exists, ending an application has nothing to cancel. */
export const noAppointments: AppointmentCanceller = {
  async cancelActive() {},
};

export interface AdoptionWiring {
  pets: PetAvailabilityContract;
  petSummaries: PetSummaryReader;
  policies: ShelterPolicyReader;
  notifications: NotificationPort;
  appointments?: AppointmentCanceller;
  clock?: Clock;
}

/**
 * Builds the adoption dependencies from a pool. The other contexts' adapters
 * are passed in by the composition root, so this module never imports them.
 */
export function createAdoptionDeps(
  pool: pg.Pool,
  wiring: AdoptionWiring,
): AdoptionDeps {
  return {
    run: createTransactionRunner(pool),
    repo: new PgApplicationRepository(),
    reader: new PgApplicationReader(pool),
    pets: wiring.pets,
    petSummaries: wiring.petSummaries,
    policies: wiring.policies,
    notifications: wiring.notifications,
    appointments: wiring.appointments ?? noAppointments,
    clock: wiring.clock ?? systemClock,
  };
}
