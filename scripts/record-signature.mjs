/**
 * Records a normal-speed walkthrough of the Signature Lab.
 *
 * Requires a production server on 127.0.0.1:3005. The WebM is review evidence,
 * not a visual-regression baseline: it shows the gallery, a palette change, a
 * saved preset, comparison, and each demonstration with motion enabled.
 */
import { chromium } from "@playwright/test";
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3005";
const output = "artifacts/proof/signature-lab.webm";
const rawDir = "artifacts/proof/video-signature";
mkdirSync(rawDir, { recursive: true });
mkdirSync("artifacts/proof/captures", { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "no-preference",
  recordVideo: { dir: rawDir, size: { width: 1440, height: 900 } },
});
const page = await context.newPage();

async function hold(ms) {
  await page.waitForTimeout(ms);
}

await page.goto(`${base}/effects/lab`, { waitUntil: "load" });
await page.locator(".sig-card").first().waitFor({ timeout: 20_000 });
await hold(1600);
await page.mouse.move(500, 420);
await hold(900);
await page.locator(".sig-card__visual").first().click();
await page.locator(".sig__stage canvas").first().waitFor({ timeout: 20_000 });
await hold(2200);

const canvas = page.locator(".sig__stage canvas").first();
const box = await canvas.boundingBox();
if (!box || box.width < 400 || box.height < 250) {
  throw new Error(`stage too small: ${JSON.stringify(box)}`);
}
await page.mouse.move(box.x + box.width * 0.35, box.y + box.height * 0.45);
await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.55, { steps: 24 });
await hold(1200);

await page.locator('button[title="Brasa"]').click();
await hold(1600);
await page.getByRole("button", { name: /Comparar A\/B/ }).click();
await hold(1800);
await page.getByRole("button", { name: /Fechar A\/B/ }).click();
await hold(700);

const presetName = "Review orb";
await page.getByPlaceholder("Nome do preset").fill(presetName);
await page.getByRole("button", { name: /Guardar preset/ }).click();
await hold(1400);

const saved = await page.evaluate(() => localStorage.getItem("ddx-signature-presets-v1"));
if (!saved || !saved.includes(presetName)) throw new Error("preset was not persisted");

await page.screenshot({ path: "artifacts/proof/captures/signature-fluid-orb-custom.png" });

const demos = [
  "glass-orb",
  "particle-morph",
  "interactive-fluid",
  "kinetic-type",
  "holo-material",
  "page-transition",
  "magnetic-interface",
  "procedural-3d",
  "cinematic-motion",
];
for (const slug of demos) {
  await page.goto(`${base}/effects/lab/${slug}`, { waitUntil: "load" });
  await page.locator(".sig__stage").first().waitFor({ timeout: 20_000 });
  await hold(1900);
}

await page.goto(`${base}/effects/lab`, { waitUntil: "load" });
await page.locator("#sig-search").fill("orb");
await hold(1400);
await page.locator("#sig-search").fill("");
await page.getByRole("button", { name: /Quero um orb tridimensional/ }).click();
await hold(1200);

const video = page.video();
await context.close();
if (video) renameSync(await video.path(), join(process.cwd(), output));
await browser.close();
writeFileSync(
  "artifacts/proof/signature-lab.json",
  JSON.stringify({ output, presetName, demos, recordedAt: new Date().toISOString() }, null, 2),
);
console.log(output);
