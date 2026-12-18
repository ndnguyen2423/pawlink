import {
  notFound,
  unauthenticated,
  type Failure,
} from "../../../shared/result";
import type { Actor } from "../../identity/application/contracts";
import type {
  AdoptionDeps,
  ApplicationDetail,
  ApplicationListItem,
} from "./ports";

export interface RequestListEntry extends ApplicationListItem {
  petName: string;
  petPublic: boolean;
}

export type ListResult = { kind: "ok"; items: RequestListEntry[] } | Failure;

/** UC09: the signed-in User's own adoption requests, newest first. */
export async function listMyApplications(
  deps: AdoptionDeps,
  actor: Actor | null,
): Promise<ListResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "User") return { kind: "ok", items: [] };
  const items = await deps.reader.listForUser(actor.userId);
  const pets = new Map(
    (
      await deps.petSummaries.summaries([...new Set(items.map((i) => i.petId))])
    ).map((p) => [p.id, p]),
  );
  return {
    kind: "ok",
    items: items.map((item) => ({
      ...item,
      petName: pets.get(item.petId)?.name ?? "Thú cưng",
      petPublic: pets.get(item.petId)?.publiclyVisible ?? false,
    })),
  };
}

export interface OwnedApplication extends ApplicationDetail {
  petName: string;
  /** False once the pet is no longer public: the private request stays, the public link goes. */
  petPublic: boolean;
}

export type GetResult = { kind: "ok"; application: OwnedApplication } | Failure;

/**
 * UC09. A missing record, another user's record, and a malformed id give the
 * same `not_found`, so existence is never revealed.
 */
export async function getMyApplication(
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
): Promise<GetResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "User" || !UUID.test(applicationId)) return notFound();
  const detail = await deps.reader.getForUser(applicationId, actor.userId);
  if (!detail) return notFound();
  const [pet] = await deps.petSummaries.summaries([detail.petId]);
  return {
    kind: "ok",
    application: {
      ...detail,
      petName: pet?.name ?? "Thú cưng",
      petPublic: pet?.publiclyVisible ?? false,
    },
  };
}

export const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
