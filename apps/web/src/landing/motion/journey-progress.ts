import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";

type Trigger = ScrollTriggerType;

/**
 * Tracks the visitor's place in each journey. Every step gets `--seg`, how far
 * the visitor has scrolled from this step to the next (0 to 1), which fills the
 * connector under its circle, and the steps are marked as current or passed.
 * Values follow the scroll position directly: no pinning, no scroll takeover,
 * and no easing. Returns the created triggers so the caller can clean them up.
 */
export function setupJourneyProgress(
  ScrollTrigger: typeof ScrollTriggerType,
): Trigger[] {
  const created: Trigger[] = [];

  document
    .querySelectorAll<HTMLElement>("[data-journey]")
    .forEach((container) => {
      const steps = Array.from(
        container.querySelectorAll<HTMLElement>("li[data-step]"),
      );
      if (steps.length === 0) return;

      const update = () => {
        const line = window.innerHeight * 0.55;
        const tops = steps.map((step) => step.getBoundingClientRect().top);
        let current = -1;
        tops.forEach((top, index) => {
          if (top <= line) current = index;
        });
        steps.forEach((step, index) => {
          const next = tops[index + 1];
          const segment =
            next === undefined
              ? 1
              : Math.min(
                  1,
                  Math.max(0, (line - tops[index]!) / (next - tops[index]!)),
                );
          step.style.setProperty("--seg", segment.toFixed(3));
          step.dataset.current = String(index === current);
          step.dataset.passed = String(index < current);
        });
      };

      created.push(
        ScrollTrigger.create({
          trigger: container,
          start: "top bottom",
          end: "bottom top",
          onUpdate: update,
          onRefresh: update,
        }),
      );
      update();
    });

  return created;
}
