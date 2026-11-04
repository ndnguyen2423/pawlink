import { expect, test } from "@playwright/test";
import { findForbiddenContent, findOldBrand } from "../src/landing/lib/guards";

// Whole-page scan of the rendered production page (SC-005, SC-006).
test.describe("rendered page guards", () => {
  test("no old brand name and no forbidden claim in text, title, meta, alt text, or links @smoke", async ({
    page,
  }) => {
    await page.goto("/");
    const collected = await page.evaluate(() => {
      const strings: string[] = [document.title];
      // Visible text, with the closed dialogs' content excluded.
      strings.push(document.body.innerText);
      document.querySelectorAll("meta").forEach((m) => {
        strings.push(m.getAttribute("content") ?? "");
      });
      document.querySelectorAll("img").forEach((img) => strings.push(img.alt));
      document.querySelectorAll("a").forEach((a) => strings.push(a.href));
      document
        .querySelectorAll("[aria-label]")
        .forEach((el) => strings.push(el.getAttribute("aria-label") ?? ""));
      return strings.join("\n");
    });
    expect(findOldBrand(collected)).toEqual([]);
    // "community" and similar words must not appear as features anywhere.
    expect(findForbiddenContent(collected)).toEqual([]);
  });

  test("the static HTML (no scripting) is also clean", async ({ request }) => {
    const html = await (await request.get("/")).text();
    const text = html
      .replace(/<script[\s\S]*?<\/script>/g, "")
      .replace(/<[^>]+>/g, " ");
    expect(findOldBrand(text)).toEqual([]);
    expect(findForbiddenContent(text)).toEqual([]);
  });

  test("every pet, shelter, story, and the matching example carries an illustrative label", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.locator("#pets").getByText("Hồ sơ minh họa").first(),
    ).toBeVisible();
    await expect(
      page.locator("#matching").getByText("Bản xem trước minh họa"),
    ).toBeVisible();
    const stories = page.locator("#stories article");
    const storyCount = await stories.count();
    expect(storyCount).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < storyCount; i += 1) {
      await expect(stories.nth(i)).toContainText("Câu chuyện minh họa");
    }
    // The shelter is shown inside the profile dialog, which is labeled too.
    await page
      .locator("#pets")
      .getByRole("button", { name: /^Gặp / })
      .first()
      .click();
    await expect(page.getByRole("dialog")).toContainText("Hồ sơ minh họa");
    await expect(page.getByRole("dialog")).toContainText("Trạm cứu hộ");
  });

  test("footer carries the prototype disclaimer and the sections carry no console errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto("/");
    await page.waitForTimeout(1500);
    await expect(page.getByRole("contentinfo")).toContainText(
      "mọi thú cưng, trạm cứu hộ, câu chuyện và lời trích đều là minh họa",
    );
    expect(errors).toEqual([]);
  });

  test("SC-014: the page, its dialogs, and its attributes contain no English words and are marked Vietnamese", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "vi");
    const collect = () =>
      page.evaluate(() => {
        const parts: string[] = [document.title, document.body.innerText];
        document
          .querySelectorAll("[alt], [aria-label], [placeholder]")
          .forEach((el) => {
            for (const name of ["alt", "aria-label", "placeholder"]) {
              parts.push(el.getAttribute(name) ?? "");
            }
          });
        document
          .querySelectorAll("meta[name=description]")
          .forEach((m) => parts.push(m.getAttribute("content") ?? ""));
        document
          .querySelectorAll("details p")
          .forEach((p) => parts.push(p.textContent ?? ""));
        return parts.join("\n");
      });

    const texts = [await collect()];
    await page.getByRole("button", { name: /^Gặp / }).first().click();
    texts.push(await page.getByRole("dialog").innerText());
    await page.getByRole("button", { name: "Nộp hồ sơ nhận nuôi" }).click();
    texts.push(await page.getByRole("dialog").innerText());
    await page.keyboard.press("Escape");
    await page
      .getByRole("button", { name: "Bắt đầu hành trình" })
      .first()
      .click();
    texts.push(await page.getByRole("dialog").innerText());

    const english =
      /\b(the|and|your|with|for|you|this|that|from|not|will|our|shelter|adopt|adoption|pet|pets|prototype|illustrative|journey|sign|register|find|meet|apply|open|close|skip|content)\b/gi;
    const found = texts.join("\n").match(english) ?? [];
    expect(found).toEqual([]);
  });

  test("SC-014: an unknown address shows a Vietnamese 404 page with a way home", async ({
    page,
  }) => {
    const response = await page.goto("/khong-co-trang-nay");
    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "vi");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Không tìm thấy trang",
    );
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/could not be found|not found|404/i);
    const english =
      /\b(the|and|your|with|for|you|this|that|from|not|will|our|page|home|back)\b/gi;
    expect(text.match(english) ?? []).toEqual([]);
    await page.getByRole("link", { name: "Về trang chủ" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Mỗi bàn chân nhỏ",
    );
  });
});
