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
