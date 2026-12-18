import { describe, expect, it } from "vitest";
import { findForbiddenContent, findOldBrand } from "../lib/guards";
import { adoptionJourney, intakeJourney } from "./journeys";

const adoptionTitles = [
  "Khám phá thú cưng",
  "Đăng nhập và nộp hồ sơ",
  "Trạm cứu hộ xem xét hồ sơ",
  "Buổi gặp bắt buộc",
  "Sắp xếp bàn giao",
  "Trạm xác nhận đã bàn giao và việc nhận nuôi hoàn tất",
];

const intakeTitles = [
  "Đăng nhập và gửi yêu cầu",
  "Trạm cứu hộ xem xét",
  "Chấp nhận bàn giao",
  "Hẹn giờ gửi thú cưng",
  "Bạn đưa thú cưng đến trạm",
  "Trạm xác nhận đã tiếp nhận",
];

const text = (journey: typeof adoptionJourney) =>
  [
    journey.heading,
    journey.intro,
    ...journey.steps.flatMap((s) => [s.title, s.body]),
    ...journey.notes,
  ].join(" ");

describe("adoption journey", () => {
  it("lists the six approved steps in order", () => {
    expect(adoptionJourney.steps.map((s) => s.title)).toEqual(adoptionTitles);
  });

  it("numbers steps sequentially from 1 with no gaps", () => {
    expect(adoptionJourney.steps.map((s) => s.order)).toEqual([
      1, 2, 3, 4, 5, 6,
    ]);
  });

  it("states the required adoption rules", () => {
    const all = text(adoptionJourney);
    expect(all).toMatch(
      /được duyệt để đến gặp bé không có nghĩa là được nhận nuôi/i,
    );
    expect(all).toMatch(/buổi gặp là bắt buộc/i);
    expect(all).toMatch(
      /chỉ hoàn tất sau khi trạm cứu hộ xác nhận đã bàn giao thực tế/i,
    );
    expect(all).toMatch(
      /chỉ có thể rút hồ sơ khi hồ sơ còn đang xử lý, kể cả khi đã được duyệt bàn giao/i,
    );
    expect(all).toMatch(/hủy hoặc vắng mặt không tự kết thúc hồ sơ/i);
  });
});

describe("intake journey", () => {
  it("lists the six approved steps in order", () => {
    expect(intakeJourney.steps.map((s) => s.title)).toEqual(intakeTitles);
  });

  it("numbers steps sequentially from 1 with no gaps", () => {
    expect(intakeJourney.steps.map((s) => s.order)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("names both request types and states the required intake rules", () => {
    const all = text(intakeJourney);
    expect(all).toMatch(/chủ nuôi gửi gắm/i);
    expect(all).toMatch(/thú cưng tìm thấy/i);
    expect(all).toMatch(/chấp nhận không đồng nghĩa với đã tiếp nhận/i);
    expect(all).toMatch(/chưa có nghĩa là con vật đã được tiếp nhận/i);
    expect(all).toMatch(/bạn tự đưa con vật đến trạm/i);
    expect(all).toMatch(/không có dịch vụ đến đón/i);
    expect(all).toMatch(/hồ sơ thú cưng chỉ được tạo sau khi trạm xác nhận/i);
    expect(all).toMatch(/không đồng nghĩa bạn là chủ sở hữu/i);
  });
});

describe("both journeys", () => {
  it("use no old brand name or forbidden claim", () => {
    for (const journey of [adoptionJourney, intakeJourney]) {
      expect(findOldBrand(text(journey))).toEqual([]);
      expect(findForbiddenContent(text(journey))).toEqual([]);
    }
  });
});
