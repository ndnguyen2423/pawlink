import { type JSX } from "react";

/** Pill-shaped text input. The label is always visible and tied to the input. */
export function TextField({
  id,
  name,
  label,
  defaultValue,
  placeholder,
  maxLength,
  type = "search",
}: {
  id: string;
  name: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  maxLength?: number;
  type?: "search" | "text";
}): JSX.Element {
  return (
    <div className="pl-field">
      <label className="pl-label" htmlFor={id}>
        {label}
      </label>
      <input
        className="pl-input"
        id={id}
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete="off"
      />
    </div>
  );
}

export interface Option {
  value: string;
  label: string;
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
