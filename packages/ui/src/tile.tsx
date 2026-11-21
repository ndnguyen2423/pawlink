import { type JSX, type ReactNode } from "react";

export type TileColor =
  "white" | "pink" | "mint" | "lavender" | "butter" | "cream";

export interface TileProps {
  children: ReactNode;
  color?: TileColor;
  as?: "div" | "section" | "article" | "aside";
  className?: string;
  id?: string;
  "aria-labelledby"?: string;
}

/** A soft clay panel: pastel fill, large radius, diffuse shadow. */
export function Tile({
  children,
  color = "white",
  as: Element = "div",
  className,
  ...rest
}: TileProps): JSX.Element {
  const classes = ["pl-tile"];
  if (color !== "white") classes.push(`pl-tile--${color}`);
  if (className) classes.push(className);
  return (
    <Element className={classes.join(" ")} {...rest}>
      {children}
    </Element>
  );
}
