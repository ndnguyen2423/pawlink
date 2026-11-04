import type { MatchingExample } from "./types";

/**
 * A static, illustrative example of AI Matching (FR-024 to FR-026). Nothing here
 * is computed or sent anywhere. The suggestion uses only facts recorded for the
 * pet in pets.ts, and the unknown attribute stays unknown.
 * Visitor-facing text is Vietnamese.
 */
export const matchingExample: MatchingExample = {
  request:
    "Mình sống ở chung cư và muốn nuôi một chú chó điềm tĩnh, không cần vận động quá nhiều mỗi ngày.",
  interpretedCriteria: [
    { label: "Chó", kind: "required" },
    { label: "Tính tình điềm tĩnh", kind: "preference" },
    { label: "Ít vận động mỗi ngày", kind: "preference" },
    { label: "Sống ở chung cư", kind: "preference" },
  ],
  suggestion: {
    petId: "cinnamon",
    explanation:
      "Cinnamon được ghi nhận là hiền lành và điềm tĩnh trong nhà, phù hợp với mong muốn có một chú chó điềm tĩnh. Trạm cứu hộ chưa ghi nhận Cinnamon cần vận động bao nhiêu, nên PawLink chưa thể nói bé có hợp với thói quen của bạn hay không.",
    knownFacts: ["Chó", "Hiền lành", "Điềm tĩnh trong nhà", "Kích cỡ: Lớn"],
    unknownFacts: ["Nhu cầu vận động hằng ngày"],
  },
  limits: [
    "AI chỉ gợi ý và giải thích. AI không duyệt hay từ chối hồ sơ nhận nuôi.",
    "Chỉ những bé đang sẵn sàng được nhận nuôi mới được gợi ý.",
    "Gợi ý dựa trên thông tin đã ghi nhận. Điều gì chưa ghi nhận sẽ được ghi là chưa biết, không bao giờ đoán.",
    "Trạm cứu hộ đưa ra mọi quyết định nhận nuôi.",
    "Một gợi ý không phải là lời hứa rằng việc nhận nuôi sẽ thành công.",
  ],
};
