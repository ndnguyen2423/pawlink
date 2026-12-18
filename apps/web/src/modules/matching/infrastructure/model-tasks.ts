import type { Model } from "../application/match";

/**
 * One constrained completion: an instruction, the data, and for each key the
 * labels the answer may use. A provider implements only this; the instructions
 * and the data are shaped here, so every provider receives the same input.
 */
export type Complete = (
  instruction: string,
  data: unknown,
  choices: string[][],
  signal: AbortSignal,
) => Promise<unknown>;

export function modelOver(complete: Complete): Model {
  return {
    extract(hints, signal) {
      return complete(
        'Classify each short pet search phrase independently. Output one JSON label per key. Use required for cần, phải, muốn, tìm, bắt buộc, or a plain trait without a cue. Use preferred for thích, ưu tiên, nếu có, prefer. A trailing bắt buộc always means required. Use unclear only for contradictory intent. Example input {"c0":"cần Mèo","c1":"cần Cỡ nhỏ","c2":"thích Lông vàng"}. Output {"c0":"required","c1":"required","c2":"preferred"}.',
        Object.fromEntries(
          hints.map(({ label, before, after }, i) => [
            "c" + i,
            [before, label, after].filter(Boolean).join(" "),
          ]),
        ),
        hints.map(() => ["required", "preferred", "unclear"]),
        signal,
      );
    },
    explain(groups, signal) {
      return complete(
        "For each pet alias cN choose the most informative recorded reason for the match. Prefer distinctive traits over generic species. Output the corresponding fN key for each alias as JSON.",
        Object.fromEntries(
          groups.map((g, i) => [
            "c" + i,
            Object.fromEntries(g.map((v, j) => ["f" + j, v])),
          ]),
        ),
        groups.map((g) => g.map((_, j) => "f" + j)),
        signal,
      );
    },
  };
}
