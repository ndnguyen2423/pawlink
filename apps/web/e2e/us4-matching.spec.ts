import { expect, test } from "@playwright/test";

test.describe("US4: preview AI-assisted matching responsibly", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("shows the labeled example, criteria, suggestion, and an unknown attribute @smoke", async ({
    page,
  }) => {
    const section = page.locator("#matching");
    await expect(section).toContainText(/Bản xem trước minh họa/);
    await expect(section).toContainText("Mình sống ở chung cư");
    await expect(
      section.getByRole("group", { name: "Bắt buộc" }),
    ).toBeVisible();
    await expect(section.getByRole("group", { name: "Ưu tiên" })).toBeVisible();
    await expect(section).toContainText("chưa được ghi nhận");
    await expect(section.getByRole("link", { name: /Cinnamon/ })).toHaveCount(
      0,
    );
    await expect(section).toContainText("Cinnamon");
  });

  test("states what AI does not do", async ({ page }) => {
    const section = page.locator("#matching");
    await expect(section).toContainText(
      "không duyệt hay từ chối hồ sơ nhận nuôi",
    );
    await expect(section).toContainText(
      "Chỉ những bé đang sẵn sàng được nhận nuôi mới được gợi ý",
    );
    await expect(section).toContainText(
      "Trạm cứu hộ đưa ra mọi quyết định nhận nuôi",
    );
  });

  test("has no input of any kind", async ({ page }) => {
    const section = page.locator("#matching");
    await expect(
      section.locator("input, textarea, select, form, [contenteditable]"),
    ).toHaveCount(0);
  });
});
