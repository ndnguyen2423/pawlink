import {
  AGE_GROUPS,
  SIZES,
  SPECIES,
  type AgeGroup,
  type Size,
  type Species,
} from "../domain/values";
import type { PublicPetQuery } from "./ports";

export const MAX_KEYWORD_LENGTH = 100;
export const MAX_PAGE = 10_000;

export type RawParams = Record<string, string | string[] | undefined>;

export interface ParamError {
  field: "q" | "species" | "age" | "size" | "page";
  message: string;
}

export type ParseResult =
  { ok: true; query: PublicPetQuery } | { ok: false; errors: ParamError[] };

function values(raw: string | string[] | undefined): string[] {
  if (raw === undefined) return [];
  return (Array.isArray(raw) ? raw : [raw]).filter((v) => v !== "");
}

function parseEnum<T extends string>(
  field: ParamError["field"],
  raw: string | string[] | undefined,
  allowed: readonly T[],
  errors: ParamError[],
): T[] {
  const out: T[] = [];
  for (const value of values(raw)) {
    if ((allowed as readonly string[]).includes(value)) {
      if (!out.includes(value as T)) out.push(value as T);
    } else {
      errors.push({ field, message: `Unsupported value for ${field}.` });
    }
  }
  return out;
}

/**
 * Parses untrusted catalogue parameters. Unknown parameters (for example a
 * status or availability parameter) are ignored: no input can change which
 * pets are eligible.
 */
export function parseSearchParams(params: RawParams): ParseResult {
  const errors: ParamError[] = [];

  const rawQ = values(params.q)[0];
  const keyword = rawQ === undefined ? "" : rawQ.trim();
  if (keyword.length > MAX_KEYWORD_LENGTH) {
    errors.push({
      field: "q",
      message: `Keyword must be at most ${MAX_KEYWORD_LENGTH} characters.`,
    });
  }

  const species: Species[] = parseEnum(
    "species",
    params.species,
    SPECIES,
    errors,
  );
  const ageGroups: AgeGroup[] = parseEnum(
    "age",
    params.age,
    AGE_GROUPS,
    errors,
  );
  const sizes: Size[] = parseEnum("size", params.size, SIZES, errors);

  let page = 1;
  const rawPage = values(params.page)[0];
  if (rawPage !== undefined) {
    if (
      /^[0-9]+$/.test(rawPage) &&
      Number(rawPage) >= 1 &&
      Number(rawPage) <= MAX_PAGE
    ) {
      page = Number(rawPage);
    } else {
      errors.push({
        field: "page",
        message: "Page must be a positive whole number.",
      });
    }
  }

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    query: {
      keyword: keyword === "" ? null : keyword,
      species,
      ageGroups,
      sizes,
      page,
    },
  };
}
