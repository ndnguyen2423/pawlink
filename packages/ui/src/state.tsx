import { type JSX, type ReactNode } from "react";
import { Tile } from "./tile";

/** Empty, error and unavailable states share one tile layout. */
export function StateTile({
  title,
  children,
  actions,
  tone = "cream",
  role,
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  tone?: "cream" | "pink" | "butter";
  role?: "status" | "alert";
}): JSX.Element {
  return (
    <Tile color={tone} className="pl-state">
      <div role={role}>
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
      {actions ? <div className="pl-row pl-row--center">{actions}</div> : null}
    </Tile>
  );
}
