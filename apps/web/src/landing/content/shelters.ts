import type { IllustrativeShelter } from "./types";

/** Two fictional shelters. They are not real organizations. */
export const shelters: readonly IllustrativeShelter[] = [
  {
    id: "sunny-paws",
    name: "Trạm cứu hộ Nắng Mai",
    area: "Quận 7",
    policySummary:
      "Đội ngũ của trạm xem xét từng hồ sơ. Người nhận nuôi nào cũng phải gặp bé trong một buổi gặp bắt buộc, và việc nhận nuôi chỉ hoàn tất sau khi trạm xác nhận đã bàn giao thực tế.",
  },
  {
    id: "willow-lane",
    name: "Trạm cứu hộ Hẻm Liễu",
    area: "Khu ven sông",
    policySummary:
      "Người nộp hồ sơ có thể bổ sung thông tin khi trạm yêu cầu, và có thể rút hồ sơ trước khi việc nhận nuôi hoàn tất. Buổi gặp luôn diễn ra trước mọi lần bàn giao.",
  },
];
