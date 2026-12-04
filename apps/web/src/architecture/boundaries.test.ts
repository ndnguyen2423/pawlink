import { readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { describe, expect, it } from "vitest";

const MODULES = fileURLToPath(new URL("../modules", import.meta.url));

const CONTEXTS = [
  "identity",
  "shelter",
  "pet",
  "adoption",
  "intake",
  "appointment",
  "matching",
];

// Files another context may import: stable contracts only.
function isContract(importPath: string): boolean {
  return (
    /\/application\/(contracts?\b|[a-z-]*contract[a-z-]*)(\.|$|\/)/.test(
      importPath,
    ) || importPath.endsWith("/application/shelter-summary")
  );
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

function importsOf(file: string): string[] {
  const source = readFileSync(file, "utf8");
  return [...source.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)].map(
    (m) => m[1]!,
  );
}

const files = CONTEXTS.flatMap((context) => {
  const dir = path.join(MODULES, context);
  try {
    return walk(dir)
      .filter((f) => /\.(ts|tsx|mjs)$/.test(f) && !/\.test\./.test(f))
      .map((file) => ({ context, file }));
  } catch {
    return [];
  }
});

describe("bounded-context boundaries", () => {
  it("scans the module sources", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it("no context imports another context's internals", () => {
    const violations: string[] = [];
    for (const { context, file } of files) {
      for (const spec of importsOf(file)) {
        if (!spec.startsWith(".")) continue;
        const resolved = path.resolve(path.dirname(file), spec);
        const rel = path.relative(MODULES, resolved);
        if (rel.startsWith("..")) continue;
        const target = rel.split(path.sep)[0]!;
        if (
          CONTEXTS.includes(target) &&
          target !== context &&
          !isContract(`/${rel.split(path.sep).join("/")}`)
        ) {
          violations.push(`${path.relative(MODULES, file)} imports ${rel}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it("domain code does not depend on frameworks or database libraries", () => {
    const banned = /^(next|react|react-dom|pg)(\/|$)|\/shared\/db\//;
    const violations: string[] = [];
    for (const { file } of files) {
      if (!file.includes(`${path.sep}domain${path.sep}`)) continue;
      for (const spec of importsOf(file)) {
        if (banned.test(spec))
          violations.push(`${path.relative(MODULES, file)} imports ${spec}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it("application code does not import database libraries or Next.js", () => {
    const banned = /^(next|react|react-dom|pg)(\/|$)/;
    const violations: string[] = [];
    for (const { file } of files) {
      if (!file.includes(`${path.sep}application${path.sep}`)) continue;
      for (const spec of importsOf(file)) {
        if (banned.test(spec))
          violations.push(`${path.relative(MODULES, file)} imports ${spec}`);
      }
    }
    expect(violations).toEqual([]);
  });
});
