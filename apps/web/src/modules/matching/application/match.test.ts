import { it, expect, vi } from "vitest";
import { match, type Model } from "./match";
import { localModel } from "../infrastructure/local-model";
import { rank } from "../domain/rank";
import { classify, phrases } from "../domain/criteria";
const actor = {
  userId: "test",
  role: "User" as const,
  displayName: "Private name",
  shelterIds: [],
};
const pet: import("../../pet/application/contracts").MatchingCandidate = {
  id: "005",
  name: "Patches",
  species: "Cat",
  ageGroup: "Young",
  size: "Small",
  traits: ["Tò mò"],
};
const model: Model = {
  extract: async () => ({ c0: "required", c1: "required" }),
  explain: async () => ({ c0: "f0" }),
};
const prompt = "Tìm mèo nhỏ";
it("PAW-98 never ranks a response that omits a size classification", async () => {
  const read = vi.fn(async () => [pet]);
  const result = await match(actor, "Cần mèo nhỏ, thích màu vàng", read, {
    ...model,
    extract: async () => ({ c0: "required", c2: "preferred" }),
  });
  expect(result.kind).toBe("fallback");
  expect(read).not.toHaveBeenCalled();
});
it("PAW-98 preserves an explicit required size even after a model demotion", async () => {
  const result = await match(
    actor,
    "Cần mèo nhỏ, thích màu vàng",
    async () => [pet, { ...pet, id: "006", size: "Large" }],
    {
      ...model,
      extract: async () => ({
        c0: "required",
        c1: "preferred",
        c2: "preferred",
      }),
    },
  );
  expect(result).toMatchObject({
    kind: "ok",
    criteria: {
      required: [{ value: "Cat" }, { value: "Small" }],
      preferred: [{ value: "yellow" }],
    },
    items: [{ id: "005" }],
  });
});
it.each(["required", "preferred"])(
  "PAW-73 keeps a trailing size requirement when the model returns %s",
  async (size) => {
    const result = await match(
      actor,
      "Cần mèo, thích màu vàng, cỡ nhỏ là bắt buộc",
      async () => [
        pet,
        { ...pet, id: "006", size: "Large" },
        { ...pet, id: "007", size: null },
      ],
      {
        extract: async () => ({ c0: "required", c1: size, c2: "preferred" }),
        explain: async (groups) =>
          Object.fromEntries(groups.map((_, i) => ["c" + i, "f0"])),
      },
    );
    expect(result).toMatchObject({
      kind: "ok",
      criteria: {
        required: [{ value: "Cat" }, { value: "Small" }],
        preferred: [{ value: "yellow" }],
      },
      items: [{ id: "005" }],
    });
  },
);
it.each([
  "Cần mèo, thích màu vàng; cỡ nhỏ là bắt buộc",
  "Cần mèo, thích màu vàng nhưng cỡ nhỏ bắt buộc",
  "Cần mèo, thích màu vàng và cỡ nhỏ là bắt buộc",
  "Cần mèo, thích màu vàng. Cỡ nhỏ",
])("PAW-73 bounds preference scope in %s", (text) => {
  expect(
    classify(text, phrases(text), {
      c0: "required",
      c1: "preferred",
      c2: "preferred",
    }),
  ).toMatchObject({
    required: [{ value: "Cat" }, { value: "Small" }],
    preferred: [{ value: "yellow" }],
  });
});
it("PAW-73 asks for clarification when repeated criteria conflict", async () => {
  const read = vi.fn(async () => [pet]);
  const result = await match(actor, "Cần mèo nhỏ, thích cỡ nhỏ", read, {
    ...model,
    extract: async () => ({ c0: "required", c1: "required", c2: "preferred" }),
  });
  expect(result.kind).toBe("clarify");
  expect(read).not.toHaveBeenCalled();
});
it.each([
  "Cần mèo nhỏ, minh@example.test 0900 000 000",
  "Cần mèo nhỏ, SĐT 0900/000/000",
  "Cần mèo nhỏ, tôi ở 12 đường Demo, Quận 3",
  "Cần mèo nhỏ 0900/000/000",
  "Cần mèo nhỏ, sdt ０９００-０００-０００",
  "Cần mèo nhỏ, địa chỉ là phố Demo",
])(
  "PAW-72 rejects fictional contact data without sending it or logging it (case %#)",
  async (input) => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(Error("unexpected"));
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
    const spies = [fetchSpy, log, error, warn, info, debug];
    const read = vi.fn(async () => [pet]);
    try {
      const result = await match(actor, input, read, localModel);
      expect(result).toEqual({ kind: "private" });
      expect(read).not.toHaveBeenCalled();
      for (const spy of spies) expect(spy).not.toHaveBeenCalled();
    } finally {
      for (const spy of spies) spy.mockRestore();
    }
  },
);
it("PAW-72 withholds unknown free text even when no contact pattern matches", async () => {
  const extract = vi.fn(model.extract);
  const read = vi.fn(async () => [pet]);
  expect(
    await match(actor, "Cần mèo nhỏ, tên tôi là Demo", read, {
      ...model,
      extract,
    }),
  ).toEqual({ kind: "clarify" });
  expect(extract).not.toHaveBeenCalled();
  expect(read).not.toHaveBeenCalled();
});
it.each([
  "Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc",
  "Tôi cần mèo nhỏ, màu vàng nếu có",
  "Cần mèo nhỏ, màu vàng là ưu tiên",
  "Cần mèo nhỏ, màu vàng thì ưu tiên",
  "Cần mèo nhỏ, màu vàng là sở thích",
  "Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc nhé!",
  "Tôi cần mèo nhỏ, màu vàng nếu có ạ.",
  "Cần mèo nhỏ, màu vàng là ưu tiên nhé",
  "Cần mèo nhỏ, màu vàng nếu có và thân thiện thì bắt buộc",
])("PAW-98 respects local trailing cues in %s", async (text) => {
  const extra = text.includes("thân thiện");
  const small = { ...pet, traits: ["Thân thiện"] };
  const result = await match(
    actor,
    text,
    async () => [
      small,
      { ...small, id: "006", size: "Large" },
      { ...small, id: "007", size: null },
    ],
    {
      extract: async () =>
        extra
          ? { c0: "required", c1: "required", c2: "required", c3: "preferred" }
          : { c0: "required", c1: "required", c2: "preferred" },
      explain: async (groups) =>
        Object.fromEntries(groups.map((_, i) => ["c" + i, "f0"])),
    },
  );
  expect(result).toMatchObject({
    kind: "ok",
    criteria: {
      required: [
        { value: "Cat" },
        { value: "Small" },
        ...(extra ? [{ value: "Thân thiện" }] : []),
      ],
      preferred: [{ value: "yellow" }],
    },
    items: [{ id: "005", unknown: ["Lông vàng"] }],
  });
});

it("PAW-98 neither leaks a suffix into the next fact nor steals a prefix", () => {
  for (const text of [
    "Cần mèo nhỏ ưu tiên tinh nghịch",
    "Cần mèo, tinh nghịch nếu có và cỡ nhỏ",
  ]) {
    expect(
      classify(text, phrases(text), {
        c0: "required",
        c1: "preferred",
        c2: "required",
      }),
    ).toMatchObject({
      required: [{ value: "Cat" }, { value: "Small" }],
      preferred: [{ value: "Tinh nghịch" }],
    });
  }
});
it("PAW-98 withholds directly contradictory strength cues", async () => {
  const extract = vi.fn(model.extract);
  const read = vi.fn(async () => [pet]);
  expect(
    await match(actor, "Cần mèo, bắt buộc cỡ nhỏ là ưu tiên", read, {
      ...model,
      extract,
    }),
  ).toEqual({ kind: "clarify" });
  expect(extract).not.toHaveBeenCalled();
  expect(read).not.toHaveBeenCalled();
});
it.each([false, true])(
  "PAW-99 rechecks at 19,999 ms with replacement gone = %s",
  async (gone) => {
    vi.useFakeTimers();
    try {
      const replacement = { ...pet, id: "006" };
      const read = vi
        .fn()
        .mockResolvedValueOnce([pet])
        .mockResolvedValueOnce([replacement])
        .mockResolvedValueOnce(gone ? [] : [replacement]);
      const explain = vi.fn(async () => {
        await new Promise((resolve) =>
          setTimeout(resolve, explain.mock.calls.length === 1 ? 19_000 : 999),
        );
        return { c0: "f0" };
      });
      const task = match(actor, prompt, read, { ...model, explain });
      await vi.advanceTimersByTimeAsync(18_999);
      expect(read).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1);
      expect(read).toHaveBeenCalledTimes(2);
      expect(explain).toHaveBeenCalledTimes(2);
      await vi.advanceTimersByTimeAsync(999);
      expect(read).toHaveBeenCalledTimes(3);
      expect(explain).toHaveBeenCalledTimes(2);
      if (gone) expect(await task).toEqual({ kind: "changed" });
      else
        expect(await task).toMatchObject({
          kind: "ok",
          items: [{ id: "006" }],
        });
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  },
);

it("M2-09 reports a stable empty catalogue without requesting an explanation", async () => {
  const read = vi.fn(async () => []);
  const explain = vi.fn(model.explain);
  expect(await match(actor, prompt, read, { ...model, explain })).toMatchObject(
    { kind: "ok", items: [] },
  );
  expect(read).toHaveBeenCalledTimes(2);
  expect(explain).not.toHaveBeenCalled();
});

it("PAW-99 replaces three lost candidates with a fresh explanation for the fourth", async () => {
  const four = ["001", "002", "003", "004"].map((id) => ({
    ...pet,
    id,
    name: id,
  }));
  const explain = vi
    .fn()
    .mockResolvedValueOnce({ c0: "f0", c1: "f0", c2: "f0" })
    .mockResolvedValueOnce({ c0: "f1" });
  let calls = 0;
  const result = await match(
    actor,
    prompt,
    async () => (calls++ === 0 ? four : four.slice(3)),
    { ...model, explain },
  );
  expect(explain).toHaveBeenCalledTimes(2);
  expect(result).toMatchObject({
    kind: "ok",
    items: [{ id: "004", reasons: ["Cỡ nhỏ", "Mèo"] }],
  });
});
it("PAW-99 shares one timeout with the replacement batch", async () => {
  vi.useFakeTimers();
  try {
    let reads = 0;
    const explain = vi
      .fn()
      .mockImplementationOnce(async () => {
        await new Promise((r) => setTimeout(r, 19000));
        return { c0: "f0" };
      })
      .mockImplementationOnce(() => new Promise(() => {}));
    const task = match(
      actor,
      prompt,
      async () => (reads++ === 0 ? [pet] : [{ ...pet, id: "007" }]),
      { ...model, explain },
    );
    await vi.advanceTimersByTimeAsync(20000);
    expect(await task).toEqual({ kind: "changed" });
    expect(explain).toHaveBeenCalledTimes(2);
  } finally {
    vi.useRealTimers();
  }
});
it("PAW-99 rechecks an empty set and limits continuous churn", async () => {
  let count = 0;
  const result = await match(
    actor,
    prompt,
    async () => (count++ === 0 ? [] : [pet]),
    model,
  );
  expect(result).toMatchObject({ kind: "ok", items: [{ id: "005" }] });
  const unstable = await match(
    actor,
    prompt,
    async () => [{ ...pet, id: String(++count) }],
    model,
  );
  expect(unstable.kind).toBe("changed");
});
const read = async () => [pet];
it.each([null, { ...actor, role: "Staff" as const }])(
  "denies unauthorized callers before model or database access",
  async (actor) => {
    const query = vi.fn(read),
      extract = vi.fn(model.extract);
    expect(await match(actor, prompt, query, { ...model, extract })).toEqual({
      kind: "denied",
    });
    expect(query).not.toHaveBeenCalled();
    expect(extract).not.toHaveBeenCalled();
  },
);
it.each(["", "    ", "tìm bé hợp với mình", "mèo hoặc chó", "không muốn chó"])(
  "M3 asks for clarification: %s",
  async (text) => {
    expect((await match(actor, text, read, model)).kind).toBe("clarify");
  },
);
it.each([
  "mèo 0901 234 567",
  "mèo a@example.test",
  "mèo mật khẩu abc",
  "chó hồ sơ riêng",
  "mèo địa chỉ nhà",
])("withholds sensitive input: %s", async (text) => {
  const extract = vi.fn(model.extract);
  expect((await match(actor, text, read, { ...model, extract })).kind).toBe(
    "private",
  );
  expect(extract).not.toHaveBeenCalled();
});
it("M3 suppresses service errors", async () => {
  const result = await match(actor, prompt, read, {
    ...model,
    extract: async () => {
      throw Error("private provider details");
    },
  });
  expect(result).toEqual({ kind: "fallback" });
});
it("M3 stops waiting after 20 seconds and aborts in-flight work", async () => {
  vi.useFakeTimers();
  try {
    let signal: AbortSignal | undefined;
    const task = match(actor, prompt, read, {
      ...model,
      explain: async (_, s) => {
        signal = s;
        return new Promise(() => {});
      },
    });
    await vi.advanceTimersByTimeAsync(19999);
    expect(signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await task).toEqual({ kind: "fallback" });
    expect(signal?.aborted).toBe(true);
  } finally {
    vi.useRealTimers();
  }
});
it("M2-12 discards a replacement recheck that resolves after the deadline", async () => {
  vi.useFakeTimers();
  try {
    const inspectSize = vi.fn(() => pet.size);
    const read = vi
      .fn()
      .mockResolvedValueOnce([pet])
      .mockResolvedValueOnce([{ ...pet, id: "006" }])
      .mockImplementationOnce(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20_008));
        return [
          {
            ...pet,
            get size() {
              return inspectSize();
            },
          },
        ];
      });
    const explain = vi.fn(model.explain);
    const task = match(actor, "Cần mèo nhỏ", read, { ...model, explain });
    await vi.advanceTimersByTimeAsync(20_000);
    expect(await task).toEqual({ kind: "changed" });
    await vi.advanceTimersByTimeAsync(8);
    expect(inspectSize).not.toHaveBeenCalled();
    expect(read).toHaveBeenCalledTimes(3);
    expect(explain).toHaveBeenCalledTimes(2);
  } finally {
    vi.useRealTimers();
  }
});
it.each(["empty", "populated"])(
  "M2-12 ignores a late %s read after returning fallback",
  async (outcome) => {
    vi.useFakeTimers();
    try {
      let finish!: (pets: (typeof pet)[]) => void;
      const pending = new Promise<(typeof pet)[]>((resolve) => {
        finish = resolve;
      });
      const read = vi.fn(() => pending);
      const extract = vi.fn(model.extract);
      const explain = vi.fn(model.explain);
      const task = match(actor, "Cần mèo nhỏ", read, { extract, explain });
      await vi.advanceTimersByTimeAsync(19_999);
      expect(read).toHaveBeenCalledTimes(1);
      const signal = extract.mock.calls[0]![1];
      expect(signal.aborted).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(await task).toEqual({ kind: "fallback" });
      expect(signal.aborted).toBe(true);
      const inspectSize = vi.fn(() => pet.size);
      finish(
        outcome === "empty"
          ? []
          : [
              {
                ...pet,
                get size() {
                  return inspectSize();
                },
              },
            ],
      );
      await vi.advanceTimersByTimeAsync(8);
      expect(read).toHaveBeenCalledTimes(1);
      expect(inspectSize).not.toHaveBeenCalled();
      expect(explain).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  },
);
it("M2-12 checks elapsed time even before a delayed timer callback", async () => {
  const now = vi.spyOn(performance, "now").mockReturnValue(100);
  try {
    const read = vi.fn(async () => {
      now.mockReturnValue(20_100);
      return [];
    });
    expect(await match(actor, "Cần mèo nhỏ", read, model)).toEqual({
      kind: "fallback",
    });
    expect(read).toHaveBeenCalledTimes(1);
  } finally {
    now.mockRestore();
  }
});
it.each([
  ["f0", ["Mèo", "Cỡ nhỏ"]],
  ["f1", ["Cỡ nhỏ", "Mèo"]],
] as const)("M2-13 accepts issued code %s", async (code, reasons) => {
  const read = vi.fn(async () => [pet]);
  const result = await match(actor, "Cần mèo nhỏ", read, {
    ...model,
    explain: async () => ({ c0: code }),
  });
  expect(result).toMatchObject({
    kind: "ok",
    items: [{ id: pet.id, reasons }],
  });
  expect(read).toHaveBeenCalledTimes(2);
});
it.each(["f00", "f01", "f2", "f0001", "f1 ", "f1\n", 1, null])(
  "M2-13 rejects unissued code %j before rechecking",
  async (code) => {
    const read = vi.fn(async () => [pet]);
    const result = await match(actor, "Cần mèo nhỏ", read, {
      ...model,
      explain: async () => ({ c0: code }),
    });
    expect(result).toEqual({ kind: "fallback" });
    expect(read).toHaveBeenCalledTimes(1);
  },
);
it("M2-13 rejects a reason available only to a different candidate", async () => {
  const read = vi.fn(async () => [pet, { ...pet, id: "006", traits: [] }]);
  const explain = vi.fn<Model["explain"]>(async () => ({ c0: "f2", c1: "f2" }));
  const result = await match(actor, "Cần mèo nhỏ, thích tò mò", read, {
    extract: async () => ({ c0: "required", c1: "required", c2: "preferred" }),
    explain,
  });
  expect(explain.mock.calls[0]?.[0].map((g) => g.length)).toEqual([3, 2]);
  expect(result).toEqual({ kind: "fallback" });
  expect(read).toHaveBeenCalledTimes(1);
});
it.each([
  null,
  { c0: "required" },
  { c0: "required", c1: "bad" },
  { c0: "required", c1: "required", petId: "x" },
])("M3 rejects invalid extraction %j", async (raw) => {
  expect(
    (await match(actor, prompt, read, { ...model, extract: async () => raw }))
      .kind,
  ).toBe("fallback");
});
it.each([{ c0: "f4" }, { c0: "f0", c1: "f0" }, { c0: "adoption approved" }])(
  "suppresses invalid explanation %j",
  async (raw) => {
    expect(
      (await match(actor, prompt, read, { ...model, explain: async () => raw }))
        .kind,
    ).toBe("fallback");
  },
);
it("rechecks availability and facts after explanation", async () => {
  for (const current of [[], [{ ...pet, size: null }]]) {
    let calls = 0;
    const result = await match(
      actor,
      prompt,
      async () => (calls++ === 0 ? [pet] : current),
      model,
    );
    expect(result).toMatchObject({ kind: "ok", items: [] });
  }
});
it("ranks across the catalogue and counts verified preferences only once", () => {
  const required = phrases("mèo nhỏ"),
    preferred = phrases("tinh nghịch màu vàng");
  const pets = Array.from({ length: 35 }, (_, i) => ({
    ...pet,
    id: String(i + 100),
    traits: i === 34 ? ["Tinh nghịch"] : [],
  }));
  const sorted = rank(pets, {
    required,
    preferred: [...preferred, ...preferred],
  });
  expect(sorted[0]).toMatchObject({
    id: "134",
    score: 1,
    unknown: ["Lông vàng"],
  });
  expect(sorted[1]?.id).toBe("100");
  expect(rank(pets, { required: phrases("mèo vàng"), preferred: [] })).toEqual(
    [],
  );
});
it("keeps personal details and catalogue data out of model messages", async () => {
  const payloads: string[] = [];
  const fake = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (url, init) => {
      expect(url).toBe("http://127.0.0.1:18082/v1/chat/completions");
      payloads.push(String(init?.body));
      const data =
        payloads.length === 1
          ? { c0: "required", c1: "required" }
          : { c0: "f1" };
      return Response.json({
        choices: [
          { finish_reason: "stop", message: { content: JSON.stringify(data) } },
        ],
      });
    });
  try {
    expect(await match(actor, prompt, read, localModel)).toMatchObject({
      kind: "ok",
      items: [{ id: "005", reasons: ["Cỡ nhỏ", "Mèo"] }],
    });
    expect(payloads).toHaveLength(2);
    expect(payloads.join("")).not.toMatch(
      /Patches|005|Private name|userId|email|password|pl_session/,
    );
    expect(payloads[0]).not.toContain(prompt);
    const body = JSON.parse(payloads[0]!);
    expect(JSON.parse(body.messages[1].content)).toEqual({
      c0: "tìm Mèo",
      c1: "tìm Cỡ nhỏ",
    });
    expect(payloads[1]).not.toContain(prompt);
  } finally {
    fake.mockRestore();
  }
});
