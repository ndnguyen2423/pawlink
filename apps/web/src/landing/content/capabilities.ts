import type { Capability } from "./types";

/** The seven approved MVP capabilities and nothing else (FR-022, FR-023). */
export const capabilities: readonly Capability[] = [
  {
    id: "discovery",
    title: "Khám phá thú cưng",
    summary:
      "Tìm thú cưng ở các trạm cứu hộ theo loài và đặc điểm đã ghi nhận, rồi mở hồ sơ để xem thông tin của trạm.",
  },
  {
    id: "shelters",
    title: "Hồ sơ trạm cứu hộ và chính sách nhận nuôi",
    summary:
      "Xem hồ sơ, thông tin liên hệ và chính sách nhận nuôi của từng trạm trước khi nộp hồ sơ.",
  },
  {
    id: "applications",
    title: "Theo dõi hồ sơ nhận nuôi",
    summary:
      "Gửi hồ sơ, theo dõi trạng thái, bổ sung thông tin khi được yêu cầu, hoặc rút hồ sơ trước khi hoàn tất.",
  },
  {
    id: "coordination",
    title: "Phối hợp lịch gặp và bàn giao",
    summary:
      "Đề xuất, xác nhận hoặc đổi giờ gặp và bàn giao với trạm cứu hộ. Lịch đã xác nhận là một thỏa thuận, chưa phải bằng chứng việc bàn giao đã diễn ra.",
  },
  {
    id: "intake",
    title: "Tiếp nhận và gửi gắm thú cưng",
    summary:
      "Đề nghị trạm cứu hộ tiếp nhận một con vật, theo hình thức Chủ nuôi gửi gắm hoặc Thú cưng tìm thấy.",
  },
  {
    id: "matching",
    title: "Gợi ý thú cưng bằng AI",
    summary:
      "Mô tả nơi ở và thói quen của bạn bằng lời thường ngày, rồi nhận gợi ý có giải thích dựa trên thông tin đã ghi nhận. Con người đưa ra mọi quyết định.",
  },
  {
    id: "guidance",
    title: "Hướng dẫn nhận nuôi và hỏi đáp",
    summary:
      "Hướng dẫn soạn sẵn về các bước, việc cần chuẩn bị và điều nên biết. Không thay thế câu trả lời của trạm cứu hộ.",
  },
];
