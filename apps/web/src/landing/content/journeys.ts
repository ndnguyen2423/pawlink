import type { Journey } from "./types";

// Step order and meaning mirror the approved workflows (docs/requirements,
// sections 3.1 and 3.2). The content test in journeys.test.ts checks them.
// Visitor-facing text is Vietnamese.

export const adoptionJourney: Journey = {
  id: "adoption",
  heading: "Nhận nuôi một bé,\ntừng bước một.",
  intro:
    "Lộ trình rõ ràng từ lần gặp đầu tiên đến buổi bàn giao do trạm cứu hộ xác nhận.",
  steps: [
    {
      order: 1,
      title: "Khám phá thú cưng",
      body: "Xem các bé đang chờ mái ấm và mở hồ sơ để biết trạm cứu hộ đứng sau mỗi bé.",
    },
    {
      order: 2,
      title: "Đăng nhập và nộp hồ sơ",
      body: "Đăng nhập, rồi gửi hồ sơ nhận nuôi đến trạm cứu hộ đang quản lý bé.",
    },
    {
      order: 3,
      title: "Trạm cứu hộ xem xét hồ sơ",
      body: "Trạm đọc hồ sơ, có thể xin thêm thông tin và quyết định bạn có được mời đến gặp bé hay không.",
    },
    {
      order: 4,
      title: "Buổi gặp bắt buộc",
      body: "Bạn và trạm hẹn giờ rồi gặp bé. Buổi gặp là bắt buộc trước mọi lần bàn giao.",
    },
    {
      order: 5,
      title: "Sắp xếp bàn giao",
      body: "Nếu trạm quyết định tiếp tục, hai bên thống nhất giờ bàn giao. Giờ đã xác nhận là một thỏa thuận, chưa phải việc bàn giao.",
    },
    {
      order: 6,
      title: "Trạm xác nhận đã bàn giao và việc nhận nuôi hoàn tất",
      body: "Sau buổi bàn giao thực tế, trạm cứu hộ xác nhận. Chỉ khi đó việc nhận nuôi mới hoàn tất.",
    },
  ],
  notes: [
    "Được duyệt để đến gặp bé không có nghĩa là được nhận nuôi.",
    "Buổi gặp là bắt buộc trước mọi lần bàn giao.",
    "Việc nhận nuôi chỉ hoàn tất sau khi trạm cứu hộ xác nhận đã bàn giao thực tế.",
    "Bạn có thể rút hồ sơ ở bất kỳ giai đoạn nào trước khi hoàn tất.",
    "Lịch hẹn bị hủy hoặc vắng mặt không tự kết thúc hồ sơ của bạn.",
  ],
};

export const intakeJourney: Journey = {
  id: "intake",
  heading: "Cần trạm cứu hộ\ntiếp nhận một thú cưng?",
  intro:
    "Chủ nuôi gửi gắm và Thú cưng tìm thấy đi theo cùng một lộ trình. Trạm cứu hộ quyết định, và con vật chỉ được coi là đã tiếp nhận sau khi trạm xác nhận.",
  steps: [
    {
      order: 1,
      title: "Đăng nhập và gửi yêu cầu",
      body: "Chọn Chủ nuôi gửi gắm nếu bạn không thể tiếp tục chăm sóc thú cưng, hoặc Thú cưng tìm thấy nếu bạn nhặt được một bé. Hãy cho trạm biết những gì bạn biết.",
    },
    {
      order: 2,
      title: "Trạm cứu hộ xem xét",
      body: "Trạm xem xét yêu cầu và có thể xin bạn bổ sung thông tin.",
    },
    {
      order: 3,
      title: "Chấp nhận bàn giao",
      body: "Nếu trạm đồng ý tiến hành, yêu cầu được chấp nhận để bàn giao. Điều này chưa có nghĩa là con vật đã được tiếp nhận.",
    },
    {
      order: 4,
      title: "Hẹn giờ gửi thú cưng",
      body: "Bạn và trạm thống nhất thời gian và địa điểm bàn giao.",
    },
    {
      order: 5,
      title: "Bạn đưa thú cưng đến trạm",
      body: "Bạn tự đưa con vật đến nơi đã hẹn. PawLink không có dịch vụ đến đón.",
    },
    {
      order: 6,
      title: "Trạm xác nhận đã tiếp nhận",
      body: "Chỉ khi trạm xác nhận đã nhận con vật thì yêu cầu mới được coi là đã tiếp nhận.",
    },
  ],
  notes: [
    "Chủ nuôi gửi gắm và Thú cưng tìm thấy là hai loại yêu cầu.",
    "Chấp nhận không đồng nghĩa với đã tiếp nhận: con vật chỉ được coi là đã tiếp nhận sau khi trạm cứu hộ xác nhận.",
    "Bạn tự đưa con vật đến trạm cứu hộ. PawLink không có dịch vụ đến đón.",
    "Hồ sơ thú cưng chỉ được tạo sau khi trạm xác nhận đã tiếp nhận con vật.",
    "Báo tìm thấy thú cưng không đồng nghĩa bạn là chủ sở hữu của bé.",
    "Bạn có thể rút yêu cầu trước khi trạm cứu hộ tiếp nhận con vật.",
  ],
};
