import { expect, it, vi } from "vitest";
import { match, type Model } from "./match";

const user = {
  userId: "fixture",
  role: "User" as const,
  displayName: "Fixture",
  shelterIds: [],
};

function fixture() {
  const read = vi.fn(async () => []);
  const extract = vi.fn<Model["extract"]>(async (hints) =>
    Object.fromEntries(hints.map((_, i) => ["c" + i, "preferred"])),
  );
  const explain = vi.fn<Model["explain"]>();
  const submit = (text: string) =>
    match(user, text, read, { extract, explain });
  return { read, extract, submit };
}

it.each([
  ["Mình chỉ muốn nhận mèo cỡ nhỏ.", ["Cat", "Small"], []],
  ["Mình cần mèo trẻ, kích cỡ nhỏ.", ["Cat", "Young", "Small"], []],
  ["Chỉ tìm mèo trưởng thành cỡ vừa.", ["Cat", "Adult", "Medium"], []],
  ["Chỉ nhận mèo nhỏ bắt buộc màu vàng.", ["Cat", "Small", "yellow"], []],
  ["Chỉ nhận chó trẻ, cỡ vừa.", ["Dog", "Young", "Medium"], []],
  [
    "Tôi cần chó lớn về kích cỡ và đã trưởng thành.",
    ["Dog", "Adult", "Large"],
    [],
  ],
  ["Cần chó trẻ kích cỡ lớn.", ["Dog", "Young", "Large"], []],
  ["Chỉ tìm chó trưởng thành kích cỡ vừa.", ["Dog", "Adult", "Medium"], []],
  ["Mình cần chó trưởng thành, không yêu cầu kích cỡ.", ["Dog", "Adult"], []],
  ["Chỉ nhận chó có tính cách tinh nghịch.", ["Dog", "Tinh nghịch"], []],
  ["Chỉ nhận chó được ghi nhận là thân thiện.", ["Dog", "Thân thiện"], []],
  ["Chỉ tìm mèo cỡ lớn.", ["Cat", "Large"], []],
  ["Cần mèo cỡ nhỏ, ưu tiên mèo trẻ.", ["Cat", "Small"], ["Young"]],
  ["Tôi chỉ nhận chó cao tuổi cỡ nhỏ.", ["Dog", "Senior", "Small"], []],
  ["Cần chó, ưu tiên chó hiền.", ["Dog"], ["Hiền lành"]],
  ["Cần mèo, ưu tiên mèo cỡ nhỏ.", ["Cat"], ["Small"]],
  ["Cần mèo, không yêu cầu kích thước!", ["Cat"], []],
] as const)(
  "PAW-111 preserves explicit constraints despite model demotion in %s",
  async (text, required, preferred) => {
    const { submit, extract } = fixture();
    const result = await submit(text);
    expect(result.kind).toBe("ok");
    if (result.kind !== "ok") return;
    expect(result.criteria.required.map((x) => x.value)).toEqual(required);
    expect(result.criteria.preferred.map((x) => x.value)).toEqual(preferred);
    expect(extract).toHaveBeenCalledOnce();
    expect(JSON.stringify(extract.mock.calls[0]![0])).not.toMatch(
      /không yêu cầu|ghi nhận|kích cỡ|Mình/iu,
    );
  },
);

it.each([
  "Cần chó nhỏ, không yêu cầu kích cỡ.",
  "Cần chó, không yêu cầu kích cỡ nhỏ.",
  "Cần chó, không yêu cầu kích cỡ, không nhận chó lớn.",
  "Không nhận chó, không yêu cầu kích cỡ.",
  "Cần mèo, không yêu cầu màu vàng.",
  "Chỉ nhận mèo hoặc chó.",
  "Chỉ nhận mèo, kích cỡ.",
  "Cần mèo, ưu tiên mèo.",
  "Cần mèo nhỏ, ưu tiên cỡ nhỏ.",
  "Cần chó, ưu tiên chó, trẻ.",
  "Cần mèo, ưu tiên mèo chưa tiêm.",
  "Chỉ tìm mèo không rụng lông.",
])(
  "PAW-111 does not rank contradictory or unsupported input %s",
  async (text) => {
    const { submit, read } = fixture();
    expect(await submit(text)).toEqual({ kind: "clarify" });
    expect(read).not.toHaveBeenCalled();
  },
);

it.each([
  "Chỉ tìm mèo, demo@example.test, không yêu cầu kích cỡ.",
  "Cần mèo, địa chỉ nhận mèo.",
])(
  "PAW-111 screens contact details before inference (case %#)",
  async (text) => {
    const { submit, extract, read } = fixture();
    expect(await submit(text)).toEqual({ kind: "private" });
    expect(extract).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
  },
);
