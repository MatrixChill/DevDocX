/**
 * Records one short review clip: Matrix Dark -> Matrix Light -> English.
 *
 * Requires the dev server on 127.0.0.1:3000. The video is written to
 * artifacts/proof/review-theme-language.webm; it is evidence for a human
 * review, not a visual-regression baseline.
 */
import { chromium } from "@playwright/test";
import { mkdirSync, renameSync } from "node:fs";
import { join } from "node:path";

const output = "artifacts/proof/review-theme-language.webm";
const rawDir = "artifacts/proof/video";
mkdirSync(rawDir, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: rawDir, size: { width: 1440, height: 900 } },
});
const page = await context.newPage();
await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

await page.getByRole("button", { name: /Tema: Matrix Dark/ }).click();
await page.waitForTimeout(2200);
const theme = await page.evaluate(() => document.documentElement.dataset.theme);
if (theme !== "paper") throw new Error(`theme did not switch: ${theme}`);

await page.locator('.locale-toggle button[lang="en"]').first().click();
await page.waitForTimeout(1800);
const lang = await page.locator("html").getAttribute("lang");
if (lang !== "en") throw new Error(`language did not switch: ${lang}`);

await page.goto("http://127.0.0.1:3000/explore", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
const light = await page.evaluate(() => document.documentElement.dataset.theme);
if (light !== "paper") throw new Error(`theme did not persist across navigation: ${light}`);

const video = page.video();
await context.close();
if (video) renameSync(await video.path(), join(process.cwd(), output));
await browser.close();
console.log(output);
