import { test, expect, type Page } from "@playwright/test";

// Needs the local seeded database, like the discover page itself.

const chip = (page: Page, group: string, name: string) =>
  page.getByRole("group", { name: group }).getByRole("checkbox", { name });

const cardSpecies = async (page: Page) =>
  new Set(await page.locator(".pet-grid > li .badge").allInnerTexts());

test("a chip filters at once and stays in step with the URL", async ({
  page,
}) => {
  await page.goto("/discover");
  const dog = chip(page, "Loài", "Chó");

  await dog.check();
  await expect(page).toHaveURL(/\/discover\?species=Dog$/);
  await expect.poll(() => cardSpecies(page)).toEqual(new Set(["Chó"]));

  await chip(page, "Loài", "Mèo").check();
  await expect(page).toHaveURL(/species=Dog&species=Cat$/);
  await expect.poll(() => cardSpecies(page)).toEqual(new Set(["Chó", "Mèo"]));

  await page.goBack();
  await expect(page).toHaveURL(/\/discover\?species=Dog$/);
  await expect(chip(page, "Loài", "Mèo")).not.toBeChecked();
  await expect(dog).toBeChecked();

  await dog.uncheck();
  await expect(page).toHaveURL(/\/discover$/);

  await dog.check();
  await page.getByRole("link", { name: "Xóa bộ lọc" }).first().click();
  await expect(page).toHaveURL(/\/discover$/);
  await expect(dog).not.toBeChecked();
});

test("the filter groups do not wrap on a desktop screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/discover");
  for (const group of ["Loài", "Độ tuổi", "Kích cỡ"]) {
    const tops = await page
      .getByRole("group", { name: group })
      .locator(".pl-chip")
      .evaluateAll((chips) =>
        chips.map((c) => Math.round(c.getBoundingClientRect().top)),
      );
    expect(new Set(tops).size, group).toBe(1);
  }
});

test("the header marks the tab of the current section", async ({ page }) => {
  const nav = page.getByRole("navigation").first();
  await page.goto("/discover");
  await expect(nav.locator("[aria-current]")).toHaveText("Thú cưng");

  // Anywhere on the card opens the pet, not only its name.
  await page.locator(".pet-grid > li").first().click();
  await expect(page).toHaveURL(/\/pets\//);
  await expect(nav.locator("[aria-current]")).toHaveText("Thú cưng");

  await page.goto("/faq");
  await expect(nav.locator("[aria-current]")).toHaveText("Hỏi đáp");
});
