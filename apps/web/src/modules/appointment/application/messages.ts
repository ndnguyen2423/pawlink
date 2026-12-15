import type { AppointmentType } from "../domain/appointment";

export const TYPE_LABEL: Record<AppointmentType, string> = {
  "Adoption Visit": "buổi thăm",
  "Adoption Handover": "buổi bàn giao nhận nuôi",
  "Intake Handover": "buổi bàn giao tiếp nhận",
};

/** The inbox accepts at most this many characters per summary (`notifications_summary_check`). */
export const SUMMARY_MAX = 500;

/** Notification texts. They name only the subject (pet or animal) of the recipient's own request, never another applicant. */
export const SUMMARIES = {
  proposed: (t: AppointmentType, s: string) =>
    `Có đề xuất ${TYPE_LABEL[t]} cho ${s}. Vui lòng xác nhận hoặc đề xuất giờ khác.`,
  confirmed: (t: AppointmentType, s: string) =>
    `Lịch ${TYPE_LABEL[t]} cho ${s} đã được xác nhận.`,
  declined: (t: AppointmentType, s: string) =>
    `Đề xuất ${TYPE_LABEL[t]} cho ${s} đã bị từ chối.`,
  /**
   * One combined result when a confirmation cancels its alternatives (D9-A).
   * The full text lists every discarded time; when that would not fit the
   * inbox limit, it keeps the chosen time and says how many were cancelled.
   */
  confirmedAmongAlternatives: (
    t: AppointmentType,
    s: string,
    chosen: string,
    discarded: readonly string[],
    max: number = SUMMARY_MAX,
  ) => {
    const head = `Lịch ${TYPE_LABEL[t]} cho ${s} đã được xác nhận vào ${chosen}.`;
    const full = `${head} Các giờ khác đã tự huỷ: ${discarded.join("; ")}.`;
    if (full.length <= max) return full;
    const short = `${head} Đã huỷ ${discarded.length} lịch khác. Xem chi tiết trong lịch sử hẹn.`;
    return short.length <= max ? short : short.slice(0, max);
  },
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
