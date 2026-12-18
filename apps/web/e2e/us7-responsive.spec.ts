import { expect, test, type Page } from "@playwright/test";

const widths = [360, 390, 768, 1024, 1440];

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
}

test.describe("US7: responsive layout", () => {
  for (const width of widths) {
    test(`no horizontal overflow or clipped text at ${width} px @smoke`, async ({
      page,
    }) => {
      await open(page, width);
      const result = await page.evaluate(() => {
        const doc = document.documentElement;
        const wide: string[] = [];
        document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
          if (el.closest(".ribbon, .hero-scene, dialog")) return;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          if (rect.right > window.innerWidth + 1 || rect.left < -1) {
            wide.push(`${el.tagName}.${el.className}`);
          }
        });
        const clipped: string[] = [];
        document
          .querySelectorAll<HTMLElement>("h1, h2, h3, .btn, .chip, summary")
          .forEach((el) => {
            if (el.scrollWidth > el.clientWidth + 1) {
              clipped.push(`${el.tagName}: ${el.textContent?.slice(0, 30)}`);
            }
          });
        return {
          scroll: doc.scrollWidth - doc.clientWidth,
          bodyScroll: document.body.scrollWidth - document.body.clientWidth,
          wide,
          clipped,
        };
      });
      expect(result.scroll).toBeLessThanOrEqual(0);
      expect(result.bodyScroll).toBeLessThanOrEqual(0);
      expect(result.wide).toEqual([]);
      expect(result.clipped).toEqual([]);
    });
  }

  for (const [width, columns, stacked, menu] of [
    [767, 2, true, true],
    [768, 2, true, true],
    [1023, 2, true, true],
    [1024, 4, false, false],
  ] as const) {
    test(`layout and menu match FR-037 and FR-008 at ${width} px`, async ({
      page,
    }) => {
      await open(page, width);
      const info = await page.evaluate(() => {
        const cards = Array.from(
          document.querySelectorAll<HTMLElement>("#pets .pet-card"),
        );
        const firstTop = cards[0]!.getBoundingClientRect().top;
        const perRow = cards.filter(
          (c) => Math.abs(c.getBoundingClientRect().top - firstTop) < 2,
        ).length;
        const copy = document
          .querySelector(".hero-copy")!
          .getBoundingClientRect();
        const art = document
          .querySelector(".hero-art")!
          .getBoundingClientRect();
        const toggle = document.querySelector<HTMLElement>(".menu-toggle")!;
        const navLink = document.querySelector<HTMLElement>(
          ".header-panel nav a",
        )!;
        return {
          perRow,
          stacked: art.top >= copy.bottom - 1,
          toggleVisible: getComputedStyle(toggle).display !== "none",
          navVisible: navLink.getBoundingClientRect().width > 0,
        };
      });
      expect(info.perRow).toBe(columns);
      expect(info.stacked).toBe(stacked);
      expect(info.toggleVisible).toBe(menu);
      expect(info.navVisible).toBe(!menu);
    });
  }

  test.describe("mobile menu focus (US7/AC2, FR-008, FR-033)", () => {
    test("the menu opens and lists every action", async ({ page }) => {
      await open(page, 390);
      const toggle = page.locator(".menu-toggle");
      await toggle.focus();
      await toggle.press("Enter");
      const panel = page.locator("#site-menu");
      await expect(panel).toBeVisible();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      for (const name of ["Đăng nhập", "Đăng ký", "Bắt đầu hành trình"]) {
        await expect(
          panel.getByRole(name === "Bắt đầu hành trình" ? "button" : "link", {
            name,
          }),
        ).toBeVisible();
      }
    });

    test("choosing a link closes the menu, navigates, and focuses the section, not the toggle @smoke", async ({
      page,
    }) => {
      await open(page, 390);
      const toggle = page.locator(".menu-toggle");
      const panel = page.locator("#site-menu");
      await toggle.click();
      await panel.getByRole("link", { name: "Hỏi đáp" }).click();
      await expect(panel).toBeHidden();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(page).toHaveURL(/#faq$/);
      await expect
        .poll(() => page.evaluate(() => document.activeElement?.id))
        .toBe("faq");
      await expect(toggle).not.toBeFocused();
    });

    test("Escape closes the menu without navigating and returns focus to the toggle @smoke", async ({
      page,
    }) => {
      await open(page, 390);
      const toggle = page.locator(".menu-toggle");
      const panel = page.locator("#site-menu");
      await toggle.click();
      await expect(panel).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(panel).toBeHidden();
      await expect(toggle).toBeFocused();
      await expect(page).not.toHaveURL(/#/);
    });

    test("activating the toggle while the menu is open closes it and returns focus to the toggle @smoke", async ({
      page,
    }) => {
      await open(page, 390);
      const toggle = page.locator(".menu-toggle");
      const panel = page.locator("#site-menu");
      await toggle.click();
      await expect(panel).toBeVisible();
      await toggle.click();
      await expect(panel).toBeHidden();
      await expect(toggle).toBeFocused();
      await expect(page).not.toHaveURL(/#/);
    });

    test("a dialog opened from a menu action returns focus to the toggle when it closes", async ({
      page,
    }) => {
      await open(page, 390);
      const toggle = page.locator(".menu-toggle");
      await toggle.click();
      await page
        .locator("#site-menu")
        .getByRole("button", { name: "Bắt đầu hành trình" })
        .click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(toggle).toBeFocused();
    });
  });

  test("a wide screen keeps content centered within the maximum width", async ({
    page,
  }) => {
    await open(page, 1920);
    const box = await page.locator("#pets").boundingBox();
    expect(box!.width).toBeLessThanOrEqual(1297);
    expect(box!.x).toBeGreaterThan(100);
  });

  for (const width of [390, 1440]) {
    test(`a deep link to /#faq opens at the FAQ with its heading below the header at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/#faq");
      await expect
        .poll(() => page.evaluate(() => document.activeElement?.id))
        .toBe("faq");
      await page.waitForTimeout(900);
      const header = await page.locator(".site-header").boundingBox();
      const heading = await page.locator("#faq-title").boundingBox();
      expect(heading!.y).toBeGreaterThanOrEqual(header!.height - 1);
      // The heading is on screen. (The FAQ is near the bottom of the page, so
      // it cannot always reach the very top of the viewport.)
      expect(heading!.y).toBeLessThan(900);
    });
  }
});
