import { test, expect, type Page } from "@playwright/test";

// Runs only on an explicitly enabled, local seeded build with the real Qwen server.
test.skip(
  process.env.PAWLINK_LIVE_TEST !== "1",
  "Requires a local live model and fictional demo accounts",
);
async function login(page: Page) {
  await page.locator('input[name="email"]').fill("u1@example.test");
  await page
    .locator('input[name="password"]')
    .fill(process.env.SEED_PASSWORD ?? "");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page).toHaveURL(/\/me\/profile$/);
}
test("UC24 and UC13 live demo", async ({ page, baseURL }, info) => {
  test.setTimeout(100000);
  if (
    !baseURL ||
    !["localhost", "127.0.0.1"].includes(new URL(baseURL).hostname)
  )
    throw Error("Local demo only");
  await page.goto("/me/profile");
  await expect(page).toHaveURL(/sign-in/);
  await login(page);
  const name = page.locator("#display-name");
  const before = await name.inputValue();
  const demo = before === "Minh Demo" ? "Minh PawLink" : "Minh Demo";
  const save = async (value: string) => {
    await name.fill(value);
    await page.getByRole("button", { name: "Lưu thay đổi" }).click();
    await expect(page.getByText("Đã lưu tên hiển thị.")).toBeVisible();
  };
  try {
    await save(demo);
    await page.getByRole("button", { name: "Đăng xuất" }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto("/me/profile");
    await login(page);
    await expect(name).toHaveValue(demo);
  } finally {
    await page.goto("/me/profile");
    if (page.url().includes("/sign-in")) await login(page);
    await save(before);
  }
  await page.getByRole("link", { name: /Tìm thú bằng AI/ }).click();
  const area = page.locator("#request");
  const submit = page.getByRole("button", { name: "Tìm bằng AI" });
  await area.fill("tìm bé hợp với mình");
  await submit.click();
  await expect(page.locator(".member-panel").getByRole("alert")).toContainText(
    "nói rõ",
  );
  await expect(area).toHaveValue("tìm bé hợp với mình");
  for (const input of [
    "Cần mèo nhỏ, SĐT 0900/000/000",
    "Cần mèo nhỏ, tôi ở 12 đường Demo, Quận 3",
  ]) {
    await area.fill(input);
    await submit.click();
    await expect(
      page.locator(".member-panel").getByRole("alert"),
    ).toContainText("Hãy bỏ thông tin liên hệ");
    await expect(page.locator(".match-results")).toHaveCount(0);
  }
  const results = page.locator(".match-results");
  for (const input of [
    "Cần mèo, thích màu vàng, cỡ nhỏ là bắt buộc",
    "Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc",
    "Tôi cần mèo nhỏ, màu vàng nếu có",
    "Cần mèo nhỏ, màu vàng là ưu tiên",
    "Cần mèo, thích màu vàng và cỡ nhỏ là bắt buộc với mình.",
    "Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc nhé bạn!",
    "Cần mèo, thích màu vàng và cỡ nhỏ là bắt buộc với tôi",
    "Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc cho mình nhé",
    "Cần mèo, thích màu vàng bắt buộc cỡ nhỏ",
    "Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc nhé!",
    "Tôi cần mèo nhỏ, màu vàng nếu có ạ.",
    "Cần mèo nhỏ, màu vàng là ưu tiên nhé",
  ]) {
    await area.fill(input);
    await expect(results).toHaveCount(0);
    await submit.click();
    await expect(results).toContainText("Bắt buộc · Mèo, Cỡ nhỏ", {
      timeout: 25000,
    });
    await expect(results).toContainText("Ưu tiên · Lông vàng");
    await expect(results.locator("li")).toHaveCount(3);
    await expect(results.locator("li")).toHaveText([
      /Chưa rõ · Lông vàng/,
      /Chưa rõ · Lông vàng/,
      /Chưa rõ · Lông vàng/,
    ]);
  }
  await area.fill("Tôi cần một con mèo nhỏ và thích màu vàng.");
  await submit.click();
  const list = page.locator(".match-results li");
  await expect(list).toHaveCount(3, { timeout: 25000 });
  await expect(list.first()).toContainText("Patches");
  await expect(list.first()).toContainText("Chưa rõ · Lông vàng");
  await expect(list.nth(1)).toContainText("Maple");
  await expect(list.nth(2)).toContainText("Bí Ngô");
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 860 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const header = document.querySelector(".site-header")!;
          const panel = document.querySelector(".member-panel")!;
          return (
            header.getBoundingClientRect().bottom <=
            panel.getBoundingClientRect().top
          );
        }),
      )
      .toBe(true);
    expect(
      await page
        .locator("html")
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    ).toBe(true);
    await page.screenshot({
      path: info.outputPath("matching-" + width + ".png"),
      fullPage: true,
    });
  }
  await page
    .getByRole("link", { name: "Xem hồ sơ Patches", exact: false })
    .click();
  await expect(page).toHaveURL(/\/pets\/.*005$/);
  // The header offers the profile; signing out lives on the profile page.
  await page.getByRole("link", { name: "Hồ sơ", exact: true }).click();
  await expect(page).toHaveURL(/\/me\/profile$/);
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page).toHaveURL(/\/$/);
});
