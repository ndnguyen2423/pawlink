// A phrase outside the pet schema can be understood without pretending it is verifiable.
const vocabulary = [
  ["species", "Cat", "Mèo", "mèo|meo|cats?|kitten"],
  ["species", "Dog", "Chó", "chó|dogs?|puppy"],
  ["species", "Other", "Loài khác", "loài khác|other"],
  ["kind", "bird", "Chim", "chim(?! vẹt)(?: cảnh)?|bird"],
  ["kind", "parrot", "Vẹt", "(?:chim )?vẹt|parrot"],
  ["kind", "rabbit", "Thỏ", "thỏ|rabbit|bunny"],
  ["kind", "hamster", "Hamster", "(?:chuột )?hamster"],
  ["kind", "mouse", "Chuột", "chuột(?! hamster)"],
  ["kind", "turtle", "Rùa", "rùa|turtle"],
  ["kind", "fish", "Cá", "cá(?! nhân)|fish"],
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
  start: number;
};
export type Criteria = { required: Criterion[]; preferred: Criterion[] };

export function screen(input: string) {
  const text = input
    .normalize("NFKC")
    .trim()
    .replace(/[^\S\n]+/g, " ");
  if (!text || text.length > 1000) return "clarify";
  // Numeric identifiers and street numbers have no meaning in the pet vocabulary.
  if (
    /@|https?:|www\.|s[đd]t|mật khẩu|password|passcode|địa chỉ|điện thoại|liên hệ|cccd|hồ sơ|đơn (?:nhận|xin)|email|token|api key|số nhà|đường|phường|quận|(?:tôi|mình|nhà) ở|application|phone|address|zalo/iu.test(
      text,
    ) ||
    (text.match(/\p{N}/gu)?.length ?? 0) >= 6
  )
    return "private";
  // A complete trailing "no size requirement" clause is neutral only
  // if it doesn't contradict a recorded size elsewhere in the query.
  const request = text.replace(
    /[,;] *không yêu cầu (?:kích cỡ|kích thước)[.!?]?$/iu,
    "",
  );
  if (
    /(?:^|\s)(?:không|trừ|hoặc|hay là|ngoại trừ|not|or|except|without)(?:\s|$)/iu.test(
      request,
    )
  )
    return "clarify";
  const mentionsSize = /(?<!\p{L})kích cỡ(?!\p{L})/iu.test(request);
  if (request !== text || mentionsSize) {
    const hasSize = phrases(request).some((f) => f.field === "size");
    if (request !== text && hasSize) return "clarify";
    if (!hasSize && mentionsSize) return "clarify";
  }
  // Check private input first. For example, "địa chỉ nhận" contains "chỉ nhận".
  return {
    text: request
      // Treat the single count like "một" only before a pet classifier.
      .replace(/(?<!\S)1 (?=(?:chú|con|bé) )/giu, "một ")
      .replace(/(?<!\p{L})chỉ (?:muốn nhận|nhận|tìm)(?!\p{L})/giu, "bắt buộc")
      .replace(/(?<!\p{L})(?:về )?kích cỡ(?!\p{L})/giu, "cỡ")
      .replace(/(?<!\p{L})đã trưởng thành(?!\p{L})/giu, "trưởng thành")
      .replace(/(?<!\p{L})được ghi nhận là(?!\p{L})/giu, "là"),
  };
}
const patterns = vocabulary.map(([field, value, label, pattern]) => ({
  field,
  value,
  label,
  regex: new RegExp(
    "(?<![\\p{L}\\d])(?:" + pattern + ")(?![\\p{L}\\d])",
    "giu",
  ),
}));
export function phrases(text: string): Criterion[] {
  const found: Criterion[] = [];
  for (const { field, value, label, regex } of patterns) {
    for (const match of text.matchAll(regex))
      found.push({ field, value, label, source: match[0], start: match.index });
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
const cue =
  /(?<!\p{L})(?:bắt buộc|cần|phải|muốn|tìm|ưu tiên|sở thích|thích(?! hợp)|nếu có|prefer(?:ably)?|must|need|want|required|mandatory|mong|hy vọng|would like)(?!\p{L})/gu;
const optionalCue = /^(ưu tiên|sở thích|thích|nếu có|prefer|preferably)$/;
const mandatoryCue = /^(bắt buộc|phải|must|required|mandatory)$/;
const suffix =
  /^[^\S\n]*(?:(?:là|thì(?: là)?) +)?(bắt buộc|is required|is mandatory|ưu tiên|nếu có|sở thích)(?!\p{L})/u;
const suffixBoundary = /[,.;!?\n]|(?<!\p{L})(?:và|and|nhưng|but)(?!\p{L})/u;
const boundary = /[,.;!?\n]|(?<!\p{L})(?:nhưng|but)(?!\p{L})/u;
const fillers =
  /(?<!\p{L})(?:tôi|mình|em|bạn|xin|hãy|giúp|cho|với|được|một|con|bé|chú|thú|cưng|nhận|nuôi|có|là|thì|và|nhưng|cỡ|kích thước|màu|lông|tuổi|tính cách|thích hợp|phù hợp|rất|nhé|ạ|i|a|an|the|is|and|but|please|with|pet|size|colour|color)(?!\p{L})/gu;

export type ExtractionHint = { label: string; before: string; after: string };

// Inspect each gap between facts in text order. The first cue can close
// the preceding fact. Other cues must introduce a fact in the same clause.
function bindCues(text: string, facts: Criterion[]): ExtractionHint[] | null {
  const hints = facts.map(({ label }) => ({ label, before: "", after: "" }));
  const order = facts
    .map((_, i) => i)
    .sort((a, b) => facts[a]!.start - facts[b]!.start);
  let end = 0;
  let previous: ExtractionHint | undefined;
  let inherited = "";
  // Include the final gap so an orphaned requirement cannot disappear.
  for (const i of [...order, undefined]) {
    const fact = i === undefined ? undefined : facts[i];
    let gap = text.slice(end, fact?.start).toLowerCase();
    const closing = previous && gap.match(suffix);
    if (previous && closing) {
      const rest = gap.slice(closing[0].length);
      // "vàng bắt buộc cỡ nhỏ" introduces Small. A closing phrase
      // like "với mình nhé" contains no further fact or strength cue.
      const stop = rest.search(suffixBoundary);
      if (!fact || stop >= 0) {
        const tail = stop < 0 ? rest : rest.slice(0, stop);
        if (tail.match(cue) || tail.replace(fillers, "").trim()) return null;
        const after = closing[1]!;
        if (optionalCue.test(after) && mandatoryCue.test(previous.before))
          return null;
        // Send only the resolved local strength, never a conflicting inherited cue.
        previous.before = "";
        previous.after = after;
        gap = rest;
        inherited = "";
      } else if (/^(?:là|thì|is) /u.test(closing[0].trim())) {
        return null;
      }
    }
    const clauses = gap.split(boundary);
    const prefix = clauses.pop()!;
    if (clauses.some((part) => part.match(cue))) return null;
    if (clauses.length) inherited = "";
    const markers = prefix.match(cue) ?? [];
    if (!fact || i === undefined) {
      if (markers.length) return null;
      break;
    }
    const last = markers.at(-1);
    if (last) {
      const mandatory = markers.find((m) => mandatoryCue.test(m));
      if (mandatory && markers.some((m) => optionalCue.test(m))) return null;
      inherited = mandatory ?? last;
    }
    previous = hints[i]!;
    previous.before = inherited;
    end = Math.max(end, fact.start + fact.source.length);
  }
  // In "cần mèo, ưu tiên mèo trẻ", the second noun refers to the
  // required species. Only the attached adjective carries the preference.
  // Standalone repetitions and conflicting cues still need clarification.
  for (const [pos, i] of order.entries()) {
    const noun = facts[i]!;
    const next = order[pos + 1];
    if (
      noun.field !== "species" ||
      next === undefined ||
      !optionalCue.test(hints[i]!.before)
    )
      continue;
    const attribute = facts[next]!;
    const gap = text.slice(noun.start + noun.source.length, attribute.start);
    if (
      attribute.field === "species" ||
      !/^ (?:cỡ )?$/iu.test(gap) ||
      hints[next]!.before !== hints[i]!.before
    )
      continue;
    const first = facts.findIndex(
      (f) =>
        f.field === "species" && f.value === noun.value && f.start < noun.start,
    );
    if (first < 0) continue;
    const original = hints[first]!;
    const strength = original.after || original.before;
    if (mandatoryCue.test(strength) || /^(cần|tìm|muốn)$/.test(strength))
      hints[i]!.before = strength;
  }
  return hints;
}

// The provider sees only server labels and allowlisted cues. Unknown words may
// encode a private detail or an unrecognized constraint, so never drop them silently.
export function extractionHints(
  text: string,
  facts: Criterion[],
): ExtractionHint[] | null {
  const hints = bindCues(text, facts);
  if (!hints) return null;
  const remaining = text.split("");
  for (const f of facts)
    remaining.fill(" ", f.start, f.start + f.source.length);
  const unknown = remaining
    .join("")
    .toLowerCase()
    .replace(cue, " ")
    .replace(fillers, " ")
    .replace(/[\s,.;!?:]+/g, "");
  if (unknown) return null;
  return hints;
}
export function classify(
  input: string | ExtractionHint[],
  facts: Criterion[],
  raw: unknown,
): Criteria | null {
  const obj = checkedObject(raw, keysFor(facts.length));
  const hints =
    typeof input === "string" ? extractionHints(input, facts) : input;
  if (!hints || hints.length !== facts.length) return null;
  const criteria: Criteria = { required: [], preferred: [] };
  for (const [i, f] of facts.entries()) {
    const predicted = obj["c" + i];
    if (predicted === "unclear") return null;
    if (predicted !== "required" && predicted !== "preferred")
      throw Error("unknown constraint");
    const hint = hints[i]!;
    // Local suffixes override inherited preferences. Bare clauses are mandatory.
    let kind: keyof Criteria = "required";
    const strength = hint.after || hint.before;
    if (optionalCue.test(strength)) kind = "preferred";
    else if (/^(mong|hy vọng|would like)$/.test(strength)) kind = predicted;
    if (
      kind === "required" &&
      criteria.required.some(
        (other) =>
          (f.field === "kind" &&
            other.field === "species" &&
            other.value !== "Other") ||
          (f.field === "species" &&
            f.value !== "Other" &&
            other.field === "kind"),
      )
    )
      return null;
    const same = (x: Criterion) => x.field === f.field && x.value === f.value;
    if (criteria[kind].some(same)) continue;
    if (criteria[kind === "required" ? "preferred" : "required"].some(same))
      return null;
    if (
      kind === "required" &&
      ["age", "size", "species", "kind", "colour"].includes(f.field) &&
      criteria.required.some((x) => x.field === f.field)
    )
      return null;
    criteria[kind].push(f);
  }
  return criteria;
}
