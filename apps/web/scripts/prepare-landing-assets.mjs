// One-off asset preparation for the PawLink landing page (PAW-23, task T006).
//
// Usage:
//   node scripts/prepare-landing-assets.mjs --input <dir>
//   LANDING_ASSET_SRC=<dir> node scripts/prepare-landing-assets.mjs
//
// <dir> is the reference "assets" folder (mascots.png, clay-transparent.png,
// story.png, story-cat.png and the four supplied pet illustrations).
// Outputs optimized WebP files to public/landing/images/ and a sources.json
// with the SHA-256 of every source file. The outputs are committed, so other
// team members do not need the source folder.

/* global process */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, "../public/landing/images");

const argIndex = process.argv.indexOf("--input");
const input =
  (argIndex > -1 ? process.argv[argIndex + 1] : undefined) ??
  // eslint-disable-next-line turbo/no-undeclared-env-vars -- one-off script, not a Turbo task
  process.env.LANDING_ASSET_SRC;

if (!input) {
  console.error(
    "Missing input folder. Pass --input <dir> or set LANDING_ASSET_SRC.",
  );
  process.exit(1);
}

const src = (name) => path.resolve(input, name);
const sources = {};
const outputs = [];

async function track(name) {
  const buffer = await readFile(src(name));
  sources[name] = createHash("sha256").update(buffer).digest("hex");
  return buffer;
}

// Alpha handling ---------------------------------------------------------

const ALPHA_KEEP = 48; // below this, a pixel is treated as stray fringe
const MIN_COMPONENT_RATIO = 0.012; // drop components smaller than 1.2% of the largest

/** Remove low-alpha fringe pixels and small floating specks. */
function cleanAlpha(data, width, height) {
  const size = width * height;
  const mask = new Uint8Array(size);
  for (let i = 0; i < size; i += 1) {
    if (data[i * 4 + 3] >= ALPHA_KEEP) mask[i] = 1;
  }

  // Label connected components (4-neighbour flood fill).
  const labels = new Int32Array(size);
  const areas = [0];
  let next = 0;
  const stack = [];
  for (let start = 0; start < size; start += 1) {
    if (!mask[start] || labels[start]) continue;
    next += 1;
    let area = 0;
    stack.push(start);
    labels[start] = next;
    while (stack.length) {
      const p = stack.pop();
      area += 1;
      const x = p % width;
      const y = (p - x) / width;
      if (x > 0 && mask[p - 1] && !labels[p - 1]) {
        labels[p - 1] = next;
        stack.push(p - 1);
      }
      if (x < width - 1 && mask[p + 1] && !labels[p + 1]) {
        labels[p + 1] = next;
        stack.push(p + 1);
      }
      if (y > 0 && mask[p - width] && !labels[p - width]) {
        labels[p - width] = next;
        stack.push(p - width);
      }
      if (y < height - 1 && mask[p + width] && !labels[p + width]) {
        labels[p + width] = next;
        stack.push(p + width);
      }
    }
    areas.push(area);
  }

  const largest = Math.max(0, ...areas);
  const minArea = largest * MIN_COMPONENT_RATIO;
  for (let i = 0; i < size; i += 1) {
    const label = labels[i];
    const keep = label > 0 && areas[label] >= minArea;
    if (!keep) {
      data[i * 4 + 3] = 0;
      data[i * 4] = 0;
      data[i * 4 + 1] = 0;
      data[i * 4 + 2] = 0;
    }
  }
}

function boundingBox(data, width, height) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) throw new Error("Image has no visible pixels after cleaning");
  return {
    left: minX,
    top: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}

/** Clean, trim, fit into a square-ish box, and write a transparent WebP. */
async function writeTransparent(rgbaSharp, name, maxSide) {
  const { data, info } = await rgbaSharp
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  cleanAlpha(data, info.width, info.height);
  const box = boundingBox(data, info.width, info.height);
  const pad = Math.round(Math.max(box.width, box.height) * 0.03);
  const cleaned = sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  });
  const file = path.join(outDir, name);
  await cleaned
    .extract({
      left: Math.max(0, box.left - pad),
      top: Math.max(0, box.top - pad),
      width: Math.min(
        info.width - Math.max(0, box.left - pad),
        box.width + pad * 2,
      ),
      height: Math.min(
        info.height - Math.max(0, box.top - pad),
        box.height + pad * 2,
      ),
    })
    .resize({
      width: maxSide,
      height: maxSide,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 84, alphaQuality: 90 })
    .toFile(file);
  outputs.push(name);
}

// Run ---------------------------------------------------------------------

await mkdir(outDir, { recursive: true });

// Hero: opaque mascot render with a pale-blush background.
{
  const buffer = await track("mascots.png");
  await sharp(buffer)
    .resize({ width: 1000, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(outDir, "hero-mascots.webp"));
  outputs.push("hero-mascots.webp");
}

// Clay sheet: 3x3 grid of transparent illustrations.
{
  const buffer = await track("clay-transparent.png");
  const meta = await sharp(buffer).metadata();
  const cell = Math.floor(meta.width / 3);
  const names = [
    "pet-golden-dog",
    "pet-cream-cat",
    "pet-kitten",
    "pet-puppy",
    "art-paw",
    "art-accessories",
    "art-house",
    "art-heart",
    "art-bowl",
  ];
  for (let i = 0; i < names.length; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const piece = sharp(buffer).extract({
      left: col * cell,
      top: row * cell,
      width: cell,
      height: cell,
    });
    await writeTransparent(piece, `${names[i]}.webp`, 640);
  }
}

// Supplied pet illustrations (1254x1254 RGBA each).
const supplied = {
  "phu-quoc-dog.png": "pet-phu-quoc-dog.webp",
  "bac-ha-dog.png": "pet-bac-ha-dog.webp",
  "vietnamese-calico-cat.png": "pet-calico-cat.webp",
  "vietnamese-tabby-cat.png": "pet-tabby-cat.webp",
};
for (const [from, to] of Object.entries(supplied)) {
  const buffer = await track(from);
  await writeTransparent(sharp(buffer), to, 640);
}

// Story images.
const stories = {
  "story.png": "story-1.webp",
  "story-cat.png": "story-2.webp",
};
for (const [from, to] of Object.entries(stories)) {
  const buffer = await track(from);
  await sharp(buffer)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(path.join(outDir, to));
  outputs.push(to);
}

await writeFile(
  path.join(outDir, "sources.json"),
  `${JSON.stringify({ sources, outputs }, null, 2)}\n`,
);
console.log(`Wrote ${outputs.length} images to ${outDir}`);
