import type { FieldErrors } from "../../../shared/result";
import type { IntakeKind } from "./status";

export const SPECIES = ["Dog", "Cat", "Other"] as const;
export type IntakeSpecies = (typeof SPECIES)[number];

/** Untrusted form content, exactly as received. */
export type IntakeFormInput = Record<string, unknown>;

interface Common {
  shelterId: string;
  animalName: string;
  species: IntakeSpecies;
}

export type IntakeSubmission =
  | (Common & {
      kind: "Owner Surrender";
      description: string;
      carerName: string;
      surrenderReason: string;
    })
  | (Common & {
      kind: "Found Animal";
      description: string | null;
      foundDate: string;
      foundTime: string;
      foundLocation: string;
      identifyingFeatures: string;
      observedCondition: string;
    });

export type IntakeValidation =
  { ok: true; value: IntakeSubmission } | { ok: false; fields: FieldErrors };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

function required(
  fields: FieldErrors,
  key: string,
  value: string,
  max: number,
  label: string,
): void {
  if (value === "") fields[key] = `Vui lòng nhập ${label}.`;
  else if (value.length > max) fields[key] = `Tối đa ${max} ký tự.`;
}

function validDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

/**
 * The minimum intake forms (D7-A, UC12). The type decides which fields count;
 * fields of the other type are ignored and never stored. The found time is
 * checked here only for shape; the repository rejects a time in the future in
 * the shelter's time zone.
 */
export function validateIntakeForm(input: IntakeFormInput): IntakeValidation {
  const fields: FieldErrors = {};
  const kind = str(input.kind);
  const shelterId = str(input.shelterId);
  const animalName = str(input.animalName);
  const species = str(input.species);

  if (kind !== "Owner Surrender" && kind !== "Found Animal")
    fields.kind = "Vui lòng chọn loại yêu cầu.";
  if (!UUID.test(shelterId)) fields.shelterId = "Vui lòng chọn trạm.";
  if (!(SPECIES as readonly string[]).includes(species))
    fields.species = "Vui lòng chọn loài.";

  if (kind === "Owner Surrender") {
    required(fields, "animalName", animalName, 80, "tên thú cưng");
    const description = str(input.description);
    required(fields, "description", description, 1000, "mô tả thú cưng");
    const carerName = str(input.carerName);
    required(fields, "carerName", carerName, 100, "người đang chăm sóc");
    const surrenderReason = str(input.surrenderReason);
    required(
      fields,
      "surrenderReason",
      surrenderReason,
      1000,
      "lý do bàn giao",
    );
    if (Object.keys(fields).length > 0) return { ok: false, fields };
    return {
      ok: true,
      value: {
        kind,
        shelterId,
        animalName,
        species: species as IntakeSpecies,
        description,
        carerName,
        surrenderReason,
      },
    };
  }

  if (kind === "Found Animal") {
    if (animalName.length > 80) fields.animalName = "Tối đa 80 ký tự.";
    const description = str(input.description);
    if (description.length > 1000) fields.description = "Tối đa 1000 ký tự.";
    const foundDate = str(input.foundDate);
    const foundTime = str(input.foundTime);
    if (!validDate(foundDate))
      fields.foundDate = "Vui lòng chọn ngày tìm thấy.";
    if (!TIME.test(foundTime)) fields.foundTime = "Vui lòng chọn giờ tìm thấy.";
    const foundLocation = str(input.foundLocation);
    required(fields, "foundLocation", foundLocation, 200, "nơi tìm thấy");
    const identifyingFeatures = str(input.identifyingFeatures);
    required(
      fields,
      "identifyingFeatures",
      identifyingFeatures,
      1000,
      "đặc điểm nhận dạng",
    );
    const observedCondition = str(input.observedCondition);
    required(
      fields,
      "observedCondition",
      observedCondition,
      1000,
      "tình trạng quan sát được",
    );
    if (Object.keys(fields).length > 0) return { ok: false, fields };
    return {
      ok: true,
      value: {
        kind,
        shelterId,
        animalName: animalName === "" ? "Thú cưng nhặt được" : animalName,
        species: species as IntakeSpecies,
        description: description === "" ? null : description,
        foundDate,
        foundTime,
        foundLocation,
        identifyingFeatures,
        observedCondition,
      },
    };
  }

  return { ok: false, fields };
}

export type { IntakeKind };

/** A question or an answer in UC21 A1 and UC10. */
export function validateText(
  raw: unknown,
  max: number,
  label: string,
): { ok: true; value: string } | { ok: false; message: string } {
  const value = str(raw);
  if (value === "") return { ok: false, message: `Vui lòng nhập ${label}.` };
  if (value.length > max) return { ok: false, message: `Tối đa ${max} ký tự.` };
  return { ok: true, value };
}
