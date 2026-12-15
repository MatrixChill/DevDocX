/**
 * Captures the four WebGL stages after the orb framing fix.
 * Requires the production server on 127.0.0.1:3005.
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3005";
mkdirSync("artifacts/proof/captures", { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "no-preference",
});
const page = await context.newPage();
for (const slug of ["fluid-orb", "glass-orb", "holo-material", "procedural-3d"]) {
  await page.goto(`${base}/effects/lab/${slug}`, { waitUntil: "load" });
  await page.locator(".sig__stage canvas").first().waitFor({ timeout: 20_000 });
  await page.waitForTimeout(1800);
  await page.locator(".sig__stage").screenshot({ path: `artifacts/proof/captures/signature-${slug}.png` });
}
await browser.close();
console.log("captured");
