import type { FieldErrors } from "../../../shared/result";
import { APPLICATION_STATUSES, type ApplicationStatus } from "./status";

export const POOL_PAGE_SIZE = 20;
export const MAX_POOL_PAGE = 10_000;

export const POOL_SORTS = ["submitted", "updated"] as const;
export type PoolSort = (typeof POOL_SORTS)[number];

export interface PoolQuery {
  statuses: ApplicationStatus[];
  /** Inclusive lower bound on the submission day, or null. */
  from: string | null;
  /** Inclusive upper bound on the submission day, or null. */
  to: string | null;
  sort: PoolSort;
  descending: boolean;
  page: number;
}

export type RawPoolParams = Record<string, string | string[] | undefined>;
export type PoolQueryResult =
  { ok: true; query: PoolQuery } | { ok: false; fields: FieldErrors };

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function all(raw: string | string[] | undefined): string[] {
  return raw === undefined
    ? []
    : (Array.isArray(raw) ? raw : [raw]).filter((v) => v !== "");
}

function day(raw: string | string[] | undefined): string | null | "invalid" {
  const value = all(raw)[0];
  if (value === undefined) return null;
  if (!DAY.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`)))
    return "invalid";
  return value;
}

/**
 * Staff pool filters and sort (OP07 proposal). Deterministic rules only:
 * status, submission period, and an order by submission or update time.
 * Nothing here scores or ranks applicants.
 */
export function parsePoolQuery(raw: RawPoolParams): PoolQueryResult {
  const fields: FieldErrors = {};

  const statuses: ApplicationStatus[] = [];
  for (const value of all(raw.status)) {
    if ((APPLICATION_STATUSES as readonly string[]).includes(value)) {
      if (!statuses.includes(value as ApplicationStatus))
        statuses.push(value as ApplicationStatus);
    } else {
      fields.status = "Trạng thái không hợp lệ.";
    }
  }

  const from = day(raw.from);
  const to = day(raw.to);
  if (from === "invalid") fields.from = "Ngày bắt đầu không hợp lệ.";
  if (to === "invalid") fields.to = "Ngày kết thúc không hợp lệ.";
  if (from && to && from !== "invalid" && to !== "invalid" && from > to) {
    fields.to = "Ngày kết thúc phải sau ngày bắt đầu.";
  }

  const sortRaw = all(raw.sort)[0];
  let sort: PoolSort = "submitted";
  if (sortRaw !== undefined) {
    if ((POOL_SORTS as readonly string[]).includes(sortRaw))
      sort = sortRaw as PoolSort;
    else fields.sort = "Cách sắp xếp không hợp lệ.";
  }
  const orderRaw = all(raw.order)[0];
  if (orderRaw !== undefined && orderRaw !== "asc" && orderRaw !== "desc") {
    fields.order = "Thứ tự không hợp lệ.";
  }

  let page = 1;
  const pageRaw = all(raw.page)[0];
  if (pageRaw !== undefined) {
    if (
      /^[0-9]+$/.test(pageRaw) &&
      Number(pageRaw) >= 1 &&
      Number(pageRaw) <= MAX_POOL_PAGE
    ) {
      page = Number(pageRaw);
    } else {
      fields.page = "Trang không hợp lệ.";
    }
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return {
    ok: true,
    query: {
      statuses,
      from: from === "invalid" ? null : from,
      to: to === "invalid" ? null : to,
      sort,
      // The oldest submission first is the default; "desc" reverses it.
      descending: orderRaw === "desc",
      page,
    },
  };
}
