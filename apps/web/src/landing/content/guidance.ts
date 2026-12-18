import { faqItems } from "./faq";

export const topics = [
  {
    key: "adoption",
    label: "Nhận nuôi",
    questions: faqItems.filter((item) => item.topic !== "intake-preparation"),
  },
  {
    key: "intake",
    label: "Tiếp nhận",
    questions: [
      ...faqItems.filter((item) => item.topic === "intake-preparation"),
      {
        question: "Khi nào trạm chính thức nhận bé?",
        answer:
          "Sau khi trạm duyệt yêu cầu, bạn thống nhất giờ và trực tiếp đưa bé đến trạm. Chỉ khi nhân viên xác nhận đã nhận bé thì việc tiếp nhận mới hoàn tất.",
      },
      {
        question: "Nếu cần đổi giờ hẹn thì sao?",
        answer:
          "Mở yêu cầu của bạn để xem lịch và đề xuất giờ khác. Kiểm tra thông báo để biết giờ đã được hai bên xác nhận. Hủy lịch không tự hủy yêu cầu.",
      },
    ],
  },
  {
    key: "policy",
    label: "Chính sách",
    questions: [
      {
        question: "Tôi cần đọc chính sách của trạm nào?",
        answer:
          "Hãy chọn đúng trạm đang đăng tin hoặc trạm bạn muốn gửi bé. Đọc phần nhận nuôi hoặc tiếp nhận phù hợp trước khi gửi.",
      },
      {
        question: "Chính sách thay đổi khi tôi đang điền đơn thì sao?",
        answer:
          "Bạn cần đọc và xác nhận lại chính sách nhận nuôi mới trước khi nộp. Đơn đã gửi vẫn giữ nội dung bạn đã xác nhận.",
      },
    ],
  },
  {
    key: "contact",
    label: "Liên hệ trạm",
    questions: [
      {
        question: "Tôi cần hỏi thêm về một bé thì liên hệ ở đâu?",
        answer:
          "Xem tên trạm trên hồ sơ của bé rồi chọn trạm bên dưới để tìm kênh liên hệ công khai. Chỉ trạm phụ trách mới có thể trả lời về trường hợp cụ thể.",
      },
      {
        question: "Tôi đã gửi yêu cầu, làm sao để bổ sung thông tin?",
        answer:
          "Đăng nhập bằng tài khoản đã gửi yêu cầu. Mở thông báo hoặc yêu cầu tương ứng để xem hướng dẫn và trả lời trực tiếp trong hồ sơ.",
      },
    ],
  },
] as const;

export function findTopic(key: unknown) {
  return topics.find((topic) => topic.key === key);
}
