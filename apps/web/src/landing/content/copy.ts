// Visitor-facing copy for the landing page. The page is in Vietnamese.
// "Trạm cứu hộ" is the term for a shelter throughout.

export const copy = {
  skipLink: "Chuyển đến nội dung chính",

  header: {
    logoLabel: "Trang chủ PawLink",
    menuOpen: "Mở menu",
    menuClose: "Đóng menu",
    navLabel: "Điều hướng chính",
    signIn: "Đăng nhập",
    register: "Đăng ký",
    start: "Bắt đầu hành trình",
  },

  hero: {
    eyebrow: "Bàn chân nhỏ. Yêu thương lớn.",
    titleLines: ["Mỗi bàn chân nhỏ", "xứng đáng có", "một mái ấm yêu thương."],
    lead: "PawLink kết nối những người muốn nhận nuôi, hoặc cần trạm cứu hộ tiếp nhận một thú cưng, với các trạm cứu hộ quản lý từng bước.",
    primary: "Tìm thú cưng",
    secondary: "Gửi gắm hoặc báo tìm thấy thú cưng",
    imageAlt:
      "Một chú chó vàng đang cười và một chú mèo màu kem ngồi sát bên nhau, theo phong cách đất sét mềm",
    noteLines: ["Một mái ấm trọn đời?", "Đồng ý ngay!"],
  },

  ribbon: {
    label: "PawLink hướng đến điều gì",
    phrases: [
      "Tìm một người bạn",
      "Gặp gỡ trước khi quyết định",
      "Trạm cứu hộ xác nhận mọi lần bàn giao",
      "Bé nào cũng có một nơi thuộc về",
    ],
  },

  capabilities: {
    eyebrow: "PawLink giúp được gì",
    titleLines: ["Một nơi cho mọi", "bước đồng hành."],
    intro:
      "Lộ trình rõ ràng từ lần gặp đầu tiên đến buổi bàn giao do trạm cứu hộ xác nhận.",
  },

  pets: {
    eyebrow: "Một lời chào nhỏ. Một người bạn mãi mãi.",
    titleLines: ["Có một bé đặc biệt", "đang chờ bạn."],
    intro:
      "Mỗi bé một tính cách, cùng một trái tim lớn. Hãy gặp những bé đang sẵn sàng bắt đầu lại.",
    filterLabel: "Lọc thú cưng theo loài",
    filterAll: "Tất cả",
    filterDog: "Chó",
    filterCat: "Mèo",
    searchLabel: "Tìm theo tên, giống hoặc khu vực",
    searchPlaceholder: "Tên, giống hoặc khu vực",
    one: "Hiển thị 1 thú cưng.",
    many: (n: number) => `Hiển thị ${n} thú cưng.`,
    empty: "Chưa có bé nào phù hợp. Hãy thử tên khác hoặc chọn “Tất cả”.",
    illustrativeProfiles: "Hồ sơ minh họa",
    discoverAll: "Xem tất cả thú cưng đang chờ",
    footnote:
      "Mọi thú cưng và trạm cứu hộ trên trang này đều là hư cấu cho bản mẫu.",
    meet: (name: string) => `Gặp ${name}`,
    profileFallbackTitle: "Hồ sơ thú cưng",
    illustrativeProfile: "Hồ sơ minh họa",
    facts: {
      species: "Loài",
      breed: "Giống",
      age: "Tuổi",
      size: "Kích cỡ",
      sex: "Giới tính",
      traits: "Đặc điểm",
      unknown: "Chưa ghi nhận",
      shelter: "Trạm cứu hộ",
      area: "Khu vực",
    },
    apply: "Nộp hồ sơ nhận nuôi",
  },

  journeys: {
    adoptionEyebrow: "Từ lần gặp đầu tiên đến mái ấm trọn đời",
    intakeEyebrow: "Chủ nuôi gửi gắm và thú cưng tìm thấy",
    notesTitle: "Điều cần biết",
    intakeCta: "Gửi yêu cầu tiếp nhận",
  },

  matching: {
    eyebrow: "Gợi ý thú cưng bằng AI",
    titleLines: [
      "Nói điều hợp với cuộc sống của bạn.",
      "Chúng tôi sẽ nêu lý do.",
    ],
    intro:
      "Mô tả nơi ở của bạn bằng lời thường ngày. PawLink giải thích từng gợi ý bằng thông tin đã ghi nhận và nói rõ những gì chưa biết.",
    label: "Bản xem trước minh họa",
    labelNote:
      "Ví dụ này được viết tay. Không có gì ở đây được tính toán hay gửi đi đâu.",
    requestTitle: "1. Một yêu cầu",
    criteriaTitle: "2. PawLink hiểu gì",
    required: "Bắt buộc",
    preferences: "Ưu tiên",
    suggestionTitle: "3. Một gợi ý, kèm lý do",
    factsLabel: "Thông tin đã ghi nhận",
    unknownSuffix: "chưa được ghi nhận",
    limitsLabel: "AI làm và không làm gì",
  },

  stories: {
    eyebrow: "Điều yêu thương làm được",
    titleLines: ["Yêu thương thay đổi", "mọi thứ."],
    intro: "Hai câu chuyện tưởng tượng về những ngày đầu ở nhà mới.",
    note: "Cả hai hình ảnh đều được tạo bằng công cụ AI cho bản mẫu này.",
  },

  faq: {
    eyebrow: "Hướng dẫn nhận nuôi và hỏi đáp",
    titleLines: ["Những câu hỏi nhỏ,", "câu trả lời rõ ràng."],
  },

  finalCta: {
    eyebrow: "Một bước nhỏ. Thật nhiều yêu thương.",
    titleLines: ["Người bạn mới", "đang chờ bạn."],
    lead: "Hãy dành một chỗ nhỏ cho thật nhiều yêu thương.",
    button: "Bắt đầu hành trình",
  },

  chooser: {
    title: "Bạn muốn bắt đầu từ đâu?",
    options: [
      {
        id: "adoption",
        title: "Tôi muốn nhận nuôi",
        body: "Xem việc nhận nuôi diễn ra thế nào, từ lần gặp đầu tiên đến buổi bàn giao được xác nhận.",
      },
      {
        id: "intake",
        title: "Tôi cần trạm cứu hộ tiếp nhận một thú cưng",
        body: "Xem yêu cầu Chủ nuôi gửi gắm hoặc Thú cưng tìm thấy diễn ra thế nào.",
      },
    ],
  },

  dialog: {
    close: "Đóng hộp thoại",
    noticeBadge: "Bản mẫu",
    noticeStep: "Bước trong sản phẩm thật:",
    noticeNext: "Điều xảy ra trong sản phẩm thật:",
    noticeOk: "Đã hiểu",
    noticeFallbackTitle: "Thông báo bản mẫu",
  },

  footer: {
    logoLabel: "PawLink, về đầu trang",
    tagline: "Một chút yêu thương. Một mái ấm trọn đời.",
    findTitle: "Tìm người bạn của bạn",
    findLabel: "Chân trang: tìm người bạn của bạn",
    learnTitle: "Tìm hiểu thêm",
    learnLabel: "Chân trang: tìm hiểu thêm",
    helloTitle: "Gửi lời chào",
    links: {
      pets: "Thú cưng",
      adoption: "Nhận nuôi hoạt động thế nào",
      intake: "Tiếp nhận và gửi gắm",
      matching: "Gợi ý bằng AI",
      faq: "Hỏi đáp",
    },
    email: "hello@pawlink.example",
    made: "Làm với một chút yêu thương.",
    disclaimer:
      "Bản mẫu PA2 của PawLink — mọi thú cưng, trạm cứu hộ, câu chuyện và lời trích đều là minh họa.",
  },

  notFound: {
    title: "Không tìm thấy trang",
    body: "Địa chỉ bạn mở không tồn tại hoặc đã được chuyển đi.",
    home: "Về trang chủ",
  },

  meta: {
    title: "PawLink",
    description:
      "Bản mẫu PawLink: trang giới thiệu việc nhận nuôi và tiếp nhận thú cưng cùng các trạm cứu hộ. Mọi thú cưng, trạm cứu hộ và câu chuyện đều là minh họa.",
  },
} as const;
