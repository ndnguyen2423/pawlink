/** Outcome codes the actions put in the address, and the message each one shows. */
export const notices: Record<string, { ok: boolean; text: string }> = {
  created: { ok: true, text: "Đã tạo." },
  saved: { ok: true, text: "Đã lưu." },
  added: { ok: true, text: "Đã thêm nhân viên vào trạm." },
  revoked: { ok: true, text: "Đã thu hồi quyền của nhân viên tại trạm." },
  disabled: {
    ok: true,
    text: "Đã vô hiệu hóa tài khoản và đăng xuất mọi phiên.",
  },
  enabled: { ok: true, text: "Đã kích hoạt lại tài khoản." },
  invalid: { ok: false, text: "Thông tin chưa hợp lệ. Hãy kiểm tra lại." },
  weak: {
    ok: false,
    text: "Email chưa đúng định dạng hoặc mật khẩu cần 8–128 ký tự.",
  },
  email_taken: { ok: false, text: "Email này đã có tài khoản." },
  no_shelter: { ok: false, text: "Không tìm thấy trạm đã chọn." },
  not_staff: {
    ok: false,
    text: "Chỉ tài khoản nhân viên mới được gán vào trạm.",
  },
  exists: { ok: false, text: "Nhân viên đã thuộc trạm này." },
  not_found: {
    ok: false,
    text: "Không tìm thấy bản ghi hoặc không được phép thay đổi.",
  },
  self: { ok: false, text: "Bạn không thể vô hiệu hóa chính mình." },
  denied: { ok: false, text: "Bạn không có quyền thực hiện thao tác này." },
};
