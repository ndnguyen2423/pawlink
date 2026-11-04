import { expect, test } from "@playwright/test";

const adoption = [
  "Khám phá thú cưng",
  "Đăng nhập và nộp hồ sơ",
  "Trạm cứu hộ xem xét hồ sơ",
  "Buổi gặp bắt buộc",
  "Sắp xếp bàn giao",
  "Trạm xác nhận đã bàn giao và việc nhận nuôi hoàn tất",
];

const intake = [
  "Đăng nhập và gửi yêu cầu",
  "Trạm cứu hộ xem xét",
  "Chấp nhận bàn giao",
  "Hẹn giờ gửi thú cưng",
  "Bạn đưa thú cưng đến trạm",
  "Trạm xác nhận đã tiếp nhận",
];

test.describe("US3: learn how adoption and intake work", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("the adoption journey shows six steps in order @smoke", async ({
    page,
  }) => {
    const titles = await page
      .locator("#adoption .journey-steps li h3")
      .allTextContents();
    expect(titles).toEqual(adoption);
  });

  test("the intake journey shows six steps in order", async ({ page }) => {
    const titles = await page
      .locator("#intake .journey-steps li h3")
      .allTextContents();
    expect(titles).toEqual(intake);
  });

  test("the required statements are visible", async ({ page }) => {
    const a = page.locator("#adoption");
    await expect(a).toContainText(
      "Được duyệt để đến gặp bé không có nghĩa là được nhận nuôi.",
    );
    await expect(a).toContainText(
      "Việc nhận nuôi chỉ hoàn tất sau khi trạm cứu hộ xác nhận đã bàn giao thực tế.",
    );
    await expect(a).toContainText(
      "Bạn có thể rút hồ sơ ở bất kỳ giai đoạn nào trước khi hoàn tất.",
    );
    const i = page.locator("#intake");
    await expect(i).toContainText("Chủ nuôi gửi gắm");
    await expect(i).toContainText("Thú cưng tìm thấy");
    await expect(i).toContainText(
      "Chấp nhận không đồng nghĩa với đã tiếp nhận",
    );
    await expect(i).toContainText("PawLink không có dịch vụ đến đón.");
    await expect(i).toContainText(
      "Báo tìm thấy thú cưng không đồng nghĩa bạn là chủ sở hữu của bé.",
    );
  });

  test("every step is visible with motion disabled", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    for (const id of ["adoption", "intake"]) {
      for (const li of await page.locator(`#${id} .journey-steps li`).all()) {
        await expect(li).toBeVisible();
        await expect(li).toHaveCSS("opacity", "1");
      }
    }
    await context.close();
  });

  test("each journey has a progress rail", async ({ page }) => {
    await expect(page.locator("#adoption [data-journey-rail]")).toHaveCount(1);
    await expect(page.locator("#intake [data-journey-rail]")).toHaveCount(1);
  });

  test("the intake journey has a call to action that opens a prototype notice", async ({
    page,
  }) => {
    await page
      .locator("#intake")
      .getByRole("button", { name: "Gửi yêu cầu tiếp nhận" })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("chưa khả dụng trong bản demo");
    await expect(dialog.locator("input, textarea, select")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
});
