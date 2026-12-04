/** Field name to message, for validation failures a form can show. */
export type FieldErrors = Record<string, string>;

/**
 * Outcomes shared by use cases. `not_found` is deliberately one result for a
 * missing record, a record owned by someone else, and a record of another
 * shelter, so callers cannot tell them apart (design D3/D11).
 */
export type Failure =
  | { kind: "validation"; fields: FieldErrors }
  | { kind: "not_found" }
  | { kind: "conflict"; reason: string; data?: Record<string, string> }
  | { kind: "unauthenticated" };

export const notFound = (): Failure => ({ kind: "not_found" });
export const unauthenticated = (): Failure => ({ kind: "unauthenticated" });
export const conflict = (
  reason: string,
  data?: Record<string, string>,
): Failure => ({
  kind: "conflict",
  reason,
  ...(data ? { data } : {}),
});
export const validation = (fields: FieldErrors): Failure => ({
  kind: "validation",
  fields,
});
