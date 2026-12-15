import type { AppointmentType } from "../domain/appointment";

export const TYPE_LABEL: Record<AppointmentType, string> = {
  "Adoption Visit": "buổi thăm",
  "Adoption Handover": "buổi bàn giao nhận nuôi",
  "Intake Handover": "buổi bàn giao tiếp nhận",
};

/** Notification texts. They name only the subject (pet or animal) of the recipient's own request, never another applicant. */
export const SUMMARIES = {
  proposed: (t: AppointmentType, s: string) =>
    `Có đề xuất ${TYPE_LABEL[t]} cho ${s}. Vui lòng xác nhận hoặc đề xuất giờ khác.`,
  confirmed: (t: AppointmentType, s: string) =>
    `Lịch ${TYPE_LABEL[t]} cho ${s} đã được xác nhận.`,
  declined: (t: AppointmentType, s: string) =>
    `Đề xuất ${TYPE_LABEL[t]} cho ${s} đã bị từ chối.`,
  /** One combined result when a confirmation cancels its alternatives (D9-A). */
  confirmedAmongAlternatives: (
    t: AppointmentType,
    s: string,
    chosen: string,
    discarded: readonly string[],
  ) =>
    `Lịch ${TYPE_LABEL[t]} cho ${s} đã được xác nhận vào ${chosen}. Các giờ khác đã tự huỷ: ${discarded.join("; ")}.`,
  cancelled: (t: AppointmentType, s: string) =>
    `Lịch ${TYPE_LABEL[t]} cho ${s} đã được huỷ.`,
  replaced: (t: AppointmentType, s: string) =>
    `Có đề xuất thời gian mới cho ${TYPE_LABEL[t]} của ${s}.`,
  noShow: (t: AppointmentType, s: string) =>
    `Ghi nhận vắng mặt tại ${TYPE_LABEL[t]} của ${s}. Có thể đề xuất lịch mới.`,
};

export const REASONS = {
  anotherConfirmed: "Another appointment confirmed",
  counter: "Đề xuất thời gian khác",
  reschedule: "Đổi sang thời gian khác",
  requestEnded: "Yêu cầu đã kết thúc",
};
