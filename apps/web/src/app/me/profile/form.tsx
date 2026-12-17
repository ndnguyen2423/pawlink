"use client";
import { useActionState, useState } from "react";
import type { Profile } from "../../../modules/identity/application/profile";
import { saveProfile } from "./actions";
export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(saveProfile, "");
  const [name, setName] = useState(profile.displayName);
  const [edited, setEdited] = useState(false);
  return (
    <form
      action={action}
      onSubmit={() => {
        setName(name.trim());
        setEdited(false);
      }}
    >
      <label htmlFor="login-email">Email đăng nhập</label>
      <input type="email" id="login-email" value={profile.email} readOnly />
      <label htmlFor="display-name">Tên hiển thị</label>
      <input
        name="displayName"
        id="display-name"
        required
        maxLength={100}
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setEdited(true);
        }}
        readOnly={pending}
      />
      <div aria-live="polite">
        {!pending &&
          !edited &&
          state &&
          (state === "saved" ? (
            <p role="status">Đã lưu tên hiển thị.</p>
          ) : (
            <p role="alert">
              {state === "invalid"
                ? "Chỉ nhập tên hiển thị hợp lệ từ 1 đến 100 ký tự."
                : state === "denied"
                  ? "Không có quyền sửa hồ sơ. Vui lòng đăng nhập lại."
                  : "Chưa lưu được thay đổi. Vui lòng thử lại."}
            </p>
          ))}
      </div>
      <div className="member-actions">
        <button type="submit" className="btn primary" disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu thay đổi"}
        </button>
        <a className="pl-link" href="/matching">
          Tìm thú bằng AI →
        </a>
      </div>
    </form>
  );
}
