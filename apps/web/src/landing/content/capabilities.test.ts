import { describe, expect, it } from "vitest";
import { findForbiddenContent, findOldBrand } from "../lib/guards";
import { capabilities } from "./capabilities";

const approvedTitles = [
  "Khám phá thú cưng",
  "Hồ sơ trạm cứu hộ và chính sách nhận nuôi",
  "Theo dõi hồ sơ nhận nuôi",
  "Phối hợp lịch gặp và bàn giao",
  "Tiếp nhận và gửi gắm thú cưng",
  "Gợi ý thú cưng bằng AI",
  "Hướng dẫn nhận nuôi và hỏi đáp",
];

describe("capabilities", () => {
  it("lists exactly the seven approved MVP capabilities", () => {
    expect(capabilities.map((c) => c.title)).toEqual(approvedTitles);
  });

  it("has a summary for each and uses no forbidden term or old brand", () => {
    for (const c of capabilities) {
      expect(c.summary.length).toBeGreaterThan(20);
      const text = `${c.title} ${c.summary}`;
      expect(findForbiddenContent(text)).toEqual([]);
      expect(findOldBrand(text)).toEqual([]);
    }
  });
});
