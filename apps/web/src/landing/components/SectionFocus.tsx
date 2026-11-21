"use client";

import { useEffect } from "react";
import { navigateToSection } from "../lib/navigation";

/**
 * Handles every in-page link: smooth scroll, header offset (CSS scroll margin),
 * and keyboard focus on the target section. Also focuses the section on a deep
 * link such as /#faq.
 */
export function SectionFocus() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const anchor = (event.target as Element | null)?.closest?.(
        "a[href^='#']",
      );
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const id = anchor.getAttribute("href")?.slice(1);
      if (!id) return;
      if (navigateToSection(id)) event.preventDefault();
    };

    const focusFromHash = () => {
      const id = window.location.hash.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (target) {
        if (!target.hasAttribute("tabindex"))
          target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    };

    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", focusFromHash);
    focusFromHash();
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", focusFromHash);
    };
  }, []);

  return null;
}
