import type pg from "pg";
import { getPool } from "../../shared/db/pool";
import { createOutcomeContract } from "../../modules/adoption/application/outcomes";
import { createAdoptionDeps } from "../../modules/adoption/infrastructure";
import type { AdoptionDeps } from "../../modules/adoption/application/ports";
import { createLifecycle } from "../../modules/appointment/application/lifecycle";
import { buildAppointmentDeps } from "./appointment";
import { notificationPublisher } from "../../modules/identity/infrastructure";
import {
  PgPetAvailability,
  PgPetSummaryReader,
} from "../../modules/pet/infrastructure/pg-pet-availability";
import { PgShelterPolicyReader } from "../../modules/shelter/infrastructure/pg-shelter-policy";

/**
 * Composition root: the only place that wires several contexts together.
 * Tests build their own deps with a throwaway pool through the same function.
 */
export function buildAdoptionDeps(pool: pg.Pool = getPool()): AdoptionDeps {
  return createAdoptionDeps(pool, {
    pets: new PgPetAvailability(),
    petSummaries: new PgPetSummaryReader(pool),
    policies: new PgShelterPolicyReader(pool),
    notifications: notificationPublisher(),
    // Built on first use: appointment deps need adoption's contract and adoption needs this canceller.
    appointments: {
      cancelActive: (tx, request, reason, actorUserId) =>
        createLifecycle(buildAppointmentDeps(pool)).cancelActive(
          tx,
          request,
          reason,
          actorUserId,
        ),
    },
  });
}

export function adoptionDeps(): AdoptionDeps {
  return buildAdoptionDeps(getPool());
}

/** The contract the appointment context calls for visit outcomes and handover (design D6). */
export function adoptionOutcomes(pool: pg.Pool = getPool()) {
  return createOutcomeContract(buildAdoptionDeps(pool));
}
