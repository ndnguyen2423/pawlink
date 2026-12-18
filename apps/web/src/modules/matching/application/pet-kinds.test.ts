import { expect, it, vi } from "vitest";
import { match, type Model } from "./match";
import type { MatchingCandidate } from "../../pet/application/contracts";

const actor = {
  userId: "test",
  role: "User" as const,
  displayName: "Private name",
  shelterIds: [],
};
const base: MatchingCandidate = {
  id: "000",
  name: "Base",
  species: "Other",
  ageGroup: "Adult",
  size: "Small",
  traits: [],
};
const parrot = { ...base, id: "012", name: "Mít", breed: "Vẹt nhỏ" };
const rabbit = {
  ...base,
  id: "011",
  name: "Cà Rốt",
  ageGroup: "Young" as const,
  breed: "Thỏ tai cụp",
};
const cat: MatchingCandidate = {
  ...base,
  id: "005",
  name: "Patches",
  species: "Cat",
  breed: "Mèo ta tam thể",
};
const model: Model = {
  extract: async (hints) =>
    Object.fromEntries(hints.map((_, i) => ["c" + i, "required"])),
  explain: async (groups) =>
    Object.fromEntries(groups.map((_, i) => ["c" + i, "f0"])),
};

it("finds the parrot, and not the rabbit, for a request for a bird", async () => {
  const result = await match(
    actor,
    "Tôi cần chim nhỏ",
    async () => [cat, rabbit, parrot],
    model,
  );
  expect(result).toMatchObject({
    kind: "ok",
    criteria: {
      required: [{ field: "kind", value: "bird" }, { value: "Small" }],
    },
    items: [{ id: "012", name: "Mít" }],
  });
});

it("also understands vẹt and thỏ", async () => {
  const bird = await match(
    actor,
    "Tôi cần vẹt",
    async () => [rabbit, parrot],
    model,
  );
  expect(bird).toMatchObject({ kind: "ok", items: [{ id: "012" }] });
  const bunny = await match(
    actor,
    "Tôi cần thỏ",
    async () => [rabbit, parrot],
    model,
  );
  expect(bunny).toMatchObject({ kind: "ok", items: [{ id: "011" }] });
});

it("returns an empty result, not a clarification, for an animal nobody lists", async () => {
  const read = vi.fn(async () => [cat, rabbit, parrot]);
  const result = await match(actor, "Tôi cần hamster", read, model);
  expect(result).toMatchObject({ kind: "ok", items: [] });
  expect(read).toHaveBeenCalled();
});

it("does not guess the kind of a pet with no recorded breed", async () => {
  const result = await match(
    actor,
    "Tôi cần chim",
    async () => [{ ...base, id: "013", name: "Unknown" }],
    model,
  );
  expect(result).toMatchObject({ kind: "ok", items: [] });
});

const synthetic = [
  parrot,
  rabbit,
  { ...base, id: "021", breed: "Chim sẻ" },
  { ...base, id: "022", breed: "Chuột bạch" },
  { ...base, id: "023", breed: "Chuột hamster" },
  { ...cat, id: "024", breed: "Mèo bắt chuột" },
  { ...base, id: "025", species: "Dog" as const, breed: "Chó săn thỏ" },
  { ...base, id: "026", breed: "Vẹt xanh" },
  { ...base, id: "027", breed: "Cá sấu" },
  { ...base, id: "028", breed: "Chưa rõ, có thể là thỏ" },
  { ...base, id: "029", breed: "Cá cảnh" },
  { ...base, id: "030", breed: "Rùa tai đỏ" },
  { ...base, id: "031", breed: "Chim vẹt" },
  { ...base, id: "032", breed: "Chuột lang" },
  { ...base, id: "033", breed: " " },
  { ...cat, id: "034", breed: "Thỏ" },
];

it.each([
  ["Tôi cần 1 chú chim.", ["012", "021", "026"]],
  ["Tôi cần một chú chim", ["012", "021", "026"]],
  ["Cần vẹt", ["012", "026", "031"]],
  ["Tôi cần chim vẹt", ["012", "026", "031"]],
  ["Tôi cần hamster", ["023"]],
  ["Cần chuột hamster", ["023"]],
  ["Cần thỏ", ["011"]],
  ["Cần cá", ["029"]],
  ["Cần rùa", ["030"]],
] as const)(
  "PAW-111/112 requires positive breed evidence for %s",
  async (text, ids) => {
    const result = await match(actor, text, async () => synthetic, model);
    expect(result.kind).toBe("ok");
    if (result.kind === "ok")
      expect(result.items.map((x) => x.id)).toEqual(ids);
  },
);

it("does not reward a generic bird as a verified parrot", async () => {
  const result = await match(
    actor,
    "Cần chim, ưu tiên vẹt",
    async () => [parrot, synthetic[2]!],
    model,
  );
  expect(result).toMatchObject({
    kind: "ok",
    items: [
      { id: "012", score: 1, reasons: ["Chim", "Vẹt"] },
      { id: "021", score: 0, reasons: ["Chim"] },
    ],
  });
});

it("drops a kind after a breed change while explaining", async () => {
  const read = vi
    .fn()
    .mockResolvedValueOnce([parrot])
    .mockResolvedValue([{ ...parrot, breed: "Chim sẻ" }]);
  const result = await match(actor, "Cần vẹt", read, model);
  expect(result).toMatchObject({ kind: "ok", items: [] });
  expect(read).toHaveBeenCalledTimes(2);
});

it.each([
  "Tôi cần 11 chú chim",
  "Tôi cần 2 chú chim",
  "Tôi cần 1 chú chim chưa tiêm",
  "Tôi cần 1 chú chim, 0900 000 000",
  "Cần 1 chú chim, email demo@example.test",
])("withholds unsupported or private count input (case %#)", async (text) => {
  const read = vi.fn(async () => synthetic),
    extract = vi.fn(model.extract);
  expect(["clarify", "private"]).toContain(
    (await match(actor, text, read, { ...model, extract })).kind,
  );
  expect(read).not.toHaveBeenCalled();
  expect(extract).not.toHaveBeenCalled();
});

it("does not claim a verified kind when the breed is uninformative", async () => {
  const result = await match(
    actor,
    "Cần loài khác, ưu tiên vẹt",
    async () => [{ ...base, breed: "Chưa rõ" }],
    model,
  );
  expect(result).toMatchObject({
    kind: "ok",
    items: [{ score: 0, unknown: ["Vẹt"] }],
  });
});
it("asks about contradictory species and kind before reading pets", async () => {
  const read = vi.fn(async () => synthetic);
  expect(await match(actor, "Cần chó và thỏ", read, model)).toEqual({
    kind: "clarify",
  });
  expect(read).not.toHaveBeenCalled();
});
