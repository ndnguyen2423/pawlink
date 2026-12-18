"use client";

import { usePathname } from "next/navigation";
import type { AnchorHTMLAttributes } from "react";

/**
 * A navigation link that marks itself when the reader is in its section.
 * `sections` lists the path prefixes of that section; it defaults to `href`.
 */
export function NavLink({
  href,
  sections = [href],
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  sections?: readonly string[];
}) {
  const path = usePathname();
  const within = sections.some((section) =>
    section === "/"
      ? path === "/"
      : path === section || path.startsWith(`${section}/`),
  );
  // "page" for the link's own page, "true" for a page inside its section.
  const current = within ? (path === href ? "page" : "true") : undefined;
  return <a href={href} aria-current={current} {...props} />;
}
