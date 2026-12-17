// A phrase outside the pet schema can be understood without pretending it is verifiable.
const vocabulary = [
  ["species", "Cat", "Mèo", "mèo|meo|cats?|kitten"],
  ["species", "Dog", "Chó", "chó|dogs?|puppy"],
  ["species", "Other", "Loài khác", "loài khác|other"],
  ["age", "Baby", "Con non", "con non|sơ sinh|còn bé|baby|mèo con|chó con"],
  ["age", "Young", "Trẻ", "trẻ(?! em| nhỏ| con)|young"],
  ["age", "Adult", "Trưởng thành", "trưởng thành|adult"],
  ["age", "Senior", "Lớn tuổi", "lớn tuổi|già|cao tuổi|senior"],
  ["size", "Small", "Cỡ nhỏ", "(?<!trẻ )nhỏ(?: nhắn)?|bé nhỏ|small"],
  ["size", "Medium", "Cỡ vừa", "cỡ vừa|trung bình|vừa(?! phải)|medium"],
  ["size", "Large", "Cỡ lớn", "to|lớn(?! tuổi)|large|big"],
  ["trait", "Tinh nghịch", "Tinh nghịch", "tinh nghịch|nghịch ngợm|playful"],
  ["trait", "Điềm tĩnh", "Điềm tĩnh", "điềm tĩnh|bình tĩnh|calm"],
  ["trait", "Hiền lành", "Hiền lành", "hiền(?: lành)?|gentle"],
  ["trait", "Thân thiện", "Thân thiện", "thân thiện|friendly"],
  ["trait", "Tò mò", "Tò mò", "tò mò|curious"],
  ["trait", "Quấn người", "Quấn người", "quấn người"],
  ["trait", "Trầm tính", "Trầm tính", "trầm tính"],
  ["trait", "Năng động", "Năng động", "năng động|active"],
  ["trait", "Thông minh", "Thông minh", "thông minh|smart"],
  ["colour", "yellow", "Lông vàng", "vàng|yellow"],
  ["colour", "black", "Lông đen", "đen|black"],
  ["colour", "white", "Lông trắng", "trắng|white"],
  ["colour", "orange", "Lông cam", "cam|orange"],
  ["housing", "apartment", "Hợp chung cư", "chung cư|căn hộ|apartment"],
  ["exercise", "low", "Ít vận động", "ít vận động|ít chạy nhảy|low exercise"],
  ["care", "first", "Hợp người mới nuôi", "người mới nuôi|lần đầu nuôi"],
  ["care", "kids", "Hợp trẻ em", "trẻ em|trẻ nhỏ|trẻ con"],
] as const;
export type Criterion = {
  field: string;
  value: string;
  label: string;
  source: string;
};
export type Criteria = { required: Criterion[]; preferred: Criterion[] };
export function screen(text: string) {
  if (!text || text.length > 1000) return "clarify";
  if (
    /@|https?:|www\.|(?:\d[\s().+-]*){6}|mật khẩu|password|passcode|địa chỉ|điện thoại|liên hệ|cccd|hồ sơ|đơn (?:nhận|xin)|email|token|api key|số nhà|application|phone|address|zalo/iu.test(
      text,
    )
  )
    return "private";
  if (
    /(?:^|\s)(?:không|trừ|hoặc|hay là|ngoại trừ|not|or|except|without)(?:\s|$)/iu.test(
      text,
    )
  )
    return "clarify";
  return "ok";
}
export function phrases(text: string): Criterion[] {
  const found: Criterion[] = [];
  for (const [field, value, label, pattern] of vocabulary) {
    const match = text.match(
      new RegExp("(?<![\\p{L}\\d])(?:" + pattern + ")(?![\\p{L}\\d])", "iu"),
    );
    if (match) found.push({ field, value, label, source: match[0] });
  }
  return found;
}
export function keysFor(length: number) {
  return Array.from({ length }, (_, i) => "c" + i);
}
export function checkedObject(
  raw: unknown,
  keys: string[],
): Record<string, unknown> {
  if (
    !raw ||
    typeof raw !== "object" ||
    Array.isArray(raw) ||
    Object.keys(raw).length !== keys.length ||
    !keys.every((k) => Object.hasOwn(raw, k))
  )
    throw Error("invalid result");
  return raw as Record<string, unknown>;
}
// A model must not demote an explicit requirement when another clause expresses a preference.
function explicitScope(text: string, f: Criterion) {
  const left = text.slice(0, text.indexOf(f.source)).toLowerCase();
  const cues = left.match(
    /(?<!\p{L})(?:bắt buộc|cần|phải|muốn|tìm|ưu tiên|thích(?! hợp)|nếu có|prefer(?:ably)?|must|need|want)(?!\p{L})/gu,
  );
  const last = cues?.at(-1);
  if (last)
    return /ưu tiên|thích|nếu có|prefer/.test(last) ? "preferred" : "required";
  return undefined;
}
export function classify(
  text: string,
  facts: Criterion[],
  raw: unknown,
): Criteria | null {
  const obj = checkedObject(raw, keysFor(facts.length));
  // A plain list such as "chó lớn tuổi" expresses a conjunction.
  const plainList =
    facts
      .reduce((s, f) => s.replace(f.source, " "), text)
      .replace(/[\s,.;]+/g, "").length === 0;
  const criteria: Criteria = { required: [], preferred: [] };
  for (const [i, f] of facts.entries()) {
    const predicted = obj["c" + i];
    if (predicted === "unclear") return null;
    if (predicted !== "required" && predicted !== "preferred")
      throw Error("unknown constraint");
    const kind = plainList ? "required" : (explicitScope(text, f) ?? predicted);
    if (
      kind === "required" &&
      ["age", "size", "species", "colour"].includes(f.field) &&
      criteria.required.some((x) => x.field === f.field)
    )
      return null;
    criteria[kind].push(f);
  }
  return criteria;
}
