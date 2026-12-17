import { describe, expect, it } from "vitest";
import { findForbiddenContent, findOldBrand } from "../lib/guards";
import { faqDisclaimer, faqItems } from "./faq";
import type { FaqTopic } from "./types";

const requiredTopics: FaqTopic[] = [
  "adoption-steps",
  "what-to-prepare",
  "mandatory-visit",
  "tracking",
  "withdrawing",
  "intake-preparation",
];

describe("FAQ", () => {
  it("has at least six items", () => {
    expect(faqItems.length).toBeGreaterThanOrEqual(6);
  });

  it("covers every required topic", () => {
    const topics = new Set(faqItems.map((i) => i.topic));
    for (const topic of requiredTopics) expect(topics.has(topic)).toBe(true);
  });

  it("PAW-97 limits withdrawal to active applications including handover approval", () => {
    const answer = faqItems.find(
      (item) => item.topic === "withdrawing",
    )?.answer;
    expect(answer).toContain("chỉ có thể rút hồ sơ khi hồ sơ còn đang xử lý");
    expect(answer).toContain("kể cả khi đã được duyệt bàn giao");
    expect(answer).toContain("bị từ chối");
    expect(answer).not.toContain("bất kỳ giai đoạn nào");
  });

  it("states the disclaimer", () => {
    expect(faqDisclaimer).toBe(
      "Phần hỏi đáp chỉ là hướng dẫn chung và không thay thế phản hồi chính thức của trạm cứu hộ.",
    );
  });

  it("uses no old brand name or forbidden claim", () => {
    const text = faqItems.map((i) => `${i.question} ${i.answer}`).join(" ");
    expect(findOldBrand(text)).toEqual([]);
    expect(findForbiddenContent(text)).toEqual([]);
  });

  it("keeps answers consistent with the approved rules", () => {
    const all = faqItems.map((i) => i.answer).join(" ");
    expect(all).toMatch(/chỉ khi đó việc nhận nuôi mới hoàn tất/i);
    expect(all).toMatch(/rút hồ sơ/i);
    expect(all).toMatch(/không có dịch vụ đến đón/i);
  });
});
