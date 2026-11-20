import { describe, expect, it } from "vitest";
import { findForbiddenContent, findOldBrand, isCleanCopy } from "./guards";

describe("old brand guard", () => {
  it.each([
    "Milo & Miu",
    "milo&miu",
    "Milo and Miu",
    "hello@miloandmiu.example",
    "Meet Milo",
    "Say hi to MIU",
  ])("flags %s", (text) => {
    expect(findOldBrand(text).length).toBeGreaterThan(0);
  });

  it.each(["PawLink", "Miura", "Emilio", "Camilo's"])("allows %s", (text) => {
    expect(findOldBrand(text)).toEqual([]);
  });
});

describe("forbidden content guard", () => {
  it.each([
    ["Health tracking for your pet", "health tracking"],
    ["Next vaccination due", "vaccination"],
    ["Join our community", "community feature"],
    ["Follow us on Instagram", "social network"],
    ["★★★★★", "star rating"],
    ["This pet is On Hold", "On Hold state"],
    ["Already adopted", "Adopted state"],
    ["You are on the waitlist", "waitlist"],
    ["3 applicants", "applicant count"],
    ["Live chat with a shelter", "live chat"],
  ])("flags %s", (text, label) => {
    expect(findForbiddenContent(text)).toContain(label);
  });

  it.each([
    ["Theo dõi sức khỏe của bé", "theo dõi sức khỏe"],
    ["Lịch tiêm phòng sắp tới", "tiêm phòng"],
    ["Tham gia cộng đồng của chúng tôi", "cộng đồng"],
    ["Theo dõi chúng tôi trên mạng xã hội", "mạng xã hội"],
    ["Đánh giá 5 sao", "đánh giá sao"],
    ["Bé đang giữ chỗ", "trạng thái giữ chỗ"],
    ["Bé đã được nhận nuôi", "trạng thái đã nhận nuôi"],
    ["Bạn đang ở trong danh sách chờ", "danh sách chờ"],
    ["Có 3 ứng viên", "số người nộp hồ sơ"],
    ["Trò chuyện trực tiếp với trạm", "trò chuyện trực tiếp"],
    ["Chúng tôi sẽ đến đón bé", "dịch vụ đến đón"],
    ["Thanh toán phí nhận nuôi", "thanh toán"],
  ])("flags the Vietnamese text %s", (text, label) => {
    expect(findForbiddenContent(text)).toContain(label);
  });

  it("accepts approved Vietnamese wording", () => {
    const approved =
      "Được duyệt để đến gặp bé không có nghĩa là được nhận nuôi. PawLink không có dịch vụ đến đón. Việc nhận nuôi chỉ hoàn tất sau khi trạm cứu hộ xác nhận.";
    expect(isCleanCopy(approved)).toBe(true);
  });

  it("accepts approved wording", () => {
    const approved =
      "Approval to visit is not approval to adopt. Adoption is complete only after the shelter confirms the real handover.";
    expect(isCleanCopy(approved)).toBe(true);
  });

  it("does not flag the word 'adoption' as an Adopted state", () => {
    expect(findForbiddenContent("Pet adoption journey")).toEqual([]);
  });
});
