import { expect, test } from "@playwright/test";
import { findForbiddenContent } from "../src/landing/lib/guards";

test.describe("US2: browse illustrative pets", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
  });

  test("shows the illustrative label and eight cards @smoke", async ({
    page,
  }) => {
    const section = page.locator("#pets");
    await expect(section.getByText("Hồ sơ minh họa")).toBeVisible();
    await expect(section.getByRole("article")).toHaveCount(8);
  });

  test("filtering to Cats shows only cats and announces the count", async ({
    page,
  }) => {
    const section = page.locator("#pets");
    await section.getByRole("button", { name: "Mèo" }).click();
    await expect(section.getByRole("button", { name: "Mèo" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(section.getByRole("article")).toHaveCount(4);
    await expect(section.getByRole("status")).toHaveText(/Hiển thị 4 thú cưng/);
    await expect(section.locator("[data-species='dog']")).toHaveCount(0);
  });

  test("a search with no match shows the empty state, and clearing restores pets", async ({
    page,
  }) => {
    const section = page.locator("#pets");
    const search = section.getByRole("searchbox");
    await search.fill("zzzz-no-such-pet");
    await expect(section.getByRole("article")).toHaveCount(0);
    await expect(section.getByText(/Chưa có bé nào phù hợp/)).toBeVisible();
    await search.fill("");
    await section.getByRole("button", { name: "Tất cả" }).click();
    await expect(section.getByRole("article")).toHaveCount(8);
  });

  test("search matches Vietnamese names without diacritics", async ({
    page,
  }) => {
    const section = page.locator("#pets");
    await section.getByRole("searchbox").fill("phu quoc");
    await expect(section.getByRole("article")).toHaveCount(1);
  });

  test("a profile dialog shows the fields and the label, and Escape returns focus", async ({
    page,
  }) => {
    const section = page.locator("#pets");
    const opener = section.getByRole("button", { name: /^Gặp / }).first();
    await opener.focus();
    await opener.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Hồ sơ minh họa")).toBeVisible();
    for (const label of [
      "Loài",
      "Giống",
      "Tuổi",
      "Kích cỡ",
      "Giới tính",
      "Đặc điểm",
      "Trạm cứu hộ",
      "Khu vực",
    ]) {
      await expect(dialog.getByText(label, { exact: true })).toBeVisible();
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("Apply to adopt shows a notice with the approved next steps and no inputs", async ({
    page,
  }) => {
    const section = page.locator("#pets");
    const opener = section.getByRole("button", { name: /^Gặp / }).first();
    await opener.click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Nộp hồ sơ nhận nuôi" })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("chưa khả dụng trong bản demo");
    await expect(dialog).toContainText("Trạm cứu hộ xem xét hồ sơ của bạn.");
    await expect(dialog).toContainText(
      "Bạn gặp bé trong một buổi gặp bắt buộc.",
    );
    await expect(dialog.locator("input, textarea, select")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("offers no save, favorite, or share control, and no pet status", async ({
    page,
  }) => {
    const section = page.locator("#pets");
    await expect(
      section.getByRole("button", {
        name: /lưu|yêu thích|chia sẻ|save|favorite|share/i,
      }),
    ).toHaveCount(0);
    expect(findForbiddenContent(await section.innerText())).toEqual([]);
  });

  test("only one dialog is open at a time", async ({ page }) => {
    const section = page.locator("#pets");
    await section.getByRole("button", { name: /^Gặp / }).first().click();
    await expect(page.locator("dialog[open]")).toHaveCount(1);
    await page.getByRole("button", { name: "Nộp hồ sơ nhận nuôi" }).click();
    await expect(page.getByRole("dialog")).toContainText(
      "chưa khả dụng trong bản demo",
    );
    await expect(page.locator("dialog[open]")).toHaveCount(1);
  });

  test("the page behind an open dialog does not scroll", async ({ page }) => {
    await page.locator("#pets").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: /^Gặp / }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const before = await page.evaluate(() => window.scrollY);
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
    await page.mouse.move(10, 450);
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  });
});
