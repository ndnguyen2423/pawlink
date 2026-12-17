"use server";
import { getActor } from "../_auth/session";
import { publicPetReader } from "../../modules/pet/infrastructure";
import { selectModel } from "../_composition/matching-model";
import {
  match,
  type MatchResult,
} from "../../modules/matching/application/match";

// Chosen once from the server's configuration; never from the request.
const model = selectModel();

export async function findMatches(
  _prev: MatchResult | null,
  data: FormData,
): Promise<MatchResult> {
  const actor = await getActor();
  if (actor?.role !== "User") return { kind: "denied" };
  if (data.getAll("request").length !== 1) return { kind: "clarify" };
  return match(
    actor,
    data.get("request"),
    () => publicPetReader().eligibleCandidates(),
    model,
  );
}
