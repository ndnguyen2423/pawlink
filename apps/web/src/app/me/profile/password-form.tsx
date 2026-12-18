"use client";
import { useActionState, useRef } from "react";
import { savePassword } from "./actions";

const MESSAGES: Record<string, string> = {
  invalid: "Mật khẩu mới cần từ 8 đến 128 ký tự.",
  mismatch: "Mật khẩu mới và phần nhập lại chưa giống nhau.",
  same: "Mật khẩu mới cần khác mật khẩu hiện tại.",
  wrong_password: "Mật khẩu hiện tại chưa đúng.",
  denied: "Không đổi được mật khẩu. Vui lòng đăng nhập lại.",
  error: "Chưa đổi được mật khẩu. Vui lòng thử lại.",
};

export function PasswordForm() {
  const form = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(
    async (previous: string, data: FormData) => {
      const result = await savePassword(previous, data);
      if (result === "changed") form.current?.reset();
      return result;
    },
    "",
  );
  return (
    <form action={action} ref={form}>
      <label htmlFor="current-password">Mật khẩu hiện tại</label>
      <input
        type="password"
        name="currentPassword"
        id="current-password"
        autoComplete="current-password"
        required
        maxLength={128}
        readOnly={pending}
      />
      <label htmlFor="new-password">Mật khẩu mới</label>
      <input
        type="password"
        name="newPassword"
        id="new-password"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={128}
        readOnly={pending}
      />
      <label htmlFor="confirm-password">Nhập lại mật khẩu mới</label>
      <input
        type="password"
        name="confirmPassword"
        id="confirm-password"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={128}
        readOnly={pending}
      />
      <div aria-live="polite">
        {!pending && state === "changed" ? (
          <p role="status">
            Đã đổi mật khẩu. Các thiết bị khác đã được đăng xuất.
          </p>
        ) : null}
        {!pending && state && state !== "changed" ? (
          <p role="alert">{MESSAGES[state] ?? MESSAGES.error}</p>
        ) : null}
      </div>
      <div className="member-actions">
        <button type="submit" className="btn primary" disabled={pending}>
          {pending ? "Đang lưu…" : "Đổi mật khẩu"}
        </button>
      </div>
    </form>
  );
}
