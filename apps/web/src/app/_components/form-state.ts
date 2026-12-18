/** What a form action returns to its form: field errors, a message, and values to keep. */
export interface FormState {
  message?: string;
  fields?: Record<string, string>;
  /** Entered values to show again after a failure (never passwords). */
  values?: Record<string, string>;
  /** Extra machine-readable details, for example the id of an existing application. */
  data?: Record<string, string>;
}

export const initialFormState: FormState = {};

/** Reads one string value from untrusted form data. */
export function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}
