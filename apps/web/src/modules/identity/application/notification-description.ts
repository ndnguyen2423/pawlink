/** Who has to act after the event, from the reader's point of view. */
export type NotificationActor = "you" | "other" | "none";

export interface NotificationDescription {
  /** The new status, in plain Vietnamese. */
  status: string;
  actor: NotificationActor;
  /** The next step for this reader. */
  next: string;
}

export type RecipientKind = "user" | "shelter";

type Entry = Partial<Record<RecipientKind, NotificationDescription>>;

const d = (
  status: string,
  actor: NotificationActor,
  next: string,
): NotificationDescription => ({ status, actor, next });

/** What each appointment event means for the party that did not cause it. */
const appointment = (
  status: string,
  actor: NotificationActor,
  next: string,
): Entry => ({ user: d(status, actor, next), shelter: d(status, actor, next) });

/**
 * Derived, never stored: the description follows from the event type and who
 * reads it (PAW-63). Each type is produced by exactly one kind of recipient,
 * except appointment events, which go to whichever party did not act. An
 * integration test runs the real adoption, appointment and intake flows and
 * reads the stored notifications, so a new event cannot ship without an entry
 * here, and an entry for an event nothing stores is reported. Adoption types do
 * not share one prefix (`information_*`, `application_*`) and `application_*`
 * is partly built at run time, so a text search of the source cannot see them.
 */
const DESCRIPTIONS: Record<string, Entry> = {
  // Adoption applications
  application_submitted: {
    shelter: d("Có hồ sơ nhận nuôi mới", "you", "Mở hồ sơ và bắt đầu xem xét."),
  },
  application_review_started: {
    user: d(
      "Hồ sơ đang được xem xét",
      "other",
      "Chờ trạm xem xét. Bạn sẽ được báo khi có kết quả hoặc khi cần bổ sung.",
    ),
  },
  information_requested: {
    user: d(
      "Hồ sơ cần bổ sung thông tin",
      "you",
      "Mở hồ sơ và trả lời câu hỏi của trạm.",
    ),
  },
  information_provided: {
    shelter: d(
      "Người nộp đã bổ sung thông tin, hồ sơ trở lại Đang xem xét",
      "you",
      "Mở hồ sơ, đọc câu trả lời rồi tiếp tục xem xét.",
    ),
  },
  application_rejected: {
    user: d(
      "Hồ sơ đã bị từ chối",
      "none",
      "Không cần làm gì. Mở hồ sơ để xem lý do.",
    ),
  },
  application_selected: {
    user: d(
      "Hồ sơ được chọn để hẹn xem thú cưng",
      "you",
      "Mở hồ sơ để xác nhận hoặc đề xuất lịch xem thú cưng.",
    ),
  },
  application_waitlisted: {
    user: d(
      "Hồ sơ vào danh sách chờ",
      "none",
      "Không cần làm gì. Bạn sẽ được báo nếu hồ sơ đang được chọn không tiếp tục.",
    ),
  },
  application_released: {
    user: d(
      "Hồ sơ trở lại bước xem xét",
      "other",
      "Chờ trạm xem xét lại hồ sơ của bạn.",
    ),
  },
  application_closed: {
    user: d(
      "Hồ sơ đã đóng",
      "none",
      "Bạn có thể xem các thú cưng khác ở trang Khám phá.",
    ),
  },
  application_handover_approved: {
    user: d(
      "Hồ sơ được duyệt để bàn giao",
      "you",
      "Mở hồ sơ để xác nhận hoặc đề xuất lịch bàn giao.",
    ),
  },
  application_completed: {
    user: d(
      "Nhận nuôi đã hoàn tất",
      "none",
      "Không cần làm gì thêm. Cảm ơn bạn đã nhận nuôi.",
    ),
  },
  application_withdrawn: {
    shelter: d(
      "Người nộp đã rút hồ sơ",
      "none",
      "Xem hồ sơ và kiểm tra các hồ sơ đang chờ nếu có.",
    ),
  },

  // Appointments (to the party that did not act)
  appointment_proposed: appointment(
    "Có lịch hẹn mới chờ xác nhận",
    "you",
    "Mở hồ sơ để xác nhận, từ chối hoặc đề xuất giờ khác.",
  ),
  appointment_replaced: appointment(
    "Bên kia đề xuất một giờ khác",
    "you",
    "Mở hồ sơ để xác nhận, từ chối hoặc đề xuất lại.",
  ),
  appointment_confirmed: appointment(
    "Lịch hẹn đã được xác nhận",
    "none",
    "Các giờ đề xuất khác của cùng loại (nếu có) đã được huỷ. Xem lịch hẹn trong hồ sơ.",
  ),
  appointment_declined: appointment(
    "Đề xuất lịch hẹn bị từ chối",
    "you",
    "Đề xuất một giờ khác nếu vẫn cần hẹn.",
  ),
  appointment_cancelled: appointment(
    "Lịch hẹn đã bị huỷ",
    "you",
    "Đề xuất lịch mới nếu vẫn cần hẹn. Trạng thái hồ sơ không đổi.",
  ),
  appointment_no_show: appointment(
    "Lịch hẹn được ghi nhận là vắng mặt",
    "none",
    "Trạng thái hồ sơ không đổi. Có thể đề xuất lịch hẹn mới.",
  ),

  // Intake requests
  intake_submitted: {
    shelter: d(
      "Có yêu cầu tiếp nhận mới",
      "you",
      "Mở yêu cầu và bắt đầu xem xét.",
    ),
  },
  intake_review_started: {
    user: d(
      "Yêu cầu đang được xem xét",
      "other",
      "Chờ trạm xem xét. Bạn sẽ được báo khi có kết quả hoặc khi cần bổ sung.",
    ),
  },
  intake_information_requested: {
    user: d(
      "Yêu cầu cần bổ sung thông tin",
      "you",
      "Mở yêu cầu và trả lời câu hỏi của trạm.",
    ),
  },
  intake_information_provided: {
    shelter: d(
      "Yêu cầu đã được bổ sung và quay lại bước xem xét",
      "you",
      "Xem câu trả lời rồi chấp nhận, từ chối hoặc hỏi thêm.",
    ),
  },
  intake_accepted: {
    user: d(
      "Yêu cầu được chấp nhận, chờ bàn giao",
      "you",
      "Thống nhất lịch bàn giao rồi đưa thú cưng đến trạm. Hồ sơ thú cưng chỉ được tạo khi trạm xác nhận đã nhận.",
    ),
  },
  intake_declined: {
    user: d(
      "Yêu cầu đã bị từ chối",
      "none",
      "Xem lý do trong yêu cầu. Bạn có thể gửi yêu cầu mới nếu cần.",
    ),
  },
  intake_closed: {
    user: d(
      "Yêu cầu đã được đóng",
      "none",
      "Xem lý do trong yêu cầu. Các lịch hẹn của yêu cầu đã được huỷ.",
    ),
  },
  intake_withdrawn: {
    shelter: d(
      "Chủ yêu cầu đã rút lại yêu cầu",
      "none",
      "Các lịch hẹn của yêu cầu đã được huỷ và không có hồ sơ thú cưng nào được tạo.",
    ),
  },
  intake_received: {
    user: d(
      "Trạm đã tiếp nhận thú cưng",
      "none",
      "Không cần làm gì thêm. Cảm ơn bạn đã tin tưởng PawLink.",
    ),
  },
};

/** Every type that has a description, for the exhaustiveness test. */
export const DESCRIBED_TYPES: readonly string[] = Object.keys(DESCRIPTIONS);

/**
 * The status, actor and next step of a notification for this reader, or null
 * for a type without a description (the summary and link are shown alone).
 */
export function describeNotification(
  type: string,
  recipientKind: RecipientKind,
): NotificationDescription | null {
  return DESCRIPTIONS[type]?.[recipientKind] ?? null;
}

export const ACTOR_LABEL: Record<NotificationActor, string> = {
  you: "Bạn cần thực hiện",
  other: "Đang chờ bên kia",
  none: "Không cần thao tác",
};
