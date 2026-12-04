import type { FieldErrors } from "../../../shared/result";

export const HOUSING_TYPES = ["House", "Apartment", "Other"] as const;
export type HousingType = (typeof HOUSING_TYPES)[number];

export interface ApplicationFormInput {
  contactName: string;
  contactPhone: string;
  contactAddress: string;
  housingType: string;
  housingNotes: string;
  experience: string;
  carePlan: string;
  acknowledged: boolean;
}

export interface ApplicationForm {
  contactName: string;
  contactPhone: string;
  contactAddress: string;
  housingType: HousingType;
  housingNotes: string | null;
  experience: string;
  carePlan: string;
}

export type FormValidation =
  { ok: true; value: ApplicationForm } | { ok: false; fields: FieldErrors };

const PHONE = /^\+?[0-9 ]+$/;

/**
 * Minimum adoption form (D7-A, OP01 proposal): contact, housing, experience
 * and care ability, and an acknowledgement of the shelter policy.
 */
export function validateApplicationForm(
  input: ApplicationFormInput,
): FormValidation {
  const fields: FieldErrors = {};
  const name = input.contactName.trim();
  const phone = input.contactPhone.trim();
  const address = input.contactAddress.trim();
  const notes = input.housingNotes.trim();
  const experience = input.experience.trim();
  const carePlan = input.carePlan.trim();

  if (name === "") fields.contactName = "Vui lòng nhập họ tên.";
  else if (name.length > 100) fields.contactName = "Họ tên tối đa 100 ký tự.";

  const digits = phone.replace(/[^0-9]/g, "");
  if (phone === "") fields.contactPhone = "Vui lòng nhập số điện thoại.";
  else if (!PHONE.test(phone) || digits.length < 8 || digits.length > 15) {
    fields.contactPhone = "Số điện thoại cần 8–15 chữ số.";
  }

  if (address === "") fields.contactAddress = "Vui lòng nhập địa chỉ.";
  else if (address.length < 5 || address.length > 200) {
    fields.contactAddress = "Địa chỉ cần 5–200 ký tự.";
  }

  if (!(HOUSING_TYPES as readonly string[]).includes(input.housingType)) {
    fields.housingType = "Vui lòng chọn loại nhà ở.";
  }
  if (notes.length > 500) fields.housingNotes = "Ghi chú tối đa 500 ký tự.";

  if (experience === "")
    fields.experience = "Vui lòng mô tả kinh nghiệm nuôi thú cưng.";
  else if (experience.length > 1000) fields.experience = "Tối đa 1000 ký tự.";

  if (carePlan === "") fields.carePlan = "Vui lòng mô tả khả năng chăm sóc.";
  else if (carePlan.length > 1000) fields.carePlan = "Tối đa 1000 ký tự.";

  if (!input.acknowledged)
    fields.acknowledged = "Bạn cần đọc và xác nhận chính sách của trạm.";

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return {
    ok: true,
    value: {
      contactName: name,
      contactPhone: phone,
      contactAddress: address,
      housingType: input.housingType as HousingType,
      housingNotes: notes === "" ? null : notes,
      experience,
      carePlan,
    },
  };
}

export const ANSWER_MAX = 1000;

/** The answer to a staff question (UC10). */
export function validateAnswer(
  answer: string,
): { ok: true; value: string } | { ok: false; message: string } {
  const value = answer.trim();
  if (value === "") return { ok: false, message: "Vui lòng nhập câu trả lời." };
  if (value.length > ANSWER_MAX)
    return { ok: false, message: `Tối đa ${ANSWER_MAX} ký tự.` };
  return { ok: true, value };
}
