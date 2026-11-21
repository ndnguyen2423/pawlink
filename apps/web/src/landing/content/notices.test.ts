import { describe, expect, it } from "vitest";
import { findForbiddenContent, findOldBrand } from "../lib/guards";
import { notices } from "./notices";

const keys = ["sign-in", "register", "apply", "intake-request"] as const;

describe("prototype notices", () => {
  it("has exactly one notice per action key", () => {
    expect(Object.keys(notices).sort()).toEqual([...keys].sort());
    for (const key of keys) expect(notices[key].actionKey).toBe(key);
  });

  it("says each step is not available in this demo (Vietnamese wording)", () => {
    for (const key of keys) {
      expect(notices[key].message).toMatch(/chưa khả dụng trong bản demo/i);
    }
  });

  it("lists the approved next steps for applying", () => {
    expect(notices.apply.nextSteps).toEqual([
      "Trạm cứu hộ xem xét hồ sơ của bạn.",
      "Bạn gặp bé trong một buổi gặp bắt buộc.",
      "Trạm xác nhận đã bàn giao thực tế. Chỉ khi đó việc nhận nuôi mới hoàn tất.",
    ]);
  });

  it("uses no old brand name or forbidden claim", () => {
    for (const key of keys) {
      const n = notices[key];
      const text = [
        n.title,
        n.realStep,
        n.message,
        ...(n.nextSteps ?? []),
      ].join(" ");
      expect(findOldBrand(text)).toEqual([]);
      expect(findForbiddenContent(text)).toEqual([]);
    }
  });
});
