export interface PublicDetails {
  name: string;
  phone: string;
  email: string;
  address: string;
  introduction: string;
  hours: string;
}

export const validShelterId = (id: string) =>
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id);

export function validateDetails(
  input: PublicDetails,
): { value: PublicDetails } | { fields: Record<string, string> } {
  const value: PublicDetails = {
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    address: input.address.trim(),
    introduction: input.introduction.trim(),
    hours: input.hours.trim(),
  };
  const fields: Record<string, string> = {};
  if (!value.name || value.name.length > 120)
    fields.name = "Nhập tên trạm từ 1 đến 120 ký tự.";
  if (!value.address || value.address.length > 250)
    fields.address = "Nhập địa chỉ từ 1 đến 250 ký tự.";
  if (!value.phone && !value.email)
    fields.phone = "Nhập ít nhất một số điện thoại hoặc email liên hệ.";
  if (
    value.phone &&
    (!/^\+?[\d ().-]{8,24}$/.test(value.phone) ||
      !/^\d{8,15}$/.test(value.phone.replace(/\D/g, "")))
  )
    fields.phone = "Số điện thoại cần có từ 8 đến 15 chữ số.";
  if (
    value.email &&
    (value.email.length > 254 ||
      !/^[^\s@?#&%]+@[^\s@?#&%]+\.[^\s@?#&%]+$/.test(value.email))
  )
    fields.email = "Nhập email liên hệ hợp lệ.";
  if (value.introduction.length > 2000)
    fields.introduction = "Giới thiệu tối đa 2.000 ký tự.";
  if (value.hours.length > 200) fields.hours = "Giờ mở cửa tối đa 200 ký tự.";
  for (const [key, text] of Object.entries(value)) {
    if (text.includes("\u0000"))
      fields[key] = "Nội dung có ký tự không hợp lệ.";
  }
  return Object.keys(fields).length ? { fields } : { value };
}
