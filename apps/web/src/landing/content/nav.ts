import type { NavItem } from "./types";

/** Header links, in page order. "Quy trình" targets the first journey. */
export const navItems: readonly NavItem[] = [
  { label: "Thú cưng", targetId: "pets" },
  { label: "Quy trình", targetId: "adoption" },
  { label: "Gợi ý bằng AI", targetId: "matching" },
  { label: "Hỏi đáp", targetId: "faq" },
];

/** Section ids in page order, for scroll-spy. */
export const sectionOrder = [
  "top",
  "pets",
  "adoption",
  "intake",
  "capabilities",
  "matching",
  "stories",
  "faq",
  "start",
] as const;

/** Which nav link a section belongs to (sections without a link map to null). */
export const sectionToNav: Record<string, string | null> = {
  top: null,
  pets: "pets",
  adoption: "adoption",
  intake: "adoption",
  capabilities: null,
  matching: "matching",
  stories: null,
  faq: "faq",
  start: null,
};
