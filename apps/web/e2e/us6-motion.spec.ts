import { expect, test, type Page } from "@playwright/test";

const scrollToBottom = async (page: Page) => {
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await page.waitForTimeout(300);
};

test.describe("US6: motion, with fallbacks", () => {
  test("motion on: reading progress, reveals, scrollbar styling, journey progress @smoke", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    // The motion layer loads after first paint; wait until it is ready.
    await page.waitForSelector('html[data-motion="ready"]');

    const bar = page.locator("[data-reading-progress]");
    await expect(bar).toHaveCount(1);
    const start = Number(await bar.getAttribute("data-progress"));
    await scrollToBottom(page);
    // Scrolling is smooth, so wait for it to settle at the bottom.
    await expect
      .poll(async () => Number(await bar.getAttribute("data-progress")), {
        timeout: 10_000,
      })
      .toBeGreaterThan(0.95);
    expect(Number(await bar.getAttribute("data-progress"))).toBeGreaterThan(
      start,
    );

    // A section below the fold reveals when it scrolls into view.
    await page.evaluate(() => window.scrollTo(0, 0));
    const card = page.locator(".capability-card").nth(4);
    await expect(card).toHaveCSS("opacity", "0");
    await card.scrollIntoViewIfNeeded();
    // Allow extra time: animation frames are throttled when many browser
    // contexts run in parallel.
    await expect(card).toHaveCSS("opacity", "1", { timeout: 10_000 });

    // The branded scrollbar rules exist in the page styles.
    const hasScrollbarRules = await page.evaluate(() => {
      const text = Array.from(document.styleSheets)
        .flatMap((sheet) => {
          try {
            return Array.from(sheet.cssRules).map((r) => r.cssText);
          } catch {
            return [];
          }
        })
        .join("\n");
      return /scrollbar-thumb|scrollbar-color/.test(text);
    });
    expect(hasScrollbarRules).toBe(true);

    // The journey marks a current step as it is scrolled through.
    await page
      .locator("#adoption .journey-steps li")
      .nth(2)
      .scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await expect(page.locator("#adoption li[data-current='true']")).toHaveCount(
      1,
    );
  });

  test("motion on: the hero scene starts when WebGL is available", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const webgl = await page.evaluate(() => {
      try {
        const c = document.createElement("canvas");
        return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
      } catch {
        return false;
      }
    });
    test.skip(!webgl, "WebGL is not available in this browser");
    await expect(page.locator("[data-hero-scene] canvas")).toHaveCount(1, {
      timeout: 8000,
    });
    await expect(page.locator("[data-hero-scene]")).toHaveAttribute(
      "data-scene-state",
      "running",
    );
    await expect(page.locator("[data-hero-scene] canvas")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  test("the ribbon scrolls with motion on and pauses on hover", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const inner = page.locator(".ribbon-inner");
    await expect(inner).not.toHaveCSS("animation-name", "none");
    await page.locator(".ribbon").hover();
    await expect(inner).toHaveCSS("animation-play-state", "paused");
  });

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("no marquee, scene, or hidden content", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/");
      await page.waitForTimeout(1200);
      await expect(page.locator("[data-hero-scene] canvas")).toHaveCount(0);
      await expect(page.locator(".ribbon-inner")).toHaveCSS(
        "animation-name",
        "none",
      );
      await expect(page.locator(".hero-frame img")).toBeVisible();
      for (const el of await page.locator("[data-reveal]").all()) {
        await expect(el).toHaveCSS("opacity", "1");
      }
      // Reading progress still reports position.
      await scrollToBottom(page);
      expect(
        Number(
          await page
            .locator("[data-reading-progress]")
            .getAttribute("data-progress"),
        ),
      ).toBeGreaterThan(0.95);
    });
  });

  test.describe("reduced motion: informational progress stays live", () => {
    test.use({ reducedMotion: "reduce" });

    test("the reading bar and journey position follow scroll directly, with no transitions, while decorative motion stays off", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/");
      await page.waitForSelector('html[data-motion="ready"]');

      const bar = page.locator("[data-reading-progress]");
      // How far the visitor has scrolled through the first connector (0 to 1).
      const journeyProgress = async () =>
        Number(
          await page
            .locator("#adoption .journey-steps li")
            .first()
            .evaluate((el) => el.style.getPropertyValue("--seg")),
        );
      const barProgress = async () =>
        Number(await bar.getAttribute("data-progress"));

      // At the top, both start at zero.
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(barProgress).toBeLessThan(0.05);
      await expect.poll(journeyProgress).toBe(0);
      await expect(
        page.locator("#adoption li[data-current='true']"),
      ).toHaveCount(0);

      // Scrolling into the journey moves the rail and marks a current step.
      await page
        .locator("#adoption .journey-steps li")
        .nth(2)
        .scrollIntoViewIfNeeded();
      await expect.poll(journeyProgress).toBeGreaterThan(0.1);
      await expect(
        page.locator("#adoption li[data-current='true']"),
      ).toHaveCount(1);
      const stepAtMiddle = Number(
        await page
          .locator("#adoption li[data-current='true']")
          .getAttribute("data-step"),
      );
      expect(stepAtMiddle).toBeGreaterThanOrEqual(2);
      const middleBar = await barProgress();
      expect(middleBar).toBeGreaterThan(0.05);

      // Scrolling on moves them on, and back to the top resets them.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect.poll(barProgress).toBeGreaterThan(0.95);
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(journeyProgress).toBe(0);
      await expect.poll(barProgress).toBeLessThan(0.05);

      // No easing, smoothing, or animated transitions on the indicators.
      const motion = await page.evaluate(() => {
        const targets: [string, string | null][] = [
          [".reading-progress span", null],
          ["#adoption .journey-steps li", "::before"],
          ["#adoption .journey-steps li", "::after"],
          [".step-number", null],
        ];
        return targets.map(([selector, pseudo]) => {
          const el = document.querySelector<HTMLElement>(selector)!;
          return {
            selector: `${selector}${pseudo ?? ""}`,
            duration: getComputedStyle(el, pseudo).transitionDuration,
            running: el.getAnimations({ subtree: true }).length,
          };
        });
      });
      for (const item of motion) {
        expect(item.duration, item.selector).toBe("0s");
        expect(item.running, item.selector).toBe(0);
      }

      // Decorative motion stays disabled.
      await expect(page.locator("[data-hero-scene] canvas")).toHaveCount(0);
      await expect(page.locator(".ribbon-inner")).toHaveCSS(
        "animation-name",
        "none",
      );
      for (const el of await page.locator("[data-reveal]").all()) {
        await expect(el).toHaveCSS("opacity", "1");
        await expect(el).toHaveCSS("transform", "none");
      }
    });
  });

  test("without WebGL the hero shows static art with no error and no layout shift", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...rest: unknown[]
      ) {
        if (/webgl/i.test(type)) return null;
        return (original as (...a: unknown[]) => unknown).call(
          this,
          type,
          ...rest,
        );
      } as typeof original;
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const before = await page.locator(".hero-art").boundingBox();
    await page.waitForTimeout(1500);
    const after = await page.locator(".hero-art").boundingBox();
    expect(after).toEqual(before);
    await expect(page.locator("[data-hero-scene] canvas")).toHaveCount(0);
    await expect(page.locator(".hero-frame img")).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/webgl|error/i);
    expect(errors).toEqual([]);
  });

  test.describe("scripting disabled", () => {
    test.use({ javaScriptEnabled: false });

    test("all sections are visible in reading order", async ({ page }) => {
      await page.goto("/");
      const ids = await page
        .locator("main > section[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      expect(ids).toEqual([
        "top",
        "pets",
        "adoption",
        "intake",
        "capabilities",
        "matching",
        "stories",
        "faq",
        "start",
      ]);
      for (const el of await page.locator("[data-reveal]").all()) {
        await expect(el).toHaveCSS("opacity", "1");
      }
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });
  });

  test("in-page navigation moves focus to the target section", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Điều hướng chính" })
      .getByRole("link", { name: "Hỏi đáp" })
      .click();
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.id))
      .toBe("faq");
    await page.waitForTimeout(900);
    const header = await page.locator(".site-header").boundingBox();
    const heading = await page.locator("#faq-title").boundingBox();
    expect(heading!.y).toBeGreaterThanOrEqual(header!.height - 1);
  });
});
