import { expect, it, vi } from "vitest";
import { match, type Model } from "./match";
import type { MatchingCandidate } from "../../pet/application/contracts";

const actor = {
  userId: "fixture",
  role: "User" as const,
  displayName: "Fixture",
  shelterIds: [],
};
const small: MatchingCandidate = {
  id: "A",
  name: "Small cat",
  species: "Cat",
  ageGroup: null,
  size: "Small",
  traits: [],
};
const pool: MatchingCandidate[] = [
  { ...small, id: "B", size: "Large" },
  { ...small, id: "C", size: null },
  { ...small, id: "D", species: "Dog" },
  small,
];
const explain: Model["explain"] = async (groups) =>
  Object.fromEntries(groups.map((_, i) => ["c" + i, "f0"]));

const endings = [
  ".",
  " với mình.",
  " với tôi",
  " cho mình nhé",
  " nhé bạn!",
  " với tôi nhé bạn!",
];
const cases = ["là", "thì"].flatMap((link) =>
  endings.flatMap((ending) =>
    ["required", "preferred"].map((size) => ({
      text: "Cần mèo, thích màu vàng và cỡ nhỏ " + link + " bắt buộc" + ending,
      size,
    })),
  ),
);

it.each(cases)(
  "PAW-98 binds $text when Small is $size",
  async ({ text, size }) => {
    const extract = vi.fn<Model["extract"]>(async () => ({
      c0: "required",
      c1: size,
      c2: "preferred",
    }));
    const result = await match(actor, text, async () => pool, {
      extract,
      explain,
    });
    expect(result).toMatchObject({
      kind: "ok",
      criteria: {
        required: [{ value: "Cat" }, { value: "Small" }],
        preferred: [{ value: "yellow" }],
      },
      items: [{ id: "A", unknown: ["Lông vàng"] }],
    });
    expect(extract.mock.calls[0]?.[0]).toEqual([
      { label: "Mèo", before: "cần", after: "" },
      { label: "Cỡ nhỏ", before: "", after: "bắt buộc" },
      { label: "Lông vàng", before: "thích", after: "" },
    ]);
  },
);

it.each([
  "Cần mèo, thích màu vàng bắt buộc cỡ nhỏ",
  "Cần mèo, thích màu vàng và bắt buộc cỡ nhỏ",
  "Cần mèo, thích màu vàng bắt buộc với mình cỡ nhỏ",
  "Cần mèo, thích màu vàng và cỡ nhỏ là bắt buộc với mình, nhé bạn!",
  "Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc với tôi nhưng màu vàng nếu có",
])("PAW-98 separates neighbouring criteria in %s", async (text) => {
  const result = await match(actor, text, async () => pool, {
    extract: async (hints) =>
      Object.fromEntries(hints.map((_, i) => ["c" + i, "preferred"])),
    explain,
  });
  expect(result).toMatchObject({
    kind: "ok",
    criteria: {
      required: [{ value: "Cat" }, { value: "Small" }],
      preferred: [{ value: "yellow" }],
    },
    items: [{ id: "A" }],
  });
});

it.each([
  "Cần mèo nhỏ, bắt buộc với mình.",
  "Cần mèo, thích màu vàng và bắt buộc nhé bạn!",
  "Bắt buộc, thích mèo nhỏ",
  "Cần mèo, bắt buộc ưu tiên cỡ nhỏ",
  "Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc với mình là ưu tiên",
])("PAW-98 refuses an unbound or conflicting cue in %s", async (text) => {
  const read = vi.fn(async () => pool);
  const extract = vi.fn<Model["extract"]>(async (hints) =>
    Object.fromEntries(hints.map((_, i) => ["c" + i, "required"])),
  );
  expect(await match(actor, text, read, { extract, explain })).toEqual({
    kind: "clarify",
  });
  expect(extract).not.toHaveBeenCalled();
  expect(read).not.toHaveBeenCalled();
});
