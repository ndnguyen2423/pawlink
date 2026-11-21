import type { PetSex, PetSize, Species } from "./types";

// Visitor-facing labels for the data enums. The page is in Vietnamese.

export const speciesLabel: Record<Species, string> = {
  dog: "Chó",
  cat: "Mèo",
};

export const sizeLabel: Record<PetSize, string> = {
  small: "Nhỏ",
  medium: "Vừa",
  large: "Lớn",
};

export const sexLabel: Record<PetSex, string> = {
  female: "Cái",
  male: "Đực",
};
