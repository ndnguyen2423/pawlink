import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
}

test.describe("US7: accessibility", () => {
  for (const width of [360, 1440]) {
    test(`axe finds no serious or critical issue at ${width} px`, async ({
      page,
    }) => {
      await open(page, width);
      await page.waitForTimeout(1500); // let reveals settle before checking contrast
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(500);
      await page.evaluate(() => window.scrollTo(0, 0));
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      const blocking = results.violations.filter((v) =>
        ["serious", "critical"].includes(v.impact ?? ""),
      );
      expect(
        blocking.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }

  test("the skip link is first in tab order and works", async ({ page }) => {
    await open(page, 1440);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Chuyển đến nội dung chính" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("every focusable element shows a visible focus indicator, in visual order", async ({
    page,
  }) => {
    await open(page, 1440);
    const problems: string[] = [];
    let lastTop = -1;
    for (let i = 0; i < 40; i += 1) {
      await page.keyboard.press("Tab");
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return {
          label: `${el.tagName} ${el.textContent?.trim().slice(0, 20) ?? ""}`,
          outline:
            style.outlineStyle !== "none" &&
            parseFloat(style.outlineWidth) >= 2,
          shadow:
            style.boxShadow !== "none" ||
            // The search field draws its focus ring on the wrapping label.
            Boolean(el.closest(".search:focus-within")),
          top: rect.top + window.scrollY,
        };
      });
      if (!info) break;
      if (!info.outline && !info.shadow) problems.push(info.label);
      // Tab order follows the page from top to bottom: it never jumps back up
      // by more than a row of content.
      if (info.top + 200 < lastTop)
        problems.push(`out of order: ${info.label}`);
      lastTop = Math.max(lastTop, info.top);
    }
    expect(problems).toEqual([]);
  });

  test("keyboard-only flow: filters, search, profile, notice, chooser, FAQ", async ({
    page,
  }) => {
    await open(page, 1440);
    await page.getByRole("button", { name: "Mèo" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#pets article")).toHaveCount(4);
    await page.getByRole("searchbox").focus();
    await page.keyboard.type("patches");
    await expect(page.locator("#pets article")).toHaveCount(1);
    await page.getByRole("button", { name: /^Gặp / }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Tab");
    const insideDialog = await page.evaluate(() =>
      Boolean(document.activeElement?.closest("dialog")),
    );
    expect(insideDialog).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    await page
      .getByRole("button", { name: "Bắt đầu hành trình" })
      .first()
      .focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    const summary = page.locator("#faq summary").first();
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#faq details").first()).toHaveAttribute(
      "open",
      "",
    );
  });

  test("heading structure and landmarks", async ({ page }) => {
    await open(page, 1440);
    const levels = await page
      .locator("h1, h2, h3, h4")
      .evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
    }
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
    expect(await page.getByRole("navigation").count()).toBeGreaterThanOrEqual(
      1,
    );
  });

  test("touch targets are at least 44 by 44 px", async ({ page }) => {
    await open(page, 390);
    await page.locator(".menu-toggle").click();
    const small = await page.evaluate(() => {
      const found: string[] = [];
      document
        .querySelectorAll<HTMLElement>(
          "button, summary, a.btn, .site-header a, .site-footer a, .chip, .pet-meet, .search",
        )
        .forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          if (el.closest("dialog:not([open])")) return;
          if (rect.width < 44 - 0.5 || rect.height < 44 - 0.5) {
            found.push(
              `${el.tagName}.${el.className} "${el.textContent?.trim().slice(0, 20)}" ${Math.round(rect.width)}x${Math.round(rect.height)}`,
            );
          }
        });
      return found;
    });
    expect(small).toEqual([]);
  });

  test("every meaningful image has alt text and decorative layers are hidden", async ({
    page,
  }) => {
    await open(page, 1440);
    const missing = await page.evaluate(() =>
      Array.from(document.querySelectorAll("img"))
        .filter((img) => img.getAttribute("alt") === null)
        .map((img) => img.src),
    );
    expect(missing).toEqual([]);
    await expect(page.locator("[data-hero-scene]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
