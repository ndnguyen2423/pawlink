"use server";
import { getActor } from "../_auth/session";
import { publicPetReader } from "../../modules/pet/infrastructure";
import { localModel } from "../../modules/matching/infrastructure/local-model";
import {
  match,
  type MatchResult,
} from "../../modules/matching/application/match";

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
    localModel,
  );
}
