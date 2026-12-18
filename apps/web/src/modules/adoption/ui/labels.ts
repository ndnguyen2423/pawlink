import type { ApplicationStatus } from "../domain/status";

// Visitor-facing text for adoption requests. The UI is Vietnamese.

export const statusLabel: Record<ApplicationStatus, string> = {
  Submitted: "Đã nộp",
  "Under Review": "Đang xem xét",
  "Needs Information": "Cần bổ sung thông tin",
  "Approved for Visit": "Được chọn để gặp bé",
  Waitlisted: "Trong danh sách chờ",
  "Approved for Handover": "Được duyệt để bàn giao",
  Rejected: "Không được tiếp tục",
  Withdrawn: "Đã rút",
  Closed: "Đã đóng",
  Completed: "Hoàn tất nhận nuôi",
};

/** What the status means for the applicant and what, if anything, they can do. */
export const statusHelp: Record<ApplicationStatus, string> = {
  Submitted: "Trạm đã nhận hồ sơ và sẽ bắt đầu xem xét.",
  "Under Review": "Trạm đang xem xét hồ sơ của bạn.",
  "Needs Information":
    "Trạm cần thêm thông tin. Hãy trả lời bên dưới để hồ sơ được xem xét tiếp.",
  "Approved for Visit":
    "Trạm muốn gặp bạn và bé. Buổi gặp là bắt buộc trước khi bàn giao.",
  Waitlisted:
    "Bé đang được giữ cho một hồ sơ khác. Hồ sơ của bạn vẫn còn hiệu lực và có thể được xem xét lại.",
  "Approved for Handover":
    "Buổi gặp đã hoàn tất. Trạm và bạn sẽ hẹn thời gian bàn giao.",
  Rejected: "Trạm quyết định không tiếp tục hồ sơ này.",
  Withdrawn: "Bạn đã rút hồ sơ này.",
  Closed: "Hồ sơ đã được đóng.",
  Completed: "Việc nhận nuôi đã hoàn tất sau khi trạm xác nhận bàn giao.",
};

export const eventLabel: Record<string, string> = {
  submitted: "Đã nộp hồ sơ",
  review_started: "Trạm bắt đầu xem xét",
  information_requested: "Trạm yêu cầu bổ sung thông tin",
  information_provided: "Bạn đã bổ sung thông tin",
  selected_for_visit: "Được chọn để gặp bé",
  waitlisted: "Chuyển vào danh sách chờ",
  released_to_review: "Được xem xét lại",
  withdrawn: "Đã rút hồ sơ",
  rejected: "Không được tiếp tục",
  closed: "Hồ sơ đã đóng",
  closed_pet_unavailable: "Hồ sơ đã đóng vì bé không còn sẵn sàng",
  closed_pet_not_ready: "Hồ sơ đã đóng vì bé chưa sẵn sàng",
  visit_suitable: "Buổi gặp phù hợp",
  visit_not_suitable: "Buổi gặp chưa phù hợp",
  visit_further_review: "Cần xem xét thêm sau buổi gặp",
  conclusion_suitable: "Kết luận sau buổi gặp: phù hợp",
  conclusion_not_suitable: "Kết luận sau buổi gặp: chưa phù hợp",
  completed: "Hoàn tất nhận nuôi",
};

export const housingLabel = {
  House: "Nhà riêng",
  Apartment: "Căn hộ",
  Other: "Khác",
} as const;

export const adoptionCopy = {
  form: {
    title: (pet: string) => `Nộp hồ sơ nhận nuôi ${pet}`,
    lead: "Hãy điền đủ thông tin và đọc chính sách của trạm trước khi gửi.",
    staffBlocked: "Tài khoản nhân viên không thể nộp hồ sơ nhận nuôi.",
    contactName: "Họ và tên",
    contactPhone: "Số điện thoại",
    contactAddress: "Địa chỉ",
    housingType: "Loại nhà ở",
    housingNotes: "Ghi chú về nhà ở (không bắt buộc)",
    experience: "Kinh nghiệm nuôi thú cưng",
    carePlan: "Khả năng chăm sóc",
    policyTitle: "Chính sách của trạm",
    acknowledge: "Tôi đã đọc và đồng ý với chính sách của trạm.",
    submit: "Gửi hồ sơ",
    policyChanged:
      "Chính sách của trạm vừa được cập nhật. Hãy đọc lại và xác nhận một lần nữa.",
    petUnavailable: "Bé này hiện không còn nhận hồ sơ mới.",
    duplicate: "Bạn đã có một hồ sơ đang hoạt động cho bé này.",
    seeExisting: "Xem hồ sơ của bạn",
    backToDiscover: "Về trang khám phá",
    failed: "Chưa gửi được hồ sơ. Vui lòng thử lại.",
  },
  list: {
    title: "Yêu cầu của tôi",
    lead: "Hồ sơ nhận nuôi bạn đã gửi và trạng thái hiện tại của chúng.",
    emptyTitle: "Bạn chưa có hồ sơ nào",
    emptyBody: "Hãy tìm một bé và nộp hồ sơ nhận nuôi đầu tiên.",
    discover: "Khám phá thú cưng",
    updated: "Cập nhật",
    open: "Xem chi tiết",
  },
  detail: {
    back: "← Yêu cầu của tôi",
    status: "Trạng thái",
    history: "Lịch sử",
    yourInfo: "Thông tin bạn đã gửi",
    policy: (version: number) =>
      `Chính sách bạn đã xác nhận (phiên bản ${version})`,
    question: "Câu hỏi của trạm",
    answerLabel: "Câu trả lời của bạn",
    answerSubmit: "Gửi câu trả lời",
    yourAnswer: "Bạn đã trả lời",
    withdraw: "Rút hồ sơ",
    publicPet: "Xem trang của bé",
    petNoLongerPublic:
      "Bé hiện không còn hiển thị công khai. Hồ sơ của bạn vẫn được giữ ở đây.",
    reason: "Lý do",
    stale: (status: string) =>
      `Hồ sơ đã thay đổi. Trạng thái hiện tại: ${status}.`,
    questionChanged:
      "Câu hỏi của trạm đã thay đổi nên câu trả lời chưa được gửi. Vui lòng tải lại trang, đọc câu hỏi mới rồi trả lời.",
    superseded:
      "Câu hỏi này không còn là câu hỏi hiện tại vì trạm đã hỏi lại. Không cần trả lời.",
  },
  withdraw: {
    title: "Rút hồ sơ nhận nuôi",
    impact:
      "Khi rút hồ sơ, các lịch hẹn đang chờ hoặc đã xác nhận của hồ sơ này sẽ bị hủy. Nếu bạn đang giữ bé, bé sẽ được mở lại cho các hồ sơ khác.",
    reason: "Lý do (không bắt buộc)",
    confirm: "Xác nhận rút hồ sơ",
    keep: "Giữ hồ sơ",
    done: "Hồ sơ đã được rút.",
  },
} as const;
