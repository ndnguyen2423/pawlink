import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");

const tokens = read("../../../../packages/ui/src/tokens.css");
const components = read("../../../../packages/ui/src/components.css");

function token(name: string): string {
  const match = new RegExp(`--pl-${name}:\\s*(#[0-9a-fA-F]{6})`).exec(tokens);
  if (!match?.[1]) throw new Error(`Token --pl-${name} not found`);
  return match[1];
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  const [r, g, b] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  ) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

// [foreground token, background token, minimum ratio, where it is used]
const PAIRS: [string, string, number, string][] = [
  ["text", "bg", 4.5, "body text on page"],
  ["text", "white", 4.5, "body text on white tile"],
  ["text", "pink-card", 4.5, "body text on pink tile"],
  ["text", "mint-soft", 4.5, "body text on mint tile"],
  ["text", "lavender-soft", 4.5, "body text on lavender tile"],
  ["text", "butter", 4.5, "body text on butter tile"],
  ["text", "cream", 4.5, "body text on cream tile"],
  ["text", "pink-soft", 4.5, "body text on hover card"],
  ["plum", "bg", 4.5, "headings on page"],
  ["plum", "pink-card", 4.5, "headings on pink tile"],
  ["plum", "mint-soft", 4.5, "headings on mint tile"],
  ["plum", "lavender-soft", 4.5, "headings on lavender tile"],
  ["plum", "butter", 4.5, "headings on butter tile"],
  ["plum", "cream", 4.5, "headings on cream tile"],
  ["plum", "pink-soft", 4.5, "button and chip text on hover"],
  ["muted", "bg", 4.5, "secondary text on page"],
  ["muted", "white", 4.5, "secondary text on white card"],
  ["rose", "bg", 4.5, "links and eyebrow on page"],
  ["rose", "white", 4.5, "links on white tile"],
  ["rose", "pink-soft", 4.5, "links on hover"],
  ["white", "rose", 4.5, "primary button label"],
  ["white", "rose-hover", 4.5, "primary button hover label"],
  ["white", "rose-active", 4.5, "primary button active label"],
  ["white", "plum", 4.5, "selected chip label"],
  // Non-text: component boundaries and the focus indicator need 3:1.
  ["line", "bg", 3, "input and button outline against page"],
  ["line", "white", 3, "input outline against white"],
  ["focus", "bg", 3, "focus ring against page"],
  ["focus", "white", 3, "focus ring against tile"],
  ["focus", "pink-card", 3, "focus ring against pink tile"],
];

describe("design token contrast (WCAG 2.2 AA)", () => {
  it.each(PAIRS)("%s on %s meets %s:1 (%s)", (fg, bg, min) => {
    expect(ratio(token(fg), token(bg))).toBeGreaterThanOrEqual(min);
  });
});

describe("claymorphism shape tokens", () => {
  it("uses a soft diffuse shadow with a real blur", () => {
    const shadow = /--pl-shadow:\s*([^;]+);/.exec(tokens)?.[1] ?? "";
    expect(shadow).toMatch(/0\s+12px\s+35px/);
  });

  it("uses large radii and pill controls", () => {
    expect(tokens).toMatch(/--pl-radius:\s*28px/);
    expect(tokens).toMatch(/--pl-radius-card:\s*22px/);
    expect(tokens).toMatch(/--pl-radius-pill:\s*100px/);
  });

  it("keeps touch targets at least 44px", () => {
    expect(tokens).toMatch(/--pl-touch:\s*44px/);
  });

  it("has no thick dark outlines or hard offset shadows in components", () => {
    expect(components).not.toMatch(/[3-9]px solid var\(--pl-plum\)/);
    expect(components).not.toMatch(/box-shadow:\s*\d+px\s+\d+px\s+0\b/);
  });
});
