/**
 * Captures the Creative Showcase posters from the running production build.
 *
 * The still is the card's own frozen demonstration, not a stock image: the same
 * frame a visitor sees before activating an engine. Each file is written as WebP
 * at 2x and recorded with its source demonstration, so a later audit can tell
 * which demo produced which file.
 *
 *   node scripts/capture-posters.mjs            # default http://127.0.0.1:3101
 *   DOCX_BASE=http://127.0.0.1:3000 node ...
 *
 * One card at a time. `?capture=<id>` mounts the engine for that card only, so
 * the script never asks the page for more live demos than the normal budget
 * allows.
 *
 * The context is isolated before the first byte of the page loads: the guided
 * tour, onboarding and consent surfaces are marked as already handled, and any
 * fixed interface that still overlaps the stage is hidden for the shot. A
 * capture is rejected when its own pixels are flat or when the stage is covered,
 * so a file that exists is not mistaken for a valid poster.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";

const BASE = process.env.DOCX_BASE ?? "http://127.0.0.1:3101";
const OUT = "public/posters";
const MANIFEST = "lib/posters.generated.json";
const WIDTH = 640;

/** Interface that must never be part of a demonstration still. */
const ISOLATION_CSS = `
  [data-tour],
  [data-tour-welcome],
  [role="dialog"],
  [role="alertdialog"],
  [role="alert"],
  [role="status"],
  [class*="onboarding" i],
  [class*="welcome" i],
  [class*="tour-" i],
  [class*="toast" i],
  [class*="cookie" i],
  [class*="consent" i],
  .showcase__badge,
  .showcase__toggle,
  .showcase__poster-tag { display: none !important; }

  /* The stage carries its own frame: shell chrome would only be cropped in. */
  body > header,
  main > header,
  .site-header,
  .app-header,
  .skip-link { display: none !important; }
`;

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 2,
  reducedMotion: "reduce",
  locale: "pt-PT",
});

// Runs before the app hydrates, so no first-visit surface can auto-open.
await context.addInitScript(() => {
  try {
    localStorage.setItem("ddx-onboarding-skip", "yes");
    localStorage.setItem(
      "ddx-tour-v1",
      JSON.stringify({ version: 1, status: "dismissed", step: 0, seen: [] }),
    );
  } catch {
    /* storage can be blocked */
  }
});

const page = await context.newPage();

/** Waits for layout, fonts and the first painted frame of the requested demo. */
async function stageReady(locator) {
  await locator.waitFor({ state: "visible", timeout: 15000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  // A CSS demo needs one animation frame; a canvas demo needs its first draw.
  await page.waitForTimeout(500);
  return page.evaluate(async () => {
    // Any remaining fixed layer over the stage is interface, not the demo.
    const frames = [...document.querySelectorAll(".showcase__poster-frame")].filter(
      (node) => !node.classList.contains("showcase__poster-frame--image"),
    );
    if (frames.length !== 1) return { error: `${frames.length} live frames mounted` };
    const stage = frames[0];
    const rect = stage.getBoundingClientRect();
    if (rect.width < 120 || rect.height < 80) {
      return { error: `stage is ${Math.round(rect.width)}x${Math.round(rect.height)}` };
    }
    const overlap = (node) => {
      const box = node.getBoundingClientRect();
      const width = Math.min(box.right, rect.right) - Math.max(box.left, rect.left);
      const height = Math.min(box.bottom, rect.bottom) - Math.max(box.top, rect.top);
      return width > 8 && height > 8;
    };
    for (const node of document.body.querySelectorAll("*")) {
      if (node === stage || node.contains(stage) || stage.contains(node)) continue;
      const style = getComputedStyle(node);
      if (style.visibility === "hidden" || style.display === "none" || style.opacity === "0") continue;
      if (style.position !== "fixed" && style.position !== "sticky") continue;
      if (!overlap(node)) continue;
      if (node.querySelector("canvas") || node.querySelector(".ddx-demo")) continue;
      node.setAttribute("data-capture-hidden", "yes");
      node.style.visibility = "hidden";
    }
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return { width: Math.round(rect.width), height: Math.round(rect.height) };
  });
}

/**
 * A flat, single-colour or unrendered image is not a poster.
 *
 * Sharp does not expose entropy in every build, so the histogram is computed
 * from a 64 px grayscale sample: spread catches a uniform fill and entropy
 * catches a two-tone frame that is technically varied but has no content.
 */
async function contentCheck(buffer) {
  const { data } = await sharp(buffer)
    .resize(64, 64, { fit: "fill" })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const histogram = new Array(256).fill(0);
  let sum = 0;
  for (const value of data) {
    histogram[value] += 1;
    sum += value;
  }
  const total = data.length;
  const mean = sum / total;
  let variance = 0;
  let entropy = 0;
  for (let value = 0; value < 256; value += 1) {
    const count = histogram[value];
    if (!count) continue;
    const delta = value - mean;
    variance += count * delta * delta;
    const probability = count / total;
    entropy -= probability * Math.log2(probability);
  }
  const spread = Math.sqrt(variance / total);
  return { spread, entropy, valid: spread >= 3.5 && entropy >= 0.35 };
}

// The card list comes from a page with no live engine requested.
await page.goto(`${BASE}/?capture=`, { waitUntil: "domcontentloaded" });
await page.waitForSelector("[data-showcase-card]");
await page.addStyleTag({ content: ISOLATION_CSS });

const cards = await page.locator("[data-showcase-card]").evaluateAll((nodes) =>
  nodes.map((node) => ({
    id: node.dataset.showcaseCard ?? "",
    demo: node.querySelector("[data-poster]")?.getAttribute("data-poster") ?? "",
  })),
);

const manifest = [];
for (const card of cards) {
  if (!card.id) continue;
  // Exactly one demo mounts per visit: the card being captured.
  await page.goto(`${BASE}/?capture=${encodeURIComponent(card.id)}`, { waitUntil: "domcontentloaded" });
  await page.addStyleTag({ content: ISOLATION_CSS });

  const poster = page.locator(`[data-showcase-card="${card.id}"] .showcase__poster-frame`).first();
  await poster.scrollIntoViewIfNeeded();
  const ready = await stageReady(poster);
  if (ready.error) {
    console.warn(`skip ${card.id}: ${ready.error}`);
    continue;
  }

  const file = `showcase-${card.id}.webp`;
  const raw = await poster.screenshot({ animations: "disabled" });
  const check = await contentCheck(raw);
  if (!check.valid) {
    console.warn(
      `skip ${card.id}: flat capture (spread ${check.spread.toFixed(1)}, entropy ${check.entropy.toFixed(2)})`,
    );
    continue;
  }

  const image = sharp(raw).resize({ width: WIDTH, withoutEnlargement: false }).webp({ quality: 82 });
  const { width, height } = await image
    .toBuffer({ resolveWithObject: true })
    .then((result) => ({ width: result.info.width, height: result.info.height }));
  await image.toFile(`${OUT}/${file}`);
  manifest.push({ id: card.id, demo: card.demo, src: `/posters/${file}`, width, height });
  console.log(
    `${card.id} → ${file} (${width}×${height}, demo ${card.demo}, spread ${check.spread.toFixed(1)}, entropy ${check.entropy.toFixed(2)})`,
  );
}

await browser.close();

if (manifest.length !== cards.length) {
  console.error(`captured ${manifest.length} of ${cards.length} posters`);
  process.exitCode = 1;
}
writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`manifest: ${MANIFEST} (${manifest.length} entries)`);
