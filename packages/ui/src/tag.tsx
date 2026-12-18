import { type JSX, type ReactNode } from "react";

/** Small label. `unknown` marks a value the record does not have. */
export function Tag({
  children,
  unknown = false,
}: {
  children: ReactNode;
  unknown?: boolean;
}): JSX.Element {
  return (
    <span className={unknown ? "pl-tag pl-tag--unknown" : "pl-tag"}>
      {children}
    </span>
  );
}
