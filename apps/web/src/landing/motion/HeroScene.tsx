"use client";

import { useEffect } from "react";
import { canRunScene, hasFinePointer } from "./capabilities";

/**
 * Mounts the ambient 3D layer into the hero's reserved box after first paint.
 * Does nothing (the static art stays) when motion is reduced, WebGL is missing,
 * or the scene fails. The Three.js code is a separate chunk loaded on demand.
 */
export function HeroScene() {
  useEffect(() => {
    const container = document.querySelector<HTMLElement>("[data-hero-scene]");
    if (!container) return;
    const host: HTMLElement = container;

    const hasIdle = typeof window.requestIdleCallback === "function";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let teardown: (() => void) | null = null;
    let cancelled = false;
    let starting = false;
    host.dataset.sceneState = "static";

    async function setup() {
      if (teardown || starting || cancelled || !canRunScene()) return;
      starting = true;
      try {
        const { createScene } = await import("./scene/build-scene");
        if (cancelled || teardown || reduced.matches) return;

        const canvas = document.createElement("canvas");
        canvas.setAttribute("aria-hidden", "true");
        host.appendChild(canvas);

        let controller: ReturnType<typeof createScene>;
        try {
          controller = createScene({
            canvas,
            pointerEnabled: hasFinePointer(),
            onStop: () => stopForGood(),
          });
        } catch {
          canvas.remove();
          return;
        }

        const heroSection = host.closest("section");
        const resize = () => {
          const rect = host.getBoundingClientRect();
          controller.resize(rect.width, rect.height);
        };
        const updateScroll = () => {
          const rect = (heroSection ?? host).getBoundingClientRect();
          const progress = -rect.top / Math.max(1, rect.height);
          controller.setScroll(progress);
        };
        const onPointer = (event: PointerEvent) => {
          const rect = host.getBoundingClientRect();
          controller.setPointer(
            ((event.clientX - rect.left) / rect.width - 0.5) * 2,
            ((event.clientY - rect.top) / rect.height - 0.5) * 2,
          );
        };
        const onVisibility = () => {
          if (document.hidden) controller.stop();
          else if (visible) controller.start();
        };
        const onContextLost = (event: Event) => {
          event.preventDefault();
          stopForGood();
        };

        let visible = true;
        const intersection = new IntersectionObserver(([entry]) => {
          visible = entry?.isIntersecting ?? false;
          if (visible && !document.hidden) controller.start();
          else controller.stop();
        });
        const sizeObserver = new ResizeObserver(resize);

        function stopForGood() {
          teardown?.();
          teardown = null;
        }

        sizeObserver.observe(host);
        intersection.observe(host);
        window.addEventListener("scroll", updateScroll, { passive: true });
        document.addEventListener("visibilitychange", onVisibility);
        canvas.addEventListener("webglcontextlost", onContextLost);
        if (hasFinePointer())
          window.addEventListener("pointermove", onPointer, { passive: true });

        resize();
        updateScroll();
        controller.start();
        host.dataset.sceneState = "running";

        teardown = () => {
          sizeObserver.disconnect();
          intersection.disconnect();
          window.removeEventListener("scroll", updateScroll);
          window.removeEventListener("pointermove", onPointer);
          document.removeEventListener("visibilitychange", onVisibility);
          canvas.removeEventListener("webglcontextlost", onContextLost);
          controller.dispose();
          canvas.remove();
          host.dataset.sceneState = "static";
        };
      } catch {
        // Any failure leaves the static art in place, with no visible error.
      } finally {
        starting = false;
      }
    }

    const onPreferenceChange = () => {
      if (reduced.matches) {
        teardown?.();
        teardown = null;
      } else {
        void setup();
      }
    };

    const start = () => void setup();
    const idleId = hasIdle
      ? window.requestIdleCallback(start, { timeout: 1500 })
      : window.setTimeout(start, 400);
    reduced.addEventListener("change", onPreferenceChange);

    return () => {
      cancelled = true;
      reduced.removeEventListener("change", onPreferenceChange);
      if (hasIdle) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      teardown?.();
      teardown = null;
    };
  }, []);

  return null;
}
