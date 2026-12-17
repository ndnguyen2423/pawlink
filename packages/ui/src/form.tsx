import { type JSX, type ReactNode } from "react";

interface FieldCommon {
  id: string;
  name: string;
  label: string;
  /** Error text for this field; shown under it and announced. */
  error?: string;
  hint?: string;
  required?: boolean;
}

function describedBy(
  id: string,
  error?: string,
  hint?: string,
): string | undefined {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(
    Boolean,
  );
  return ids.length > 0 ? ids.join(" ") : undefined;
}

function FieldFrame({
  id,
  label,
  error,
  hint,
  required,
  children,
}: Pick<FieldCommon, "id" | "label" | "error" | "hint" | "required"> & {
  children: ReactNode;
}): JSX.Element {
  return (
    <div className="pl-field">
      <label className="pl-label" htmlFor={id}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {hint ? (
        <p className="pl-hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p className="pl-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Pill-shaped text input. The label is always visible and tied to the input. */
export function TextField({
  id,
  name,
  label,
  defaultValue,
  placeholder,
  maxLength,
  type = "search",
  autoComplete = "off",
  error,
  hint,
  required,
}: FieldCommon & {
  defaultValue?: string;
  placeholder?: string;
  maxLength?: number;
  type?: "search" | "text" | "email" | "password" | "tel" | "date" | "time";
  autoComplete?: string;
}): JSX.Element {
  return (
    <FieldFrame
      id={id}
      label={label}
      error={error}
      hint={hint}
      required={required}
    >
      <input
        className="pl-input"
        id={id}
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        required={required}
      />
    </FieldFrame>
  );
}

export function TextAreaField({
  id,
  name,
  label,
  defaultValue,
  maxLength,
  rows = 4,
  error,
  hint,
  required,
}: FieldCommon & {
  defaultValue?: string;
  maxLength?: number;
  rows?: number;
}): JSX.Element {
  return (
    <FieldFrame
      id={id}
      label={label}
      error={error}
      hint={hint}
      required={required}
    >
      <textarea
        className="pl-input pl-textarea"
        id={id}
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        required={required}
      />
    </FieldFrame>
  );
}

export interface Option {
  value: string;
  label: string;
}

export function SelectField({
  id,
  name,
  label,
  options,
  value,
  onChange,
  defaultValue,
  error,
  hint,
  required,
}: FieldCommon & {
  options: readonly Option[];
  value?: string;
  onChange?: React.ChangeEventHandler<HTMLSelectElement>;
  defaultValue?: string;
}): JSX.Element {
  return (
    <FieldFrame
      id={id}
      label={label}
      error={error}
      hint={hint}
      required={required}
    >
      <select
        className="pl-input"
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        defaultValue={value === undefined ? (defaultValue ?? "") : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        required={required}
      >
        <option value="" disabled>
          Chọn…
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldFrame>
  );
}

/** A single checkbox with a label, for acknowledgements. */
export function CheckboxField({
  id,
  name,
  label,
  defaultChecked,
  error,
  required,
}: Omit<FieldCommon, "hint"> & { defaultChecked?: boolean }): JSX.Element {
  return (
    <div className="pl-field">
      <label className="pl-check-single" htmlFor={id}>
        <input
          id={id}
          name={name}
          type="checkbox"
          value="yes"
          defaultChecked={defaultChecked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          required={required}
        />
        <span>{label}</span>
      </label>
      {error ? (
        <p className="pl-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** A form-level message, for example a sign-in failure. */
export function FormMessage({
  children,
  tone = "error",
}: {
  children: ReactNode;
  tone?: "error" | "info";
}): JSX.Element {
  return (
    <p
      className={
        tone === "error" ? "pl-message pl-message--error" : "pl-message"
      }
      role={tone === "error" ? "alert" : "status"}
    >
      {children}
    </p>
  );
}

/** Filter chips backed by native checkboxes sharing one name (several values widen the filter). */
export function CheckboxGroup({
  name,
  legend,
  options,
  selected,
}: {
  name: string;
  legend: string;
  options: readonly Option[];
  selected: readonly string[];
}): JSX.Element {
  return (
    <fieldset className="pl-fieldset">
      <legend className="pl-legend">{legend}</legend>
      <div className="pl-chips">
        {options.map((option) => (
          <label className="pl-chip" key={option.value}>
            <input
              type="checkbox"
              name={name}
              value={option.value}
              defaultChecked={selected.includes(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
