// Brand and forbidden-content guards (SC-005). Used by unit tests and by the
// end-to-end scan of the rendered page.

/** The old brand, its mascot names, and its domain, in any casing or spacing. */
const OLD_BRAND_PATTERNS: readonly RegExp[] = [
  /milo\s*(?:&|and|\+)?\s*miu/i,
  /miloandmiu/i,
  /\bmilo\b/i,
  /\bmiu\b/i,
];

/** Terms the page must never present as PawLink features or states. */
const FORBIDDEN_CONTENT: readonly { label: string; pattern: RegExp }[] = [
  { label: "health tracking", pattern: /health\s+track/i },
  { label: "weight chart", pattern: /weight\s+(?:chart|overview|tracking)/i },
  { label: "vaccination", pattern: /vaccin/i },
  { label: "daily care", pattern: /daily[-\s]care/i },
  { label: "care reminders", pattern: /\breminders?\b/i },
  { label: "community feature", pattern: /\bcommunity\b/i },
  {
    label: "social network",
    pattern: /\b(?:instagram|facebook|pinterest|tiktok|twitter)\b/i,
  },
  {
    label: "star rating",
    pattern: /★|\bstar rating|\d\s*(?:out of|\/)\s*5 stars?/i,
  },
  { label: "review count", pattern: /\b\d+\s+reviews?\b/i },
  { label: "On Hold state", pattern: /\bon hold\b/i },
  { label: "Adopted state", pattern: /\badopted\b/i },
  { label: "Not Ready state", pattern: /\bnot ready\b/i },
  { label: "waitlist", pattern: /\bwait-?list/i },
  { label: "applicant count", pattern: /\b\d+\s+applicants?\b/i },
  { label: "payment", pattern: /\b(?:payment|pay online|checkout|donat)/i },
  { label: "live chat", pattern: /live\s+chat/i },
  {
    label: "pick-up service",
    pattern:
      /\b(?:we|will)\s+(?:pick|collect)\s+(?:up\s+)?(?:the\s+)?(?:animal|pet)/i,
  },
  { label: "calendar sync", pattern: /calendar\s+sync|google\s+calendar/i },

  // Vietnamese equivalents (the page is in Vietnamese).
  {
    label: "theo dõi sức khỏe",
    pattern: /sức khỏe|theo dõi cân nặng|biểu đồ cân nặng/i,
  },
  { label: "tiêm phòng", pattern: /tiêm (?:phòng|chủng)|vắc[\s-]?xin/i },
  { label: "chăm sóc hằng ngày", pattern: /chăm sóc (?:hằng|hàng) ngày/i },
  { label: "nhắc nhở", pattern: /nhắc nhở|nhắc lịch/i },
  { label: "cộng đồng", pattern: /cộng đồng/i },
  { label: "mạng xã hội", pattern: /mạng xã hội/i },
  {
    label: "đánh giá sao",
    pattern: /đánh giá \d|\d\s*(?:\/|trên)\s*5\s*sao|\d\s+sao\b/i,
  },
  { label: "số lượt đánh giá", pattern: /\d+\s+(?:lượt\s+)?đánh giá/i },
  { label: "trạng thái giữ chỗ", pattern: /đang (?:được )?giữ chỗ/i },
  { label: "trạng thái đã nhận nuôi", pattern: /đã được nhận nuôi/i },
  { label: "chưa sẵn sàng", pattern: /chưa sẵn sàng (?:để )?nhận nuôi/i },
  { label: "danh sách chờ", pattern: /danh sách chờ/i },
  {
    label: "số người nộp hồ sơ",
    pattern: /\d+\s+(?:người nộp|ứng viên|hồ sơ đang chờ)/i,
  },
  { label: "thanh toán", pattern: /thanh toán|quyên góp/i },
  {
    label: "trò chuyện trực tiếp",
    pattern: /(?:chat|trò chuyện)\s+trực tiếp/i,
  },
  { label: "dịch vụ đến đón", pattern: /chúng tôi (?:sẽ )?(?:đến )?đón/i },
  { label: "đồng bộ lịch", pattern: /đồng bộ lịch/i },
];

export function findOldBrand(text: string): string[] {
  return OLD_BRAND_PATTERNS.filter((p) => p.test(text)).map((p) => p.source);
}

export function findForbiddenContent(text: string): string[] {
  return FORBIDDEN_CONTENT.filter((f) => f.pattern.test(text)).map(
    (f) => f.label,
  );
}

/** Convenience: true when the text is clean of both lists. */
export function isCleanCopy(text: string): boolean {
  return (
    findOldBrand(text).length === 0 && findForbiddenContent(text).length === 0
  );
}
