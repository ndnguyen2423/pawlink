// Generic notification and reason texts. They never name another applicant.

export const REASONS = {
  petUnavailable: "Bé không còn sẵn sàng để nhận nuôi.",
  petNotReady: "Bé tạm thời chưa sẵn sàng nhận nuôi.",
  petAdopted: "Bé đã được nhận nuôi.",
  withdrawnDefault: "Người nộp đơn đã rút hồ sơ.",
} as const;

export const SUMMARIES = {
  submittedShelter: (pet: string) => `Có hồ sơ nhận nuôi mới cho ${pet}.`,
  informationRequested: (pet: string) =>
    `Trạm cần thêm thông tin cho hồ sơ nhận nuôi ${pet} của bạn.`,
  informationProvidedShelter: (pet: string) =>
    `Người nộp đã bổ sung thông tin cho hồ sơ ${pet}.`,
  reviewStarted: (pet: string) =>
    `Hồ sơ nhận nuôi ${pet} của bạn đang được xem xét.`,
  withdrawnShelter: (pet: string) => `Một hồ sơ nhận nuôi ${pet} đã được rút.`,
  rejected: (pet: string) =>
    `Hồ sơ nhận nuôi ${pet} của bạn không được tiếp tục.`,
  closed: (pet: string) => `Hồ sơ nhận nuôi ${pet} của bạn đã được đóng.`,
  releasedToReview: (pet: string) =>
    `Hồ sơ nhận nuôi ${pet} của bạn được xem xét lại.`,
  waitlisted: (pet: string) =>
    `Hồ sơ nhận nuôi ${pet} của bạn đang trong danh sách chờ.`,
  selected: (pet: string) =>
    `Hồ sơ nhận nuôi ${pet} của bạn được chọn để gặp bé.`,
  handoverApproved: (pet: string) =>
    `Hồ sơ nhận nuôi ${pet} của bạn đã được duyệt để tiến tới bàn giao.`,
  completed: (pet: string) => `Việc nhận nuôi ${pet} đã hoàn tất.`,
  closedPetAdopted: (pet: string) =>
    `Hồ sơ nhận nuôi ${pet} của bạn đã đóng vì bé đã được nhận nuôi.`,
  closedPetNotReady: (pet: string) =>
    `Hồ sơ nhận nuôi ${pet} của bạn đã đóng vì bé tạm thời chưa sẵn sàng.`,
} as const;
