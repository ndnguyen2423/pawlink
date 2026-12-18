import type { ConverseCommandOutput } from "@aws-sdk/client-bedrock-runtime";
import { afterEach, describe, expect, it, vi } from "vitest";
import { match } from "../application/match";
import type { MatchingCandidate } from "../../pet/application/contracts";
import { bedrockModel, type Send } from "./bedrock-model";
import { localModel } from "./local-model";

// PAW-107: no AWS is called. A fake sender stands in for Bedrock; the real
// SDK client is never created in these tests.
afterEach(() => vi.restoreAllMocks());

const CONFIG = { modelId: "test-model-id", region: "test-region" };
const actor = {
  userId: "u",
  role: "User" as const,
  displayName: "Private name",
  shelterIds: [],
};
const hints = [
  { label: "Mèo", before: "cần", after: "" },
  { label: "Lông vàng", before: "thích", after: "" },
];

const answer = (
  input: unknown,
  stopReason = "tool_use",
  name = "matching",
): ConverseCommandOutput =>
  ({
    stopReason,
    output: {
      message: { role: "assistant", content: [{ toolUse: { name, input } }] },
    },
    $metadata: {},
  }) as unknown as ConverseCommandOutput;

describe("Bedrock adapter", () => {
  it("sends the same instruction, data and labels as the local model, with a forced tool", async () => {
    const send = vi.fn<Send>(async () =>
      answer({ c0: "required", c1: "preferred" }),
    );
    const result = await bedrockModel(CONFIG, send).extract(
      hints,
      new AbortController().signal,
    );
    expect(result).toEqual({ c0: "required", c1: "preferred" });

    // What the local model sends for the same call.
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            choices: [{ finish_reason: "stop", message: { content: "{}" } }],
          }),
        ),
    );
    vi.stubGlobal("fetch", fetchMock);
    await localModel.extract(hints, new AbortController().signal);
    vi.unstubAllGlobals();
    const local = JSON.parse(
      String(
        (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body,
      ),
    );

    const input = send.mock.calls[0]![0];
    expect(input.modelId).toBe("test-model-id");
    expect(input.system).toEqual([{ text: local.messages[0].content }]);
    expect(input.messages).toEqual([
      { role: "user", content: [{ text: local.messages[1].content }] },
    ]);
    expect(input.toolConfig?.tools?.[0]?.toolSpec?.inputSchema).toEqual({
      json: local.response_format.json_schema.schema,
    });
    expect(input.toolConfig?.toolChoice).toEqual({
      tool: { name: "matching" },
    });
    expect(input.inferenceConfig).toEqual({ temperature: 0, maxTokens: 200 });
  });

  it("sends nothing beyond the phrases: no profile, cookie or credential field", async () => {
    const send = vi.fn<Send>(async () => answer({ c0: "f0" }));
    await bedrockModel(CONFIG, send).explain(
      [["Cat", "Tinh nghịch"]],
      new AbortController().signal,
    );
    const text = JSON.stringify(send.mock.calls[0]![0]);
    for (const secret of [
      "cookie",
      "password",
      "Private name",
      "email",
      "authorization",
    ])
      expect(text.toLowerCase()).not.toContain(secret.toLowerCase());
    expect(send.mock.calls[0]![0].messages?.[0]?.content).toEqual([
      { text: JSON.stringify({ c0: { f0: "Cat", f1: "Tinh nghịch" } }) },
    ]);
  });

  it.each([
    [
      "a provider error",
      async () =>
        Promise.reject(
          Object.assign(new Error("AccessDenied: arn:aws:secret"), {
            name: "secret",
          }),
        ),
    ],
    [
      "a truncated answer",
      async () => answer({ c0: "required" }, "max_tokens"),
    ],
    ["a refusal", async () => answer({ c0: "required" }, "content_filtered")],
    [
      "a different tool",
      async () => answer({ c0: "required" }, "tool_use", "other"),
    ],
    ["an answer that is not an object", async () => answer("required")],
    [
      "two conflicting tool answers",
      async () => {
        const result = answer({ c0: "required" });
        result.output!.message!.content!.push({
          toolUse: {
            toolUseId: "second",
            name: "matching",
            input: { c0: "preferred" },
          },
        });
        return result;
      },
    ],
    ["an answer that is an array", async () => answer(["required"])],
    [
      "no answer",
      async () =>
        ({
          stopReason: "tool_use",
          $metadata: {},
        }) as unknown as ConverseCommandOutput,
    ],
  ])("%s is a model failure", async (_name, reply) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const model = bedrockModel(CONFIG, vi.fn<Send>(reply));
    await expect(
      model.extract([hints[0]!], new AbortController().signal),
    ).rejects.toThrow(/unavailable|invalid/);
  });

  it("does not log the prompt, the answer or the provider message", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const model = bedrockModel(
      CONFIG,
      vi.fn<Send>(async () =>
        Promise.reject(
          Object.assign(new Error("AccessDenied: arn:aws:secret"), {
            name: "secret",
          }),
        ),
      ),
    );
    await expect(
      model.extract(hints, new AbortController().signal),
    ).rejects.toThrow("unavailable");
    const text = JSON.stringify(logged.mock.calls);
    expect(text).not.toContain("secret");
    expect(text).not.toContain("Mèo");
    expect(text).not.toContain("Lông vàng");
  });

  it("passes the abort signal to the sender", async () => {
    const send = vi.fn<Send>(async () => answer({ c0: "required" }));
    const controller = new AbortController();
    await bedrockModel(CONFIG, send).extract([hints[0]!], controller.signal);
    expect(send.mock.calls[0]![1]).toBe(controller.signal);
  });
});

describe("Bedrock adapter inside the matching use case", () => {
  const pet: MatchingCandidate = {
    id: "005",
    name: "Patches",
    species: "Cat",
    ageGroup: "Young",
    size: "Small",
    traits: ["Tò mò"],
  };

  it("a provider failure gives the same fallback as the local model", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    // No automatic switch to the local model: nothing may reach the Qwen endpoint.
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const send = vi.fn<Send>(async () => Promise.reject(new Error("down")));
    const result = await match(
      actor,
      "Cần mèo nhỏ",
      async () => [pet],
      bedrockModel(CONFIG, send),
    );
    expect(result).toEqual({ kind: "fallback" });
    expect(fetchMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("a label outside the allowed set is never used for ranking", async () => {
    const send = vi.fn<Send>(async () =>
      answer({ c0: "required", c1: "banana" }),
    );
    const result = await match(
      actor,
      "Cần mèo nhỏ",
      async () => [pet],
      bedrockModel(CONFIG, send),
    );
    expect(result.kind).not.toBe("ok");
  });

  it("a timeout cancels the request and shows the fallback", async () => {
    const send = vi.fn<Send>(
      (_input, signal) =>
        new Promise((_resolve, reject) =>
          signal.addEventListener("abort", () => reject(new Error("aborted"))),
        ),
    );
    vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await match(
      actor,
      "Cần mèo nhỏ",
      async () => [pet],
      bedrockModel(CONFIG, send),
      50,
    );
    expect(result).toEqual({ kind: "fallback" });
  });

  // Nguyên's review of the PAW-107 proposal: one search can make three business
  // calls (extract, explain, explain again after a refresh) and the three share
  // one 20 s deadline. SDK retries stay inside the call that is aborted.
  it("the replacement batch shares the deadline: a later call is cancelled and the result is changed", async () => {
    vi.useFakeTimers();
    try {
      let reads = 0;
      const signals: AbortSignal[] = [];
      const send = vi.fn<Send>((_input, signal) => {
        signals.push(signal);
        const call = send.mock.calls.length;
        if (call === 1)
          return Promise.resolve(answer({ c0: "required", c1: "required" }));
        if (call === 2)
          return new Promise((resolve) =>
            setTimeout(() => resolve(answer({ c0: "f0" })), 19_000),
          );
        return new Promise((_resolve, reject) =>
          signal.addEventListener("abort", () => reject(new Error("aborted"))),
        );
      });
      vi.spyOn(console, "error").mockImplementation(() => {});
      const task = match(
        actor,
        "Cần mèo nhỏ",
        async () => (reads++ === 0 ? [pet] : [{ ...pet, id: "007" }]),
        bedrockModel(CONFIG, send),
      );
      await vi.advanceTimersByTimeAsync(20_000);
      expect(await task).toEqual({ kind: "changed" });
      expect(send).toHaveBeenCalledTimes(3);
      expect(signals[2]?.aborted).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it.each(["Cần mèo, email là a@b.com", "Cần mèo, số điện thoại 0912345678"])(
    "private data is refused before any provider is called: %s",
    async (text) => {
      const send = vi.fn<Send>(async () => answer({}));
      const result = await match(
        actor,
        text,
        async () => [pet],
        bedrockModel(CONFIG, send),
      );
      expect(result.kind).toBe("private");
      expect(send).not.toHaveBeenCalled();
    },
  );
});
