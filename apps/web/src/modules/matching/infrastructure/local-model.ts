import type { Model } from "../application/match";
import { keysFor } from "../domain/criteria";

// Fixed loopback destination, no cookies, credentials, profile or raw pet descriptions.
async function complete(
  instruction: string,
  data: unknown,
  choices: string[][],
  signal: AbortSignal,
): Promise<unknown> {
  const required = keysFor(choices.length);
  const schema = {
    type: "object",
    additionalProperties: false,
    required,
    properties: Object.fromEntries(
      required.map((k, i) => [k, { type: "string", enum: choices[i] }]),
    ),
  };
  const result = await fetch("http://127.0.0.1:18082/v1/chat/completions", {
    method: "POST",
    cache: "no-store",
    redirect: "error",
    signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "pawlink-qwen",
      temperature: 0,
      max_tokens: 200,
      messages: [
        { role: "system", content: instruction },
        { role: "user", content: JSON.stringify(data) },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "matching", strict: true, schema },
      },
    }),
  });
  if (!result.ok) throw Error("unavailable");
  const body = await result.json();
  if (
    body.choices?.[0]?.finish_reason !== "stop" ||
    typeof body.choices[0].message?.content !== "string"
  )
    throw Error("invalid");
  return JSON.parse(body.choices[0].message.content);
}
export const localModel: Model = {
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
