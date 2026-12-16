import { describe, expect, it } from "vitest";
import { topics, findTopic } from "./guidance";
import { faqItems } from "./faq";
import {
  intakeDestination,
  shelterDestination,
} from "../../app/_components/navigation";
import { U1_ACTOR, STAFF_A_ACTOR, S1 } from "../../test-support/fixtures";
import { shelterGuidance } from "../../modules/shelter/application/guidance";

describe("UC07", () => {
  it("covers each topic and the original authored questions", () => {
    expect(topics.map((t) => t.key)).toEqual([
      "adoption",
      "intake",
      "policy",
      "contact",
    ]);
    for (const t of topics)
      expect(findTopic(t.key)?.questions.length).toBeGreaterThan(0);
    for (const item of faqItems)
      expect(
        topics.some((t) =>
          t.questions.some((q) => q.question === item.question),
        ),
      ).toBe(true);
  });
  it("falls back to the index for malformed or missing topics", () => {
    for (const key of [undefined, "invalid", ["contact"], "constructor"])
      expect(findTopic(key)).toBeUndefined();
  });
  it("routes signed-in users, guests and staff according to their scope", () => {
    expect(intakeDestination(null)).toBe("/me/intake/new");
    expect(intakeDestination(U1_ACTOR)).toBe("/me/intake/new");
    expect(intakeDestination(STAFF_A_ACTOR)).toBe("/staff/intake");
    expect(intakeDestination({ ...STAFF_A_ACTOR, shelterIds: [] })).toBe(
      "/staff/no-access",
    );
  });
  it("never uses external or placeholder shelter links on PA4", () => {
    expect(shelterDestination(S1, "adoption")).toBe(
      `/faq?topic=policy&shelterId=${S1}#shelter`,
    );
  });
  it("only reads a policy for a known public shelter", async () => {
    const directory = { list: async () => [{ id: S1, name: "S1" }] };
    const policy = { version: 1, versionId: "a", content: "A" };
    const reader = {
      currentOf: async (id: string) => {
        expect(id).toBe(S1);
        return policy;
      },
      current: async () => null,
    };
    expect(
      (await shelterGuidance(directory, reader, "invalid")).policy,
    ).toBeNull();
    expect((await shelterGuidance(directory, reader, S1)).policy).toEqual(
      policy,
    );
    expect(
      (await shelterGuidance({ list: async () => [] }, reader, S1)).shelters,
    ).toEqual([]);
  });
});
