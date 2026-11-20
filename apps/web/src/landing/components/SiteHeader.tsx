"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { copy } from "../content/copy";
import { navItems, sectionOrder, sectionToNav } from "../content/nav";
import { ChooserButton } from "./ChooserButton";
import { NoticeButton } from "./NoticeButton";

/** Sticky header: logo, section links, account actions, and a menu below 1024 px. */
export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback((returnFocus: boolean) => {
    setMenuOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // Scroll-spy: the active link follows the last section whose top has passed
  // a line near the top of the viewport. At the bottom of the page the last
  // section that entered view stays highlighted.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = 120 + window.innerHeight * 0.2;
      let current: string | null = null;
      for (const id of sectionOrder) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current ? (sectionToNav[current] ?? null) : null);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Escape closes the open menu and returns focus to the toggle.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, closeMenu]);

  // A dialog opened from a menu action returns focus to the toggle, because the
  // action button is hidden once the menu closes. On wide screens the toggle is
  // hidden, so the action button itself keeps the focus.
  const menuReturnTarget = () => {
    const toggle = toggleRef.current;
    return toggle && toggle.offsetParent !== null ? toggle : null;
  };

  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <a className="logo" href="#top" aria-label={copy.header.logoLabel}>
          <Image
            src="/landing/brand/wordmark.svg"
            alt=""
            width={202}
            height={48}
            priority
          />
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="icon-button menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          aria-label={menuOpen ? copy.header.menuClose : copy.header.menuOpen}
          onClick={() => {
            if (menuOpen) closeMenu(true);
            else setMenuOpen(true);
          }}
        >
          <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>

        <div
          id="site-menu"
          ref={panelRef}
          className="header-panel"
          data-open={menuOpen}
          onClick={(event) => {
            // Choosing a link or an action closes the menu.
            if ((event.target as Element).closest("a, button")) {
              setMenuOpen(false);
            }
          }}
        >
          <nav aria-label={copy.header.navLabel}>
            <ul>
              {navItems.map((item) => (
                <li key={item.targetId}>
                  <a
                    href={`#${item.targetId}`}
                    aria-current={active === item.targetId ? "true" : undefined}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="header-actions">
            <NoticeButton
              action="sign-in"
              className="btn ghost small"
              returnFocusTo={menuReturnTarget}
            >
              {copy.header.signIn}
            </NoticeButton>
            <NoticeButton
              action="register"
              className="btn secondary small"
              returnFocusTo={menuReturnTarget}
            >
              {copy.header.register}
            </NoticeButton>
            <ChooserButton
              className="btn small"
              returnFocusTo={menuReturnTarget}
            >
              {copy.header.start} <span aria-hidden="true">↗</span>
            </ChooserButton>
          </div>
        </div>
      </div>
    </header>
  );
}
