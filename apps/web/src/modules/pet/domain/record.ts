import {
  SPECIES,
  AGE_GROUPS,
  SIZES,
  type AgeGroup,
  type Species,
  type Size,
} from "./values";

export interface PetFacts {
  name: string;
  species: Species;
  breed: string | null;
  sex: "Male" | "Female" | null;
  ageGroup: AgeGroup | null;
  size: Size | null;
  description: string | null;
  traits: string[];
}

export type RecordFields = Record<keyof PetFacts, string>;
export const MAX_PHOTO_BYTES = 800 * 1024;

function member<T extends string>(
  list: readonly T[],
  value: string,
): value is T {
  return list.some((item) => item === value);
}

export function validateRecord(
  input: RecordFields,
): { facts: PetFacts } | { fields: Record<string, string> } {
  const fields: Record<string, string> = {};
  const name = input.name.trim(),
    breed = input.breed.trim(),
    description = input.description.trim();
  if (!name || name.length > 80) fields.name = "Nhập tên từ 1 đến 80 ký tự.";
  if (breed.length > 80) fields.breed = "Giống tối đa 80 ký tự.";
  if (description.length > 2000)
    fields.description = "Mô tả tối đa 2.000 ký tự.";
  for (const [key, value] of Object.entries(input)) {
    if (value.includes("\u0000"))
      fields[key] = "Nội dung có ký tự không hợp lệ.";
  }
  const species = member(SPECIES, input.species) ? input.species : null;
  const ageGroup = member(AGE_GROUPS, input.ageGroup) ? input.ageGroup : null;
  const size = member(SIZES, input.size) ? input.size : null;
  const sex = member(["Male", "Female"] as const, input.sex) ? input.sex : null;
  if (!species) fields.species = "Chọn loài.";
  if (!ageGroup && input.ageGroup) fields.ageGroup = "Chọn nhóm tuổi hợp lệ.";
  if (!size && input.size) fields.size = "Chọn kích thước hợp lệ.";
  if (!sex && input.sex) fields.sex = "Chọn giới tính hợp lệ.";
  if (input.traits.length > 2000)
    fields.traits = "Đặc điểm tối đa 2.000 ký tự.";
  if (!species || Object.keys(fields).length) return { fields };
  const traits = input.traits
    .split("\n")
    .map((value) => value.trim())
    .filter(Boolean);
  return {
    facts: {
      name,
      breed: breed || null,
      description: description || null,
      species,
      ageGroup,
      size,
      sex,
      traits,
    },
  };
}
