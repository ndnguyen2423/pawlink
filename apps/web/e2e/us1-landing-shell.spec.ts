import { expect, test } from "@playwright/test";
import { findForbiddenContent } from "../src/landing/lib/guards";

test.describe("US1: understand PawLink and choose a path", () => {
  test("first screen at 1440 px shows brand, headline, and both actions @smoke", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Trang chủ PawLink" }).first(),
    ).toBeInViewport();
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toBeInViewport();
    await expect(page.locator("#top .lead")).toBeInViewport();
    await expect(
      page.getByRole("link", { name: "Tìm thú cưng" }),
    ).toBeInViewport();
    await expect(
      page.getByRole("link", { name: "Gửi gắm hoặc báo tìm thấy thú cưng" }),
    ).toBeInViewport();
  });

  test("hero actions lead to the matching anchors", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.getByRole("link", { name: "Tìm thú cưng" }).click();
    await expect(page).toHaveURL(/#pets$/);
    await page.goto("/");
    await page
      .getByRole("link", { name: "Gửi gắm hoặc báo tìm thấy thú cưng" })
      .click();
    await expect(page).toHaveURL(/#intake$/);
  });

  test("journey chooser offers exactly two options", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page
      .getByRole("button", { name: "Bắt đầu hành trình" })
      .first()
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const options = dialog.getByRole("link");
    await expect(options).toHaveCount(2);
    await expect(options.nth(0)).toHaveText(/Tôi muốn nhận nuôi/);
    await expect(options.nth(1)).toHaveText(
      /Tôi cần trạm cứu hộ tiếp nhận một thú cưng/,
    );
    await options.nth(0).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#adoption$/);
  });

  test("Sign in and Register open a prototype notice with no inputs", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    for (const name of ["Đăng nhập", "Đăng ký"]) {
      await page.getByRole("button", { name }).first().click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toContainText("chưa khả dụng trong bản demo");
      await expect(dialog.locator("input, textarea, select")).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test("no old brand name appears in text, title, alt text, or links", async ({
    page,
  }) => {
    await page.goto("/");
    const haystack = await page.evaluate(() => {
      const parts: string[] = [document.title, document.body.innerText];
      document.querySelectorAll("img").forEach((i) => parts.push(i.alt));
      document.querySelectorAll("a").forEach((a) => parts.push(a.href));
      document
        .querySelectorAll("meta")
        .forEach((m) => parts.push(m.getAttribute("content") ?? ""));
      return parts.join("\n");
    });
    expect(haystack).not.toMatch(/milo|\bmiu\b|miloandmiu/i);
  });

  test("footer has no social links and shows the prototype disclaimer", async ({
    page,
  }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    await expect(footer).toContainText(
      "Bản mẫu PA2 của PawLink — mọi thú cưng, trạm cứu hộ, câu chuyện và lời trích đều là minh họa",
    );
    await expect(footer).toContainText(".example");
    await expect(footer).not.toContainText(
      /instagram|facebook|pinterest|mạng xã hội/i,
    );
    await expect(
      footer.locator('a[href*="instagram"], a[href*="facebook"]'),
    ).toHaveCount(0);
  });

  test("lists only the approved capabilities", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#capabilities");
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(7);
    expect(findForbiddenContent(await section.innerText())).toEqual([]);
  });

  test("the footer year follows the visitor's current year", async ({
    page,
  }) => {
    await page.clock.install({ time: new Date("2031-06-01T10:00:00Z") });
    await page.goto("/");
    await expect(page.getByRole("contentinfo")).toContainText("© 2031 PawLink");
  });

  test("the journey chooser opened from the final call to action returns focus to that button", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const button = page
      .locator("#start")
      .getByRole("button", { name: "Bắt đầu hành trình" });
    await button.scrollIntoViewIfNeeded();
    await button.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  });
});
