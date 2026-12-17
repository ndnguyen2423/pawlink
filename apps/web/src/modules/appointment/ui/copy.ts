import type { AppointmentStatus, AppointmentType } from "../domain/appointment";

export const typeLabel: Record<AppointmentType, string> = {
  "Adoption Visit": "Thăm thú cưng",
  "Adoption Handover": "Bàn giao nhận nuôi",
  "Intake Handover": "Bàn giao tiếp nhận",
};

export const statusLabel: Record<AppointmentStatus, string> = {
  "Pending Confirmation": "Chờ xác nhận",
  Confirmed: "Đã xác nhận",
  Declined: "Đã từ chối",
  Cancelled: "Đã huỷ",
  Completed: "Đã hoàn tất",
  "No-show": "Vắng mặt",
};

export const eventLabel: Record<string, string> = {
  proposed: "Đã đề xuất",
  replacement_proposed: "Đề xuất thời gian mới",
  confirmed: "Đã xác nhận",
  declined: "Đã từ chối",
  countered: "Đề xuất thời gian khác",
  auto_cancelled: "Tự huỷ vì đã xác nhận giờ khác",
  rescheduled: "Đổi thời gian",
  cancelled: "Đã huỷ",
  request_ended: "Huỷ do yêu cầu đã kết thúc",
  visit_Suitable: "Buổi thăm: phù hợp",
  visit_NotSuitable: "Buổi thăm: không phù hợp",
  visit_FurtherReview: "Buổi thăm: cần xem xét thêm",
  handover_completed: "Đã bàn giao",
  no_show: "Ghi nhận vắng mặt",
};

export const appointmentCopy = {
  title: "Lịch hẹn",
  lead: "Mọi thời gian hiển thị theo múi giờ của trạm, nên hai bên luôn thấy cùng một thời điểm.",
  empty: "Chưa có lịch hẹn nào.",
  proposedBy: { User: "Người nhận nuôi đề xuất", Staff: "Trạm đề xuất" },
  location: "Địa điểm",
  absent: { User: "Vắng mặt: người nhận nuôi", Staff: "Vắng mặt: trạm" },
  history: "Lịch sử",
  propose: {
    title: "Đề xuất lịch hẹn",
    type: "Loại lịch hẹn",
    date: "Ngày",
    time: "Giờ",
    location: "Địa điểm",
    shelterLocation: "Địa điểm bàn giao là trạm.",
    zoneHint: (zone: string) => `Giờ theo múi giờ của trạm (${zone}).`,
    submit: "Gửi đề xuất",
    none: "Hiện chưa thể đề xuất lịch hẹn nào cho yêu cầu này.",
  },
  actions: {
    confirm: "Xác nhận",
    decline: "Từ chối",
    counter: "Đề xuất giờ khác",
    reschedule: "Đổi thời gian",
    cancel: "Huỷ lịch hẹn",
    confirmCancel: "Xác nhận huỷ",
    cancelReason: "Lý do (không bắt buộc)",
    newTimeSubmit: "Gửi thời gian mới",
    rescheduleWarning:
      "Giờ hẹn đã xác nhận sẽ bị hủy ngay khi bạn gửi, và bên kia sẽ được báo về thời gian mới.",
    counterHelp:
      "Đề xuất này thay cho lời đề xuất đang chờ; lời đề xuất cũ sẽ được ghi là đã từ chối.",
    handover: "Xác nhận đã bàn giao",
    handoverHelp:
      "Chỉ xác nhận sau khi thú cưng đã thực sự được bàn giao. Hồ sơ sẽ hoàn tất.",
    noShow: "Ghi nhận vắng mặt",
    noShowAbsent: "Bên vắng mặt",
    noShowUnknown: "Chưa rõ",
    receiptLink: "Xác nhận tiếp nhận tại trang yêu cầu",
  },
  outcome: {
    title: "Kết quả buổi thăm",
    help: "Chỉ ghi nhận sau khi buổi thăm đã diễn ra.",
    Suitable: "Phù hợp",
    NotSuitable: "Không phù hợp",
    FurtherReview: "Cần xem xét thêm",
    reason: "Lý do (bắt buộc nếu không phù hợp)",
    submit: "Ghi nhận kết quả",
  },
  notices: {
    appt_proposed: "Đã gửi đề xuất lịch hẹn.",
    appt_confirmed: "Đã xác nhận lịch hẹn.",
    appt_declined: "Đã từ chối đề xuất.",
    appt_cancelled: "Đã huỷ lịch hẹn.",
    appt_replaced: "Đã gửi thời gian mới. Lịch cũ không còn hiệu lực.",
    appt_outcome: "Đã ghi nhận kết quả buổi thăm.",
    appt_noshow:
      "Đã ghi nhận vắng mặt. Hồ sơ giữ nguyên, có thể đề xuất lịch mới.",
    appt_handover: "Đã xác nhận bàn giao. Hồ sơ nhận nuôi đã hoàn tất.",
  } as Record<string, string>,
  /** Conflict reasons from the use cases, in the user's language. */
  reasons: {
    request_not_active:
      "Yêu cầu hiện không ở trạng thái cho phép đặt lịch này.",
    needs_suitable_decision:
      "Cần có kết quả buổi thăm phù hợp trước khi hẹn bàn giao.",
    further_review_unresolved:
      "Buổi thăm đang chờ xem xét thêm. Chưa thể hẹn bàn giao.",
    confirmed_exists:
      "Đã có lịch hẹn được xác nhận cho loại này. Hãy đổi thời gian của lịch đó.",
    not_allowed: "Bạn không thể thực hiện thao tác này với lịch hẹn.",
    stale: "Lịch hẹn đã thay đổi. Vui lòng tải lại trang.",
    schedule_changed:
      "Lịch hẹn đã thay đổi nên thời gian mới chưa được gửi. Vui lòng xem lịch hẹn hiện tại rồi thử lại.",
    wrong_type: "Thao tác không phù hợp với loại lịch hẹn.",
    not_visit_holder: "Hồ sơ này hiện không giữ thú cưng cho buổi thăm.",
    handover_gate:
      "Chưa thể bàn giao: cần kết quả phù hợp và hồ sơ đang chờ bàn giao.",
    outcome_already_recorded: "Buổi thăm đã được ghi nhận với kết quả khác.",
  } as Record<string, string>,
  generic: "Không thể thực hiện thao tác. Vui lòng thử lại.",
};

export const intakeCopy = {
  kind: {
    "Owner Surrender": "Chủ gửi lại thú cưng",
    "Found Animal": "Nhặt được thú cưng",
  },
  status: {
    Submitted: "Đã gửi",
    "Under Review": "Đang xem xét",
    "Needs Information": "Cần bổ sung",
    "Accepted for Handover": "Chấp nhận, chờ bàn giao",
    Received: "Đã tiếp nhận",
    Declined: "Đã từ chối",
    Withdrawn: "Đã rút lại",
    Closed: "Đã đóng",
  } as Record<string, string>,
  simulated:
    "Dữ liệu mô phỏng: yêu cầu này là dữ liệu demo, chưa phải một yêu cầu thật.",
  species: { Dog: "Chó", Cat: "Mèo", Other: "Khác" } as Record<string, string>,
  list: {
    title: "Yêu cầu tiếp nhận",
    lead: "Các yêu cầu gửi lại thú cưng hoặc báo nhặt được thú cưng của bạn, và trạng thái xử lý của từng yêu cầu.",
    staffLead:
      "Yêu cầu tiếp nhận gửi tới trạm của bạn. Mở từng yêu cầu để xem xét, hỏi thêm, chấp nhận hoặc từ chối.",
    create: "Gửi yêu cầu mới",
    empty: "Bạn chưa có yêu cầu tiếp nhận nào.",
    staffEmpty: "Trạm chưa có yêu cầu tiếp nhận nào.",
    open: "Xem chi tiết",
  },
  detail: {
    back: "← Quay lại danh sách",
    animal: "Thú cưng",
    species: "Loài",
    shelter: "Trạm",
    description: "Mô tả",
    reason: "Lý do",
    receivedAt: "Tiếp nhận lúc",
    carer: "Người đang chăm sóc",
    surrenderReason: "Lý do bàn giao",
    foundAt: "Tìm thấy lúc",
    foundLocation: "Nơi tìm thấy",
    features: "Đặc điểm nhận dạng",
    condition: "Tình trạng quan sát được",
    history: "Lịch sử xử lý",
    questions: "Thông tin trạm yêu cầu bổ sung",
    unanswered: "Chưa trả lời",
    answerLabel: "Trả lời",
    petRecord: "Hồ sơ thú cưng nội bộ đã được tạo (chưa công khai).",
    openPet: "Mở hồ sơ thú cưng",
  },
  receive: {
    title: "Xác nhận đã tiếp nhận",
    help: "Chỉ xác nhận sau khi thú cưng đã thực sự được bàn giao cho trạm. Hệ thống sẽ tạo hồ sơ thú cưng nội bộ (Chưa sẵn sàng, Bản nháp) và thông báo cho người gửi.",
    submit: "Xác nhận đã tiếp nhận",
    done: "Đã xác nhận tiếp nhận. Hồ sơ thú cưng nội bộ đã được tạo.",
    repeated: "Yêu cầu đã được tiếp nhận trước đó. Hồ sơ thú cưng giữ nguyên.",
  },
  withdraw: {
    title: "Rút lại yêu cầu",
    help: "Các lịch hẹn của yêu cầu sẽ bị huỷ và sẽ không có hồ sơ thú cưng nào được tạo.",
    reason: "Lý do (không bắt buộc)",
    submit: "Xác nhận rút lại",
    done: "Đã rút lại yêu cầu. Các lịch hẹn đã được huỷ.",
  },
  events: {
    submitted: "Đã gửi yêu cầu",
    review_started: "Trạm bắt đầu xem xét",
    information_requested: "Trạm yêu cầu bổ sung thông tin",
    information_provided: "Chủ yêu cầu đã bổ sung thông tin",
    accepted: "Trạm chấp nhận yêu cầu",
    declined: "Trạm từ chối yêu cầu",
    closed: "Trạm đóng yêu cầu",
    withdrawn: "Chủ yêu cầu rút lại",
    received: "Trạm xác nhận đã tiếp nhận",
  } as Record<string, string>,
  form: {
    title: "Gửi yêu cầu tiếp nhận",
    lead: "Chọn loại yêu cầu và điền thông tin tối thiểu. Trạm sẽ xem xét và liên hệ với bạn qua thông báo; chưa có hồ sơ thú cưng nào được tạo cho đến khi trạm xác nhận đã nhận thú.",
    staffBlocked: "Chỉ người dùng mới có thể gửi yêu cầu tiếp nhận.",
    kind: "Loại yêu cầu",
    shelter: "Trạm tiếp nhận",
    animalName: "Tên thú cưng",
    animalNameFound: "Tên thú cưng (không bắt buộc)",
    species: "Loài",
    description: "Mô tả thú cưng",
    descriptionFound: "Mô tả thêm (không bắt buộc)",
    carerName: "Người đang chăm sóc",
    surrenderReason: "Lý do bàn giao",
    foundDate: "Ngày tìm thấy",
    foundTime: "Giờ tìm thấy",
    foundLocation: "Nơi tìm thấy",
    features: "Đặc điểm nhận dạng",
    condition: "Tình trạng quan sát được",
    submit: "Gửi yêu cầu",
    cancel: "Quay lại danh sách",
    noShelter: "Hiện chưa có trạm nào nhận yêu cầu tiếp nhận.",
    failed: "Chưa gửi được yêu cầu. Vui lòng thử lại.",
    submitted: "Đã gửi yêu cầu. Trạm sẽ xem xét và thông báo cho bạn.",
  },
  decide: {
    title: "Xử lý yêu cầu",
    help: "Mỗi quyết định được ghi vào lịch sử và thông báo cho người gửi.",
    reason: "Lý do (bắt buộc khi từ chối hoặc đóng)",
    question: "Câu hỏi cần người gửi bổ sung (bắt buộc khi yêu cầu bổ sung)",
    actions: {
      start_review: "Bắt đầu xem xét",
      ask: "Yêu cầu bổ sung",
      accept: "Chấp nhận",
      decline: "Từ chối",
      close: "Đóng yêu cầu",
    } as Record<string, string>,
    done: {
      start_review: "Đã chuyển sang Đang xem xét.",
      ask: "Đã gửi yêu cầu bổ sung cho người gửi.",
      accept:
        "Đã chấp nhận. Hãy đề xuất lịch bàn giao hoặc xác nhận khi đã nhận thú.",
      decline: "Đã từ chối yêu cầu.",
      close: "Đã đóng yêu cầu. Các lịch hẹn đã được huỷ.",
    } as Record<string, string>,
  },
  supply: {
    title: "Bổ sung thông tin",
    help: "Trạm cần thêm thông tin trước khi tiếp tục. Câu trả lời của bạn đưa yêu cầu trở lại bước xem xét.",
    answer: "Thông tin bổ sung",
    submit: "Gửi thông tin",
    done: "Đã gửi thông tin bổ sung. Trạm sẽ tiếp tục xem xét.",
  },
  conflicts: {
    decision_unavailable:
      "Quyết định này không còn khả dụng vì yêu cầu đã đổi trạng thái. Vui lòng tải lại trang.",
    not_awaiting_information:
      "Yêu cầu hiện không chờ bổ sung thông tin nên không thể gửi thêm.",
    question_changed:
      "Câu hỏi của trạm đã thay đổi nên câu trả lời chưa được gửi. Vui lòng đọc lại câu hỏi mới rồi trả lời.",
    not_receivable:
      "Yêu cầu không ở trạng thái chờ bàn giao nên chưa thể xác nhận tiếp nhận.",
    not_withdrawable:
      "Yêu cầu đã được tiếp nhận hoặc đã kết thúc nên không thể rút lại.",
    stale: "Yêu cầu đã thay đổi. Vui lòng tải lại trang.",
  } as Record<string, string>,
};
