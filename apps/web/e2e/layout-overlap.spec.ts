import { expect, test, type Page } from "@playwright/test";

// SC-009 / CHK025: nothing overlaps, and images stay inside their boxes.
// A reviewer once found an image spilling over the text below it in the pet
// profile dialog; these checks make that mechanical.

const widths = [360, 390, 768, 1440];

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
}

/** Text-bearing elements inside `root` whose boxes overlap each other. */
const findTextOverlaps = (selector: string) => {
  const root = document.querySelector(selector)!;
  const items = Array.from(
    root.querySelectorAll<HTMLElement>(
      "h2, h3, p, dt, dd, button, span, li, blockquote",
    ),
  ).filter((el) => {
    const own = Array.from(el.childNodes).some(
      (n) =>
        n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim() !== "",
    );
    const rect = el.getBoundingClientRect();
    return own && rect.width > 0 && rect.height > 0;
  });
  const overlaps: string[] = [];
  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i]!;
      const b = items[j]!;
      if (a.contains(b) || b.contains(a)) continue;
      const r1 = a.getBoundingClientRect();
      const r2 = b.getBoundingClientRect();
      const w = Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left);
      const h = Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top);
      if (w > 2 && h > 2) {
        overlaps.push(
          `${a.textContent?.trim().slice(0, 24)} / ${b.textContent?.trim().slice(0, 24)}`,
        );
      }
    }
  }
  return overlaps;
};

test.describe("layout: no overlap", () => {
  for (const width of widths) {
    test(`the pet profile dialog has no overlapping text and keeps its image inside its box at ${width} px @smoke`, async ({
      page,
    }) => {
      await open(page, width);
      await page.getByRole("button", { name: /^Gặp / }).first().click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();

      const photo = await dialog.locator(".pet-profile-photo").boundingBox();
      const image = await dialog
        .locator(".pet-profile-photo img")
        .boundingBox();
      const firstFact = await dialog
        .locator(".pet-facts dt")
        .first()
        .boundingBox();
      expect(image!.x).toBeGreaterThanOrEqual(photo!.x - 1);
      expect(image!.y).toBeGreaterThanOrEqual(photo!.y - 1);
      expect(image!.x + image!.width).toBeLessThanOrEqual(
        photo!.x + photo!.width + 1,
      );
      expect(image!.y + image!.height).toBeLessThanOrEqual(
        photo!.y + photo!.height + 1,
      );
      // The photo ends above the first fact label.
      expect(photo!.y + photo!.height).toBeLessThanOrEqual(firstFact!.y + 1);

      const overlaps = await page.evaluate(findTextOverlaps, "dialog[open]");
      expect(overlaps).toEqual([]);
    });

    test(`images stay inside their boxes and the matching card has no overlapping text at ${width} px`, async ({
      page,
    }) => {
      await open(page, width);
      const escaping = await page.evaluate(() => {
        const bad: string[] = [];
        document
          .querySelectorAll<HTMLImageElement>(
            ".pet-photo img, .suggestion-photo img, .hero-frame img, .story-photo img",
          )
          .forEach((img) => {
            const box = img.parentElement!.getBoundingClientRect();
            const r = img.getBoundingClientRect();
            if (
              r.left < box.left - 1 ||
              r.top < box.top - 1 ||
              r.right > box.right + 1 ||
              r.bottom > box.bottom + 1
            ) {
              bad.push(`${img.className || img.parentElement!.className}`);
            }
          });
        return bad;
      });
      expect(escaping).toEqual([]);

      const overlaps = await page.evaluate(
        findTextOverlaps,
        "#matching .matching-suggestion",
      );
      expect(overlaps).toEqual([]);
    });
  }

  test("the profile dialog uses the branded scrollbar rules", async ({
    page,
  }) => {
    await open(page, 1440);
    const rules = await page.evaluate(() =>
      Array.from(document.styleSheets)
        .flatMap((sheet) => {
          try {
            return Array.from(sheet.cssRules).map((r) => r.cssText);
          } catch {
            return [];
          }
        })
        .filter(
          (text) =>
            /dialog\.modal::-webkit-scrollbar|dialog\.modal/.test(text) &&
            /scrollbar/.test(text),
        )
        .join("\n"),
    );
    expect(rules).toMatch(/scrollbar-thumb/);
    expect(rules).toMatch(/scrollbar-track/);
  });
});
