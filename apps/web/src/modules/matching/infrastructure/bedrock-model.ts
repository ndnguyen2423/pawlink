import type {
  ConverseCommandInput,
  ConverseCommandOutput,
} from "@aws-sdk/client-bedrock-runtime";
import { keysFor } from "../domain/criteria";
import { modelOver, type Complete } from "./model-tasks";
import type { Model } from "../application/match";

// Hosted provider (PAW-107): Claude on Amazon Bedrock through the Converse API.
// It receives exactly what the local model receives (see model-tasks.ts):
// the instruction and the phrases or recorded fact groups, never cookies,
// credentials, the account profile or raw pet descriptions. Credentials come
// from the server's own AWS credential chain; nothing is read from the request.
// Neither the prompt nor the answer is logged.

/** Sends one Converse request; the real implementation signs it with the host's credentials. */
export type Send = (
  input: ConverseCommandInput,
  signal: AbortSignal,
) => Promise<ConverseCommandOutput>;

const TOOL = "matching";

export function completeWith(modelId: string, send: () => Promise<Send>) {
  const complete: Complete = async (instruction, data, choices, signal) => {
    const required = keysFor(choices.length);
    const schema = {
      type: "object",
      additionalProperties: false,
      required,
      properties: Object.fromEntries(
        required.map((k, i) => [k, { type: "string", enum: choices[i] ?? [] }]),
      ),
    };
    let result: ConverseCommandOutput;
    try {
      result = await (
        await send()
      )(
        {
          modelId,
          system: [{ text: instruction }],
          messages: [
            { role: "user", content: [{ text: JSON.stringify(data) }] },
          ],
          inferenceConfig: { temperature: 0, maxTokens: 200 },
          toolConfig: {
            tools: [
              {
                toolSpec: {
                  name: TOOL,
                  description: "Return one allowed label for every key.",
                  inputSchema: { json: schema },
                },
              },
            ],
            toolChoice: { tool: { name: TOOL } },
          },
        },
        signal,
      );
    } catch (error) {
      // Only the kind of failure is kept; never the prompt, the answer or a credential.
      console.error(
        "matching model unavailable:",
        error instanceof Error ? error.name : "unknown",
      );
      throw Error("unavailable", { cause: error });
    }
    if (result.stopReason !== "tool_use") throw Error("invalid");
    const block = result.output?.message?.content?.find(
      (c) => c.toolUse?.name === TOOL,
    );
    const input = block?.toolUse?.input;
    if (!input || typeof input !== "object" || Array.isArray(input))
      throw Error("invalid");
    return input;
  };
  return complete;
}

/** The real sender: the SDK is loaded only when this provider is configured. */
async function awsSend(region: string): Promise<Send> {
  const { BedrockRuntimeClient, ConverseCommand } =
    await import("@aws-sdk/client-bedrock-runtime");
  const client = new BedrockRuntimeClient({ region });
  return (input, signal) =>
    client.send(new ConverseCommand(input), { abortSignal: signal });
}

export function bedrockModel(
  config: { modelId: string; region: string },
  send?: Send,
): Model {
  let real: Promise<Send> | undefined;
  return modelOver(
    completeWith(config.modelId, async () => {
      if (send) return send;
      real ??= awsSend(config.region);
      return real;
    }),
  );
}
