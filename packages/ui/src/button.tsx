import { type ButtonHTMLAttributes, type JSX, type ReactNode } from "react";

type Variant = "default" | "primary";

interface CommonProps {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}

type LinkProps = CommonProps & { href: string } & Omit<
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    "className" | "children" | "href"
  >;
type NativeProps = CommonProps & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "children"
  >;

function classes(variant: Variant, className?: string): string {
  const list = ["pl-button"];
  if (variant === "primary") list.push("pl-button--primary");
  if (className) list.push(className);
  return list.join(" ");
}

/** Neo-brutalist button. Renders a link when `href` is given. */
export function Button(props: LinkProps | NativeProps): JSX.Element {
  if (props.href !== undefined) {
    const { children, variant = "default", className, ...rest } = props;
    return (
      <a className={classes(variant, className)} {...rest}>
        {children}
      </a>
    );
  }
  const { children, variant = "default", className, type, ...rest } = props;
  return (
    <button
      className={classes(variant, className)}
      type={type ?? "button"}
      {...rest}
    >
      {children}
    </button>
  );
}
