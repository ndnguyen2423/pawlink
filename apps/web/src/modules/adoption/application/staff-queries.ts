import {
  notFound,
  unauthenticated,
  validation,
  type Failure,
} from "../../../shared/result";
import { isStaffOf, type Actor } from "../../identity/application/contracts";
import { staffDecisions, type StaffDecision } from "../domain/decisions";
import {
  parsePoolQuery,
  type PoolQuery,
  type RawPoolParams,
} from "../domain/pool-query";
import type { AdoptionDeps, ApplicationDetail, PoolEntry } from "./ports";
import { UUID } from "./queries";

export interface PoolRow extends PoolEntry {
  petName: string;
}

export type PoolResult =
  { kind: "ok"; items: PoolRow[]; total: number; query: PoolQuery } | Failure;

/**
 * UC20 pool. Staff see the applications of their own shelters only, with
 * deterministic filters. Shelter scope comes from the active membership read
 * on this request.
 */
export async function listPool(
  deps: AdoptionDeps,
  actor: Actor | null,
  raw: RawPoolParams,
): Promise<PoolResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "Staff" || actor.shelterIds.length === 0)
    return notFound();
  const parsed = parsePoolQuery(raw);
  if (!parsed.ok) return validation(parsed.fields);
  const { items, total } = await deps.reader.pool(
    actor.shelterIds,
    parsed.query,
  );
  const pets = new Map(
    (
      await deps.petSummaries.summaries([...new Set(items.map((i) => i.petId))])
    ).map((p) => [p.id, p]),
  );
  return {
    kind: "ok",
    total,
    query: parsed.query,
    items: items.map((i) => ({
      ...i,
      petName: pets.get(i.petId)?.name ?? "Thú cưng",
    })),
  };
}

export interface StaffApplication extends ApplicationDetail {
  petName: string;
  petOpen: boolean;
  decisions: StaffDecision[];
  /** The visit that was marked Further review needed and has no conclusion yet (UC22-A2). */
  openFurtherReview: { appointmentId: string } | null;
}

export type StaffGetResult =
  { kind: "ok"; application: StaffApplication } | Failure;

/** One application for Staff of its shelter. Another shelter's record is not_found. */
export async function getApplicationForStaff(
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
): Promise<StaffGetResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "Staff" || !UUID.test(applicationId)) return notFound();
  const detail = await deps.reader.getForShelters(
    applicationId,
    actor.shelterIds,
  );
  if (!detail || !isStaffOf(actor, detail.shelterId)) return notFound();
  const [pet] = await deps.petSummaries.summaries([detail.petId]);
  const petOpen = pet?.publiclyVisible ?? false;
  return {
    kind: "ok",
    application: {
      ...detail,
      petName: pet?.name ?? "Thú cưng",
      petOpen,
      decisions: staffDecisions(detail.status, petOpen),
      openFurtherReview: openFurtherReview(detail),
    },
  };
}

function openFurtherReview(
  detail: ApplicationDetail,
): { appointmentId: string } | null {
  if (detail.status !== "Approved for Visit" || detail.conclusion) return null;
  const visit = [...detail.visitOutcomes]
    .reverse()
    .find((o) => o.outcome === "FurtherReview");
  return visit ? { appointmentId: visit.appointmentId } : null;
}
