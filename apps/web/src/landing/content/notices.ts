import type { NoticeActionKey, PrototypeNotice } from "./types";

const demoNote =
  "Bước này chưa khả dụng trong bản demo. Không có gì bạn làm ở đây được lưu hoặc gửi đi.";

export const notices: Record<NoticeActionKey, PrototypeNotice> = {
  "sign-in": {
    actionKey: "sign-in",
    title: "Đăng nhập",
    realStep: "Đăng nhập vào tài khoản PawLink",
    message: `Trong sản phẩm thật, bạn đăng nhập trước khi nộp hồ sơ hoặc gửi yêu cầu. ${demoNote}`,
  },
  register: {
    actionKey: "register",
    title: "Đăng ký",
    realStep: "Tạo tài khoản PawLink",
    message: `Trong sản phẩm thật, bạn tạo tài khoản trước khi nộp hồ sơ hoặc gửi yêu cầu. ${demoNote}`,
  },
  apply: {
    actionKey: "apply",
    title: "Nộp hồ sơ nhận nuôi",
    realStep: "Nộp hồ sơ nhận nuôi",
    message: `Trong sản phẩm thật, bạn đăng nhập và gửi hồ sơ đến trạm cứu hộ đang quản lý bé. ${demoNote}`,
    nextSteps: [
      "Trạm cứu hộ xem xét hồ sơ của bạn.",
      "Bạn gặp bé trong một buổi gặp bắt buộc.",
      "Trạm xác nhận đã bàn giao thực tế. Chỉ khi đó việc nhận nuôi mới hoàn tất.",
    ],
  },
  "intake-request": {
    actionKey: "intake-request",
    title: "Gửi yêu cầu",
    realStep: "Gửi yêu cầu tiếp nhận (Chủ nuôi gửi gắm hoặc Thú cưng tìm thấy)",
    message: `Trong sản phẩm thật, bạn đăng nhập và gửi yêu cầu đến một trạm cứu hộ. ${demoNote}`,
  },
};
