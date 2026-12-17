import type { Actor } from "../../identity/application/contracts";
import type { MatchingCandidateReader } from "../../pet/application/contracts";
import {
  checkedObject,
  classify,
  keysFor,
  phrases,
  screen,
  type Criteria,
  type Criterion,
} from "../domain/criteria";
import { rank } from "../domain/rank";

export interface Model {
  extract(
    text: string,
    phrases: Criterion[],
    signal: AbortSignal,
  ): Promise<unknown>;
  explain(groups: string[][], signal: AbortSignal): Promise<unknown>;
}
export type MatchResult =
  | { kind: "denied" | "clarify" | "private" | "fallback" | "changed" }
  | { kind: "ok"; criteria: Criteria; items: ReturnType<typeof rank> };
export async function match(
  actor: Actor | null,
  input: unknown,
  read: MatchingCandidateReader["eligibleCandidates"],
  model: Model,
  timeout = 20000,
): Promise<MatchResult> {
  if (actor?.role !== "User") return { kind: "denied" };
  if (typeof input !== "string") return { kind: "clarify" };
  const text = input.normalize().trim();
  const state = screen(text);
  if (state !== "ok") return { kind: state };
  const facts = phrases(text);
  if (!facts.length || facts.length > 12) return { kind: "clarify" };
  const controller = new AbortController();
  const signal = controller.signal;
  let refreshing = false;
  async function run(): Promise<MatchResult> {
    const criteria = classify(
      text,
      facts,
      await model.extract(text, facts, signal),
    );
    if (!criteria) return { kind: "clarify" };
    signal.throwIfAborted();
    // Always re-read the complete set. A fourth pet can become first while
    // the model is working. Rebind explanations to a fresh batch at most once.
    const shortlist = async () => rank(await read(), criteria).slice(0, 3);
    let best = await shortlist();
    if (!best.length) best = await shortlist();
    for (let attempt = 0; attempt < 2; attempt++) {
      if (!best.length) return { kind: "ok", criteria, items: [] };
      signal.throwIfAborted();
      const order = checkedObject(
        await model.explain(
          best.map((p) => p.reasons),
          signal,
        ),
        keysFor(best.length),
      );
      const ordered = best.map((p, i) => {
        const first = order["c" + i];
        if (
          typeof first !== "string" ||
          !/^f\d+$/.test(first) ||
          !p.reasons[Number(first.slice(1))]
        )
          throw Error("unsupported explanation");
        const reasons = [...p.reasons];
        reasons.unshift(...reasons.splice(Number(first.slice(1)), 1));
        return { ...p, reasons };
      });
      signal.throwIfAborted();
      const current = await shortlist();
      if (JSON.stringify(current) === JSON.stringify(best))
        return { kind: "ok", criteria, items: ordered };
      refreshing = true;
      if (!current.length) return { kind: "ok", criteria, items: [] };
      best = current;
    }
    return { kind: "changed" };
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      run(),
      new Promise<MatchResult>((resolve) => {
        timer = setTimeout(() => {
          controller.abort();
          resolve({ kind: refreshing ? "changed" : "fallback" });
        }, timeout);
      }),
    ]);
  } catch {
    return { kind: refreshing ? "changed" : "fallback" };
  } finally {
    clearTimeout(timer);
  }
}
