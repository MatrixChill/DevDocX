/**
 * Phase 0.46 reproduction audit.
 *
 * Measures the problems reported by the independent browser audit on the
 * running build: showcase posters, preview stage geometry, zero-size graphic
 * elements, and whether a Fluid Orb preset changes the rendered sphere.
 *
 * Usage: node scripts/audit-046.mjs [baseUrl]
 * It writes no screenshots by default; pass SHOTS=1 to keep them in artifacts/046.
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://127.0.0.1:3101";
const shots = process.env.SHOTS === "1";
const outDir = "artifacts/046";
if (shots) await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const errors = [];
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});

async function visit(path) {
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
}

/* ------------------------------------------------------------ showcase */
await visit("/");
const showcase = await page.evaluate(() => {
  const cards = [...document.querySelectorAll("[data-showcase-card]")];
  return cards.map((card) => {
    const stage = card.querySelector(".showcase__stage");
    const poster = card.querySelector(".showcase__poster");
    const glyph = card.querySelector(".showcase__poster-glyph");
    const name = card.querySelector(".showcase__poster-name");
    const rect = stage?.getBoundingClientRect();
    return {
      id: card.getAttribute("data-showcase-card"),
      stage: rect ? [Math.round(rect.width), Math.round(rect.height)] : null,
      posterKind: poster ? poster.getAttribute("data-index") : null,
      glyph: glyph?.textContent ?? null,
      name: name?.textContent ?? null,
    };
  });
});
console.log("SHOWCASE", JSON.stringify(showcase, null, 1));
if (shots) await page.locator(".showcase").screenshot({ path: `${outDir}/showcase-before.png` });

/* ------------------------------------------------------------- library */
await visit("/library");
const library = await page.evaluate(() => {
  const rows = [];
  for (const media of document.querySelectorAll(".library-card__media")) {
    const demo = media.querySelector(".ddx-demo");
    if (!demo) continue;
    const m = media.getBoundingClientRect();
    const d = demo.getBoundingClientRect();
    const tiny = [...demo.querySelectorAll("*")]
      .map((node) => {
        const r = node.getBoundingClientRect();
        return { cls: node.className?.toString().slice(0, 42), w: Math.round(r.width), h: Math.round(r.height) };
      })
      .filter((entry) => entry.w === 0 || entry.h === 0)
      .slice(0, 6);
    rows.push({ media: [Math.round(m.width), Math.round(m.height)], demo: [Math.round(d.width), Math.round(d.height)], tiny });
    if (rows.length >= 4) break;
  }
  return rows;
});
console.log("LIBRARY", JSON.stringify(library, null, 1));

/* --------------------------------------------------- signature fluid orb */
await visit("/effects/lab/fluid-orb");
const lab = await page.evaluate(() => {
  const canvas = document.querySelector("canvas.signature-canvas");
  const stage = canvas?.parentElement;
  return {
    canvas: canvas ? [canvas.clientWidth, canvas.clientHeight, canvas.width, canvas.height] : null,
    stage: stage ? [Math.round(stage.clientWidth), Math.round(stage.clientHeight)] : null,
    presets: [...document.querySelectorAll("[data-preset], .sig__preset button, button")].map((b) => b.textContent?.trim()).filter(Boolean).slice(0, 24),
  };
});
console.log("FLUID_ORB", JSON.stringify(lab, null, 1));

async function canvasHash() {
  const canvas = page.locator("canvas.signature-canvas").first();
  const buffer = await canvas.screenshot();
  const { createHash } = await import("node:crypto");
  return createHash("sha1").update(buffer).digest("hex").slice(0, 12);
}
const before = await canvasHash();
const lava = page.getByRole("button", { name: /Lava/i }).first();
if (await lava.count()) {
  await lava.click();
  await page.waitForTimeout(900);
}
const after = await canvasHash();
console.log("FLUID_ORB_FRAME", JSON.stringify({ before, after, changed: before !== after }));
if (shots) await page.locator(".sig__stage, .signature-stage").first().screenshot({ path: `${outDir}/fluid-orb.png` }).catch(() => {});

console.log("ERRORS", JSON.stringify(errors));
await browser.close();
