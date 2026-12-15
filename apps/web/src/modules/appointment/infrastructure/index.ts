import type pg from "pg";
import { systemClock, type Clock } from "../../../shared/clock";
import { createTransactionRunner } from "../../../shared/db/transaction";
import type { AdoptionOutcomeContract } from "../../adoption/application/contracts";
import type { NotificationPort } from "../../identity/application/contracts";
import type { IntakeGateway } from "../../intake/application/contracts";
import type { PetSummaryReader } from "../../pet/application/contracts";
import type { ShelterProfileReader } from "../../shelter/application/contracts";
import type { AppointmentDeps } from "../application/ports";
import {
  PgAppointmentReader,
  PgAppointmentRepository,
} from "./pg-appointment-repository";

export interface AppointmentWiring {
  adoption: AdoptionOutcomeContract;
  intake: IntakeGateway;
  shelters: ShelterProfileReader;
  petSummaries: PetSummaryReader;
  notifications: NotificationPort;
  clock?: Clock;
}

/** The other contexts' adapters come from the composition root, so this module imports none of them. */
export function createAppointmentDeps(
  pool: pg.Pool,
  wiring: AppointmentWiring,
): AppointmentDeps {
  return {
    run: createTransactionRunner(pool),
    repo: new PgAppointmentRepository(),
    reader: new PgAppointmentReader(pool),
    adoption: wiring.adoption,
    intake: wiring.intake,
    shelters: wiring.shelters,
    petSummaries: wiring.petSummaries,
    notifications: wiring.notifications,
    clock: wiring.clock ?? systemClock,
  };
}
