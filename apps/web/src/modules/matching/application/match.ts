import type { Actor } from "../../identity/application/contracts";
import type { MatchingCandidateReader } from "../../pet/application/contracts";
import {
  checkedObject,
  classify,
  extractionHints,
  keysFor,
  phrases,
  screen,
  type Criteria,
  type ExtractionHint,
} from "../domain/criteria";
import { rank } from "../domain/rank";

export interface Model {
  extract(hints: ExtractionHint[], signal: AbortSignal): Promise<unknown>;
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
  if (input.length > 1000) return { kind: "clarify" };
  const text = input
    .normalize("NFKC")
    .trim()
    .replace(/[^\S\n]+/g, " ");
  const state = screen(text);
  if (state !== "ok") return { kind: state };
  const facts = phrases(text);
  if (!facts.length || facts.length > 12) return { kind: "clarify" };
  const hints = extractionHints(text, facts);
  if (!hints) return { kind: "clarify" };
  const controller = new AbortController();
  const signal = controller.signal;
  const deadline = performance.now() + timeout;
  function checkDeadline() {
    // A resolved promise can resume before the timeout callback gets a turn.
    if (performance.now() >= deadline) controller.abort();
    signal.throwIfAborted();
  }
  let refreshing = false;
  const run = async (): Promise<MatchResult> => {
    checkDeadline();
    const extracted = await model.extract(hints, signal);
    checkDeadline();
    const criteria = classify(hints, facts, extracted);
    if (!criteria) return { kind: "clarify" };
    // Always re-read the complete set. A fourth pet can become first while
    // the model is working. Rebind explanations to a fresh batch at most once.
    const shortlist = async () => {
      checkDeadline();
      const candidates = await read();
      checkDeadline();
      const ranked = rank(candidates, criteria).slice(0, 3);
      checkDeadline();
      return ranked;
    };
    let best = await shortlist();
    if (!best.length) best = await shortlist();
    if (!best.length) return { kind: "ok", criteria, items: [] };
    while (true) {
      checkDeadline();
      const response = await model.explain(
        best.map((p) => p.reasons),
        signal,
      );
      checkDeadline();
      const order = checkedObject(response, keysFor(best.length));
      const ordered = best.map((p, i) => {
        const first = order["c" + i];
        const index = p.reasons.findIndex((_, j) => first === "f" + j);
        if (index < 0) throw Error("unsupported explanation");
        const reasons = [...p.reasons];
        reasons.unshift(...reasons.splice(index, 1));
        return { ...p, reasons };
      });
      const current = await shortlist();
      if (JSON.stringify(current) === JSON.stringify(best))
        return { kind: "ok", criteria, items: ordered };
      // M2-11 takes priority over an empty replacement on the second change.
      if (refreshing) return { kind: "changed" };
      refreshing = true;
      if (!current.length) return { kind: "ok", criteria, items: [] };
      best = current;
    }
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const expired = new Promise<MatchResult>((resolve) => {
      timer = setTimeout(() => {
        controller.abort();
        resolve({ kind: refreshing ? "changed" : "fallback" });
      }, timeout);
    });
    return await Promise.race([run(), expired]);
  } catch {
    return { kind: refreshing ? "changed" : "fallback" };
  } finally {
    clearTimeout(timer);
  }
}
