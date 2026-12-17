import { modelOver } from "./model-tasks";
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
export const localModel = modelOver(complete);
