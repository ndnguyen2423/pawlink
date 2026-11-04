import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";

type Trigger = ScrollTriggerType;

/**
 * Scrubs each journey's progress rail with scroll and marks the current step.
 * No pinning and no scroll takeover: only attributes and a CSS variable change.
 * Returns the created triggers so the caller can clean them up.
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

      const update = (progress: number) => {
        container.style.setProperty("--journey-progress", String(progress));
        const line = window.innerHeight * 0.55;
        let current = -1;
        steps.forEach((step, index) => {
          if (step.getBoundingClientRect().top <= line) current = index;
        });
        steps.forEach((step, index) => {
          step.dataset.current = String(index === current);
          step.dataset.passed = String(index < current);
        });
      };

      created.push(
        ScrollTrigger.create({
          trigger: container,
          start: "top 60%",
          end: "bottom 60%",
          onUpdate: (self) => update(self.progress),
          onRefresh: (self) => update(self.progress),
        }),
      );
      update(0);
    });

  return created;
}
