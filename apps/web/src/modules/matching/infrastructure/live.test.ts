import { describe, expect, it } from "vitest";
import { match } from "../application/match";
import { localModel } from "./local-model";
import { publicPetReader } from "../../pet/infrastructure";

// Frozen before execution. Each row states mandatory facts followed by optional ones.
const examples: [string, string[], string[]][] = [
  ["Tôi cần một con mèo nhỏ và thích màu vàng.", ["Cat", "Small"], ["yellow"]],
  ["Tôi muốn nuôi chó trưởng thành.", ["Dog", "Adult"], []],
  [
    "Tìm cho mình mèo nhỏ, ưu tiên tinh nghịch.",
    ["Cat", "Small"],
    ["Tinh nghịch"],
  ],
  ["Cần mèo trẻ cỡ nhỏ.", ["Cat", "Young", "Small"], []],
  ["Tôi cần chó cỡ vừa.", ["Dog", "Medium"], []],
  ["Chó lớn tuổi", ["Dog", "Senior"], []],
  [
    "Mình tìm mèo trưởng thành, thích điềm tĩnh.",
    ["Cat", "Adult"],
    ["Điềm tĩnh"],
  ],
  ["Tôi cần chó trẻ, ưu tiên thân thiện.", ["Dog", "Young"], ["Thân thiện"]],
  ["Tôi cần mèo màu vàng.", ["Cat", "yellow"], []],
  ["Cần chó cỡ lớn.", ["Dog", "Large"], []],
  ["Mèo trưởng thành cỡ vừa.", ["Cat", "Adult", "Medium"], []],
  ["Tôi muốn chó nhỏ.", ["Dog", "Small"], []],
  ["Mèo lớn tuổi, ưu tiên điềm tĩnh.", ["Cat", "Senior"], ["Điềm tĩnh"]],
  ["Tôi muốn mèo nhỏ, ưu tiên trẻ.", ["Cat", "Small"], ["Young"]],
  ["Mình tìm chó trẻ, cỡ lớn.", ["Dog", "Young", "Large"], []],
  ["Tìm mèo nhỏ thích hợp cho người mới nuôi.", ["Cat", "Small", "first"], []],
  ["Cần chó thân thiện.", ["Dog", "Thân thiện"], []],
  ["Mèo cỡ vừa, ưu tiên trầm tính.", ["Cat", "Medium"], ["Trầm tính"]],
  [
    "Tôi tìm chó trưởng thành, ưu tiên thông minh.",
    ["Dog", "Adult"],
    ["Thông minh"],
  ],
  ["Tìm mèo nhỏ, ưu tiên quấn người.", ["Cat", "Small"], ["Quấn người"]],
];
describe.runIf(process.env.PAWLINK_LIVE_TEST === "1")(
  "Qwen live · UC13",
  () => {
    it.each([
      "Cần mèo, thích màu vàng, cỡ nhỏ là bắt buộc",
      "Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc",
      "Tôi cần mèo nhỏ, màu vàng nếu có",
      "Cần mèo nhỏ, màu vàng là ưu tiên",
      "Cần mèo, thích màu vàng và cỡ nhỏ là bắt buộc với mình.",
      "Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc nhé bạn!",
      "Cần mèo, thích màu vàng và cỡ nhỏ là bắt buộc với tôi",
      "Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc cho mình nhé",
      "Cần mèo, thích màu vàng bắt buộc cỡ nhỏ",
    ])(
      "PAW-98 live suffix check with synthetic cats: %s",
      async (text) => {
        const small = {
          id: "small",
          name: "Small fixture",
          species: "Cat" as const,
          ageGroup: null,
          size: "Small" as const,
          traits: [],
        };
        const result = await match(
          {
            role: "User",
            userId: "fixture",
            shelterIds: [],
            displayName: "Synthetic",
          },
          text,
          async () => [
            { ...small, id: "large", name: "Large fixture", size: "Large" },
            { ...small, id: "unknown", name: "Unknown size", size: null },
            { ...small, id: "dog", name: "Small dog", species: "Dog" },
            small,
          ],
          localModel,
        );
        expect(result).toMatchObject({
          kind: "ok",
          criteria: {
            required: [{ value: "Cat" }, { value: "Small" }],
            preferred: [{ value: "yellow" }],
          },
          items: [{ id: "small", unknown: ["Lông vàng"] }],
        });
      },
      25000,
    );

    it("meets NFR-13 on 20 fixed prompts", async () => {
      let passed = 0;
      const read = () => publicPetReader().eligibleCandidates();
      const actor = {
        role: "User" as const,
        userId: "fixture",
        shelterIds: [],
        displayName: "Synthetic",
      };
      for (const [text, required, preferred] of examples) {
        const start = Date.now();
        const response = await match(actor, text, read, localModel);
        const hard =
          response.kind === "ok"
            ? response.criteria.required.map((c) => c.value)
            : [];
        const soft =
          response.kind === "ok"
            ? response.criteria.preferred.map((c) => c.value)
            : [];
        const ok =
          hard.length === required.length &&
          hard.every((k) => required.includes(k)) &&
          soft.length === preferred.length &&
          soft.every((k) => preferred.includes(k));
        if (ok) passed++;
        process.stdout.write(
          JSON.stringify({
            text,
            required,
            preferred,
            hard,
            soft,
            ok,
            kind: response.kind,
            ms: Date.now() - start,
            results:
              response.kind === "ok"
                ? response.items.map((p) => [
                    p.id.slice(-3),
                    p.reasons,
                    p.unknown,
                  ])
                : [],
          }) + "\n",
        );
      }
      expect(passed).toBeGreaterThanOrEqual(18);
    }, 450000);
  },
);
