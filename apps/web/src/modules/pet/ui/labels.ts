import {
  AGE_GROUPS,
  SIZES,
  SPECIES,
  type AgeGroup,
  type Size,
  type Species,
} from "../domain/values";

// Visitor-facing labels. Stored values stay English; the UI is Vietnamese.

/** A missing recorded value is shown as unknown and never guessed. */
export const UNKNOWN = "Chưa rõ";

export const speciesLabel: Record<Species, string> = {
  Dog: "Chó",
  Cat: "Mèo",
  Other: "Khác",
};

export const ageLabel: Record<AgeGroup, string> = {
  Baby: "Con non",
  Young: "Trẻ",
  Adult: "Trưởng thành",
  Senior: "Lớn tuổi",
};

export const sizeLabel: Record<Size, string> = {
  Small: "Nhỏ",
  Medium: "Vừa",
  Large: "Lớn",
};

export const sexLabel = { Female: "Cái", Male: "Đực" } as const;

export const SPECIES_OPTIONS = SPECIES.map((value) => ({
  value,
  label: speciesLabel[value],
}));
export const AGE_OPTIONS = AGE_GROUPS.map((value) => ({
  value,
  label: ageLabel[value],
}));
export const SIZE_OPTIONS = SIZES.map((value) => ({
  value,
  label: sizeLabel[value],
}));

export function orUnknown(value: string | null | undefined): string {
  return value === null || value === undefined || value.trim() === ""
    ? UNKNOWN
    : value;
}

/** Label for an optional enum value, or "Chưa rõ" when it is missing. */
export function labelOrUnknown<T extends string>(
  value: T | null,
  labels: Record<T, string>,
): string {
  return value === null ? UNKNOWN : labels[value];
}

/** Presentation-only copy for the public pet screens. */
export const petCopy = {
  discover: {
    title: "Khám phá thú cưng",
    eyebrow: "Khám phá",
    heading: "Tìm một bé đang chờ mái ấm",
    lead: "Mọi bé ở đây đã được trạm cứu hộ đăng công khai và đang sẵn sàng nhận nuôi.",
    filtersTitle: "Tìm kiếm và bộ lọc",
    searchLabel: "Tìm theo tên, giống hoặc mô tả",
    searchPlaceholder: "Ví dụ: Mochi hoặc beagle",
    species: "Loài",
    age: "Độ tuổi",
    size: "Kích cỡ",
    submit: "Tìm kiếm",
    reset: "Xóa bộ lọc",
    found: (n: number) => `Tìm thấy ${n} thú cưng.`,
    emptyTitle: "Chưa có bé nào phù hợp",
    emptyBody: "Hãy thử từ khóa khác hoặc bỏ bớt bộ lọc để xem thêm các bé.",
    emptyPageTitle: "Trang này không có bé nào",
    emptyPageBody:
      "Trang bạn mở nằm sau kết quả cuối cùng. Hãy quay về trang đầu.",
    broader: "hoặc thử bộ lọc rộng hơn.",
    errorTitle: "Chưa tải được danh sách",
    errorBody:
      "Có lỗi ở phía chúng tôi. Tìm kiếm của bạn vẫn được giữ nguyên, hãy thử lại.",
    retry: "Thử lại",
    home: "Về trang chủ",
    invalidTitle: "Một số bộ lọc không hợp lệ",
    invalidBody:
      "Từ khóa hoặc bộ lọc bạn nhập không đúng định dạng. Hãy xóa bộ lọc và thử lại.",
    pages: "Các trang",
    previous: "Trang trước",
    next: "Trang sau",
    page: (page: number, pages: number) => `Trang ${page} / ${pages}`,
  },
  card: {
    noPhoto: "Chưa có ảnh",
    noPhotoLabel: "Chưa có ảnh của bé",
    age: "Tuổi",
    size: "Kích cỡ",
    facts: (name: string) => `Thông tin về ${name}`,
  },
  detail: {
    title: "Hồ sơ thú cưng",
    back: "← Về trang khám phá",
    photos: (name: string) => `Ảnh của ${name}`,
    facts: {
      species: "Loài",
      breed: "Giống",
      sex: "Giới tính",
      age: "Độ tuổi",
      size: "Kích cỡ",
    },
    about: (name: string) => `Về ${name}`,
    description: "Mô tả",
    traits: "Đặc điểm",
    traitsLabel: "Đặc điểm đã ghi nhận",
    shelter: "Trạm cứu hộ",
    shelterProfile: "Xem hồ sơ trạm cứu hộ",
    policies: "Đọc chính sách nhận nuôi",
    apply: (name: string) => `Nộp hồ sơ nhận nuôi ${name}`,
  },
  unavailable: {
    title: "Bé này hiện không có sẵn",
    body: "Trang bạn mở không còn khả dụng. Hãy xem những bé đang chờ mái ấm ngay lúc này.",
    back: "Về trang khám phá",
  },
  error: {
    title: "Chưa tải được hồ sơ này",
    body: "Có lỗi ở phía chúng tôi. Vui lòng thử lại.",
    retry: "Thử lại",
    back: "Về trang khám phá",
  },
  signIn: {
    title: "Đăng nhập sẽ có ở bản sau",
    body: "Tài khoản được xây dựng ở một tính năng khác. Khi có, bạn sẽ đăng nhập rồi quay lại đúng chỗ đang xem.",
    continue: "Tiếp tục (chỉ là bản mẫu)",
  },
  application: {
    title: (name: string) => `Nộp hồ sơ cho ${name}`,
    body: "Biểu mẫu hồ sơ nhận nuôi được xây dựng ở một tính năng sau.",
    back: (name: string) => `Về hồ sơ của ${name}`,
  },
  shelterPlaceholder: {
    title: "Hồ sơ trạm cứu hộ sẽ có ở bản sau",
    body: "Trang hồ sơ và chính sách đầy đủ của trạm cứu hộ được xây dựng ở một tính năng khác.",
    back: "Về trang khám phá",
  },
  nav: {
    home: "Trang chủ",
    discover: "Thú cưng",
    label: "Điều hướng chính",
    logo: "PawLink, về trang chủ",
  },
  footer: {
    note: "Bản mẫu PawLink — mọi thú cưng và trạm cứu hộ đều là hư cấu.",
  },
} as const;
