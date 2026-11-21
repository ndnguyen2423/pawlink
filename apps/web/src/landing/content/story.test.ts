import { describe, expect, it } from "vitest";
import { findForbiddenContent, findOldBrand } from "../lib/guards";
import { stories } from "./story";

describe("illustrative stories", () => {
  it("has one or two stories", () => {
    expect(stories.length).toBeGreaterThanOrEqual(1);
    expect(stories.length).toBeLessThanOrEqual(2);
  });

  it("labels every story as an illustrative story", () => {
    for (const story of stories) {
      expect(story.label).toBe("Câu chuyện minh họa");
      expect(story.image.alt.length).toBeGreaterThan(10);
    }
  });

  it("has no rating, review count, or real-outcome claim", () => {
    const text = stories
      .map((s) => [s.title, s.quote, s.byline, s.image.alt].join(" "))
      .join(" ");
    expect(text).not.toMatch(
      /★|stars?\b|\d\s*\/\s*5|reviews?\b|rated|đánh giá|\d\s+sao\b/i,
    );
    expect(findOldBrand(text)).toEqual([]);
    expect(findForbiddenContent(text)).toEqual([]);
  });
});
