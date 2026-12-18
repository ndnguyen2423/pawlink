import { afterEach, describe, expect, it, vi } from "vitest";
import { localModel } from "./local-model";

// PAW-107 task 2.1: the payloads the local model receives, frozen so that the
// shared shaping used by the hosted adapter cannot change them unnoticed.
afterEach(() => vi.unstubAllGlobals());

async function sent(
  call: (signal: AbortSignal) => Promise<unknown>,
  answer: unknown,
) {
  const fetchMock = vi.fn(
    async () =>
      new Response(
        JSON.stringify({
          choices: [
            {
              finish_reason: "stop",
              message: { content: JSON.stringify(answer) },
            },
          ],
        }),
      ),
  );
  vi.stubGlobal("fetch", fetchMock);
  const result = await call(new AbortController().signal);
  const [url, init] = fetchMock.mock.calls[0] as unknown as [
    string,
    RequestInit,
  ];
  return { result, url, init, body: JSON.parse(String(init.body)) };
}

describe("local model payloads", () => {
  it("extract sends the classification instruction, the phrases and one enum per key", async () => {
    const { result, url, init, body } = await sent(
      (signal) =>
        localModel.extract(
          [
            { label: "Mèo", before: "cần", after: "" },
            { label: "Lông vàng", before: "thích", after: "" },
          ],
          signal,
        ),
      { c0: "required", c1: "preferred" },
    );
    expect(result).toEqual({ c0: "required", c1: "preferred" });
    expect(url).toBe("http://127.0.0.1:18082/v1/chat/completions");
    expect(init.redirect).toBe("error");
    expect(body.model).toBe("pawlink-qwen");
    expect(body.temperature).toBe(0);
    expect(body.max_tokens).toBe(200);
    expect(body.messages[0].role).toBe("system");
    expect(body.messages[0].content).toMatch(/^Classify each short pet search/);
    expect(body.messages[1]).toEqual({
      role: "user",
      content: JSON.stringify({ c0: "cần Mèo", c1: "thích Lông vàng" }),
    });
    expect(body.response_format.json_schema.schema).toEqual({
      type: "object",
      additionalProperties: false,
      required: ["c0", "c1"],
      properties: {
        c0: { type: "string", enum: ["required", "preferred", "unclear"] },
        c1: { type: "string", enum: ["required", "preferred", "unclear"] },
      },
    });
  });

  it("explain sends the explanation instruction, the fact groups and the fact keys as choices", async () => {
    const { body } = await sent(
      (signal) =>
        localModel.explain(
          [
            ["Cat", "Tinh nghịch"],
            ["Dog", "Small", "Thân thiện"],
          ],
          signal,
        ),
      { c0: "f1", c1: "f2" },
    );
    expect(body.messages[0].content).toMatch(
      /^For each pet alias cN choose the most informative recorded reason/,
    );
    expect(body.messages[1].content).toBe(
      JSON.stringify({
        c0: { f0: "Cat", f1: "Tinh nghịch" },
        c1: { f0: "Dog", f1: "Small", f2: "Thân thiện" },
      }),
    );
    expect(body.response_format.json_schema.schema.properties).toEqual({
      c0: { type: "string", enum: ["f0", "f1"] },
      c1: { type: "string", enum: ["f0", "f1", "f2"] },
    });
  });

  it("an unavailable or unfinished answer is a failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 503 })),
    );
    await expect(
      localModel.extract(
        [{ label: "Mèo", before: "", after: "" }],
        new AbortController().signal,
      ),
    ).rejects.toThrow("unavailable");
  });
});
