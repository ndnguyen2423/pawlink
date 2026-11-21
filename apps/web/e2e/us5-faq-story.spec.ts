import { expect, test } from "@playwright/test";

test.describe("US5: Adoption Guidance and FAQs", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("lists at least six questions and the disclaimer @smoke", async ({
    page,
  }) => {
    const items = page.locator("#faq details");
    expect(await items.count()).toBeGreaterThanOrEqual(6);
    await expect(page.locator("#faq")).toContainText(
      "Phần hỏi đáp chỉ là hướng dẫn chung và không thay thế phản hồi chính thức của trạm cứu hộ.",
    );
  });

  test("items toggle with click, Enter, and Space and expose their state", async ({
    page,
  }) => {
    const first = page.locator("#faq details").first();
    const summary = first.locator("summary");
    await expect(first).not.toHaveAttribute("open", "");
    await summary.click();
    await expect(first).toHaveAttribute("open", "");
    await summary.focus();
    await summary.press("Enter");
    await expect(first).not.toHaveAttribute("open", "");
    await summary.press("Space");
    await expect(first).toHaveAttribute("open", "");
    // Items are independent.
    const second = page.locator("#faq details").nth(1);
    await second.locator("summary").click();
    await expect(first).toHaveAttribute("open", "");
    await expect(second).toHaveAttribute("open", "");
  });

  test("the story is labeled and has no stars", async ({ page }) => {
    const section = page.locator("#stories");
    await expect(
      section.getByText("Câu chuyện minh họa").first(),
    ).toBeVisible();
    await expect(section).not.toContainText(/★|stars?\b|reviews?\b|đánh giá/i);
    expect(await section.getByRole("article").count()).toBeLessThanOrEqual(2);
  });

  test("story images have a soft background while they load", async ({
    page,
  }) => {
    const background = await page
      .locator(".story-photo")
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(background).not.toBe("rgba(0, 0, 0, 0)");
  });
});
