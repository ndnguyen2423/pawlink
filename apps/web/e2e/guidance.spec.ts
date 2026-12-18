import { existsSync } from "node:fs";
import { test, expect } from "@playwright/test";

test("UC07 topics support keyboard, history and an unknown topic", async ({
  page,
}) => {
  await page.goto("/faq");
  for (const topic of ["adoption", "intake", "policy", "contact"]) {
    const link = page.locator(`.help-index a[href="/faq?topic=${topic}"]`);
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator('[aria-current="page"].btn')).toHaveAttribute(
      "href",
      "/faq?topic=" + topic,
    );
    const first = page.locator(".help-grid details").first();
    await first.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(first.locator("p")).toBeVisible();
    await page.keyboard.press("Space");
    await expect(first.locator("p")).toBeHidden();
    if (topic === "contact") await page.goBack();
    else await page.locator(".detail-back").click();
    await expect(page).toHaveURL("/faq");
  }
  await page.goto("/faq?topic=unknown");
  await expect(page.locator(".help-index a")).toHaveCount(4);
  await expect(
    page.locator("header a[href^='/staff'],header a[href^='/me/']"),
  ).toHaveCount(0);
});

test("PAW-97 explains active applications and handover approval", async ({
  page,
}) => {
  await page.goto("/faq?topic=adoption");
  const item = page
    .locator(".help-grid details")
    .filter({ hasText: "Tôi có thể rút hồ sơ nhận nuôi không?" });
  await item.locator("summary").press("Enter");
  await expect(item.locator("p")).toContainText(
    "chỉ có thể rút hồ sơ khi hồ sơ còn đang xử lý",
  );
  await expect(item.locator("p")).toContainText(
    "kể cả khi đã được duyệt bàn giao",
  );
});

// PA4 already has a placeholder at /shelters/[id]. The editor arrives with UC06.
const profiles = existsSync("src/app/staff/shelters/page.tsx");
const shelters = [
  "11111111-1111-4111-8111-111111111111",
  "22222222-2222-4222-8222-222222222222",
];
for (const section of ["adoption", "intake", "contact"] as const) {
  test(`PAW-97 keyboard and Back for ${section}`, async ({ page }) => {
    const topic = section === "contact" ? "contact" : "policy";
    const source = "/faq?topic=" + topic;
    await page.goto(source);
    const rows = page.locator(".help-row");
    if (!profiles && section === "intake") {
      await expect(rows.first()).toBeVisible();
      await expect(rows.getByRole("link", { name: "Tiếp nhận" })).toHaveCount(
        0,
      );
      return;
    }
    for (const id of shelters) {
      const href = profiles
        ? `/shelters/${id}#${section}`
        : `${source}&shelterId=${id}#shelter`;
      const link = rows.locator(`a[href="${href}"]`);
      const row = rows.filter({ has: page.locator(`a[href="${href}"]`) });
      await expect(link).toHaveText(
        section === "adoption"
          ? "Nhận nuôi"
          : section === "intake"
            ? "Tiếp nhận"
            : "Thông tin liên hệ",
      );
      const name = await row.locator("h3").innerText();
      await link.press("Enter");
      await expect(page).toHaveURL(href);
      await expect(page.locator(profiles ? "h1" : "#shelter h3")).toHaveText(
        name,
      );
      await expect(
        page.locator(profiles ? "#" + section : "#shelter"),
      ).toBeInViewport();
      await page.goBack();
      await expect(page).toHaveURL(source);
      await expect(link).toBeVisible();
    }
  });
}
