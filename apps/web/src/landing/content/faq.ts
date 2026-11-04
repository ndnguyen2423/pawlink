import type { FaqItem } from "./types";

/** Prepared guidance. It matches the approved workflows and decides nothing. */
export const faqDisclaimer =
  "Phần hỏi đáp chỉ là hướng dẫn chung và không thay thế phản hồi chính thức của trạm cứu hộ.";

export const faqItems: readonly FaqItem[] = [
  {
    topic: "adoption-steps",
    question: "Nhận nuôi một thú cưng diễn ra như thế nào?",
    answer:
      "Bạn tìm một bé, đăng nhập và gửi hồ sơ, trạm cứu hộ xem xét hồ sơ, rồi bạn tham gia một buổi gặp bắt buộc. Nếu trạm quyết định tiếp tục, bạn sắp xếp buổi bàn giao, và trạm xác nhận đã bàn giao thực tế. Chỉ khi đó việc nhận nuôi mới hoàn tất.",
  },
  {
    topic: "what-to-prepare",
    question: "Tôi nên chuẩn bị gì trước khi nộp hồ sơ?",
    answer:
      "Hãy nghĩ về nơi ở, thói quen hằng ngày và người sẽ chăm sóc bé để trả lời các câu hỏi của trạm. Nếu trạm xin thêm thông tin, bạn bổ sung vào chính hồ sơ đó thay vì tạo hồ sơ mới.",
  },
  {
    topic: "mandatory-visit",
    question: "Vì sao buổi gặp là bắt buộc?",
    answer:
      "Gặp bé giúp bạn và trạm cứu hộ kiểm tra xem sự kết nối có phù hợp trước khi bàn giao. Được duyệt để đến gặp bé không có nghĩa là được nhận nuôi: trạm sẽ quyết định có tiếp tục hay không sau buổi gặp.",
  },
  {
    topic: "tracking",
    question: "Làm sao để theo dõi hồ sơ và lịch hẹn của tôi?",
    answer:
      "Trong sản phẩm thật, bạn theo dõi trạng thái của từng yêu cầu và các lịch hẹn ngay trong trang cá nhân, và được báo khi trạng thái hoặc giờ hẹn thay đổi. Bạn chỉ thấy các yêu cầu của chính mình. Lịch đã xác nhận nghĩa là hai bên đã thống nhất, không phải việc bàn giao đã diễn ra.",
  },
  {
    topic: "withdrawing",
    question: "Tôi có thể rút hồ sơ nhận nuôi không?",
    answer:
      "Có. Bạn có thể rút hồ sơ ở bất kỳ giai đoạn nào trước khi việc nhận nuôi hoàn tất. Các lịch hẹn đang chờ hoặc đã xác nhận sẽ bị hủy khi bạn rút. Riêng việc hủy hoặc vắng một buổi hẹn không tự kết thúc hồ sơ của bạn.",
  },
  {
    topic: "intake-preparation",
    question:
      "Tôi nên chuẩn bị gì trước khi nhờ trạm cứu hộ tiếp nhận một thú cưng?",
    answer:
      "Hãy chọn đúng loại yêu cầu: Chủ nuôi gửi gắm hoặc Thú cưng tìm thấy. Với gửi gắm, hãy sẵn sàng nêu lý do bạn không thể tiếp tục chăm sóc. Với thú cưng tìm thấy, hãy ghi lại nơi và thời điểm bạn thấy bé cùng những điều giúp nhận ra bé. Bạn tự đưa con vật đến trạm vì PawLink không có dịch vụ đến đón, và yêu cầu chỉ được coi là đã tiếp nhận sau khi trạm xác nhận.",
  },
];
