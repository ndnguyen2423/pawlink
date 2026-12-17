import { expect, test } from "@playwright/test";

// Uses the local acceptance seed. Only an invalid form is submitted.
test("PAW-96 keeps the destination and its policy together after validation", async ({
  page,
}) => {
  const password = process.env.SEED_PASSWORD;
  test.skip(!password, "Requires local seeded user credentials");
  const a = "11111111-1111-4111-8111-111111111111";
  const b = "22222222-2222-4222-8222-222222222222";
  const field = page.locator("#shelterId");
  const form = page.locator("form:has(#shelterId)");
  const policy = form.locator('a[href$="#intake"]');
  const check = async (id: string) => {
    await expect(field).toHaveValue(id);
    await expect(policy).toHaveAttribute("href", `/shelters/${id}#intake`);
  };
  await page.goto("/sign-in?next=/me/intake/new");
  await page.fill("#email", "u1@example.test");
  await page.fill("#password", password!);
  await page.locator('form:has(#password) button[type="submit"]').click();
  await expect(field).toHaveValue("");
  await expect(policy).toHaveCount(0);
  await field.selectOption(b);
  await check(b);
  await page.goto(`/shelters/${a}`);
  await page.locator('#intake a[href^="/me/intake/new"]').click();
  await check(a);
  await field.selectOption(b);
  await check(b);
  await form.locator('button[type="submit"]').click();
  await expect(page.locator("#animalName")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await check(b);
  await expect(form.locator(`a[href^="/shelters/${a}"]`)).toHaveCount(0);
});
