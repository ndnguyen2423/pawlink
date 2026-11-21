"use client";

import { useEffect } from "react";
import { setupJourneyProgress } from "./journey-progress";

const REVEAL_OFFSET = 28; // px
const REVEAL_DURATION = 0.7; // seconds, per element (limit is 1 s)
const REVEAL_STAGGER = 0.08;

/**
 * Scroll-linked motion. GSAP and ScrollTrigger load after first paint, so they
 * stay out of the first-load script. Reveals run only when the visitor has not
 * asked for reduced motion, and are undone when the preference changes. The
 * journey progress runs either way, because it shows position rather than
 * motion. Hidden start states are applied here, never in static CSS, so content
 * stays visible if this code does not run.
 */
export function MotionLayer() {
  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    async function start() {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const triggers = setupJourneyProgress(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        gsap.set(items, { opacity: 0, y: REVEAL_OFFSET });

        // Each element's state comes from its latest position, so the last
        // event always wins even if a visitor jumps away and back quickly.
        // An element counts as "entered" once its top is above the line at 90%
        // of the viewport height, including when it has scrolled out the top.
        const observer = new IntersectionObserver(
          (entries) => {
            const show: HTMLElement[] = [];
            const hide: HTMLElement[] = [];
            for (const entry of entries) {
              const el = entry.target as HTMLElement;
              const line = entry.rootBounds?.bottom ?? window.innerHeight * 0.9;
              if (entry.boundingClientRect.top <= line) show.push(el);
              else hide.push(el);
            }
            if (hide.length > 0) {
              gsap.to(hide, {
                opacity: 0,
                y: REVEAL_OFFSET,
                duration: 0.4,
                ease: "power1.in",
                overwrite: true,
              });
            }
            if (show.length > 0) {
              gsap.to(show, {
                opacity: 1,
                y: 0,
                duration: REVEAL_DURATION,
                stagger: REVEAL_STAGGER,
                ease: "power2.out",
                overwrite: true,
              });
            }
          },
          { rootMargin: "0px 0px -10% 0px", threshold: 0 },
        );
        items.forEach((el) => observer.observe(el));

        return () => {
          // Reverting restores every element to its visible, natural state.
          observer.disconnect();
          gsap.set(items, { clearProps: "opacity,transform" });
        };
      });

      document.documentElement.dataset.motion = "ready";
      cleanup = () => {
        delete document.documentElement.dataset.motion;
        mm.revert();
        triggers.forEach((t) => t.kill());
      };
    }

    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(() => void start(), { timeout: 1200 })
        : window.setTimeout(() => void start(), 200);

    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idle);
      } else {
        window.clearTimeout(idle);
      }
      cleanup?.();
    };
  }, []);

  return null;
}
