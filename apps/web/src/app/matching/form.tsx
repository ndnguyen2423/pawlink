"use client";
import { useActionState, useState } from "react";
import { findMatches } from "./actions";
import type { MatchResult } from "../../modules/matching/application/match";
const examples = [
  "Tôi cần mèo nhỏ, ưu tiên tinh nghịch.",
  "Tôi cần chó trẻ, ưu tiên thân thiện.",
];
const errors = {
  changed:
    "Danh sách thú vừa thay đổi. Hãy bấm Tìm bằng AI để thử lại hoặc chọn Tìm thủ công.",
  private:
    "Hãy bỏ thông tin liên hệ, mật khẩu và nội dung đơn riêng tư trước khi gửi.",
  denied: "Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.",
  clarify:
    "Mình chưa hiểu hết mô tả này. Bạn thử dùng các từ khóa quen thuộc như loài (chó, mèo, chim, thỏ), độ tuổi, kích cỡ hoặc tính cách, và nói rõ điều nào là bắt buộc nhé. Mỗi lần một lựa chọn sẽ dễ hơn.",
  fallback:
    "AI chưa phản hồi hoặc kết quả chưa đủ tin cậy. Bạn có thể thử lại hoặc tự tìm trong danh sách.",
};
function Results({ result }: { result: MatchResult }) {
  if (result.kind !== "ok")
    return (
      <p role="alert">
        {errors[result.kind]}{" "}
        {result.kind === "denied" && (
          <a className="pl-link" href="/sign-in?next=/matching">
            Đăng nhập
          </a>
        )}
      </p>
    );
  const { criteria, items } = result;
  return (
    <div className="match-results">
      <h2>AI hiểu nhu cầu của bạn</h2>
      <p>
        <strong>Bắt buộc</strong> ·{" "}
        {criteria.required.map((c) => c.label).join(", ") || "Không có"}
      </p>
      <p>
        <strong>Ưu tiên</strong> ·{" "}
        {criteria.preferred.map((c) => c.label).join(", ") || "Không có"}
      </p>
      {!items.length ? (
        <p>
          Rất tiếc, hiện PawLink chưa có bé nào được xác nhận đáp ứng đủ yêu cầu
          của bạn. Cảm ơn bạn đã quan tâm, bạn có thể điều chỉnh tiêu chí, tìm
          thủ công hoặc quay lại sau khi các trạm cứu hộ cập nhật thêm.
        </p>
      ) : (
        <ol>
          {items.map((p) => (
            <li key={p.id}>
              <h3>
                <a href={"/pets/" + p.id}>{p.name}</a>
              </h3>
              <p>
                <strong>Đã xác nhận</strong> · {p.reasons.join(" · ")}
              </p>
              {!!p.unknown.length && <p>Chưa rõ · {p.unknown.join(", ")}</p>}
              <a className="pl-link" href={"/pets/" + p.id}>
                Xem hồ sơ {p.name} →
              </a>
            </li>
          ))}
        </ol>
      )}
      <p className="member-note">
        AI chỉ gợi ý theo dữ liệu đã ghi nhận. Trạm cứu hộ quyết định việc nhận
        nuôi.
      </p>
    </div>
  );
}
export function MatchingForm() {
  const [result, action, pending] = useActionState(findMatches, null);
  const [text, setText] = useState("");
  const [edited, setEdited] = useState(false);
  function edit(value: string) {
    setText(value);
    setEdited(true);
  }
  return (
    <>
      <form action={action} onSubmit={() => setEdited(false)}>
        <label htmlFor="request">Nhu cầu của bạn</label>
        <textarea
          id="request"
          name="request"
          rows={3}
          maxLength={1000}
          readOnly={pending}
          placeholder={examples[0]}
          value={text}
          onChange={(e) => edit(e.target.value)}
          aria-describedby="match-note"
        />
        <p className="member-note" id="match-note">
          Không nhập thông tin liên hệ, mật khẩu hay nội dung đơn nhận nuôi.
        </p>
        <div className="member-examples">
          {examples.map((example) => (
            <button
              type="button"
              disabled={pending}
              key={example}
              onClick={() => edit(example)}
            >
              {example}
            </button>
          ))}
        </div>
        <div className="member-actions member-actions-center">
          <button className="btn primary" disabled={pending} type="submit">
            {pending ? "Đang đối chiếu…" : "Tìm bằng AI"}
          </button>
          <a href="/discover" className="pl-link">
            Tìm thủ công
          </a>
        </div>
      </form>
      <div aria-live="polite" aria-busy={pending}>
        {pending ? (
          <p>Đang kiểm tra hồ sơ, tối đa 20 giây…</p>
        ) : result && !edited ? (
          <Results result={result} />
        ) : null}
      </div>
    </>
  );
}
