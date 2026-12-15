/**
 * Captures the Signature Lab's beginner, quality and export panels so their
 * layout can be inspected at real desktop and phone widths.
 * Requires a production server; BASE_URL defaults to 3010.
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3010";
mkdirSync("artifacts/proof/captures", { recursive: true });
const browser = await chromium.launch();

const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: "no-preference" });
const page = await desktop.newPage();
await page.goto(`${base}/effects/lab/fluid-orb`, { waitUntil: "load" });
await page.locator(".sig__quality-current").waitFor({ timeout: 20_000 });
await page.waitForTimeout(2200);
await page.screenshot({ path: "artifacts/proof/captures/lab-ui-desktop.png", fullPage: true });
await page.locator(".sig__plain").screenshot({ path: "artifacts/proof/captures/lab-ui-beginner.png" });
await page.locator(".sig__quality").screenshot({ path: "artifacts/proof/captures/lab-ui-quality.png" });
const exportPanel = page.locator("section", { has: page.getByRole("heading", { name: "Exportar" }) });
await exportPanel.screenshot({ path: "artifacts/proof/captures/lab-ui-export.png" });
await desktop.close();

const phone = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
  reducedMotion: "no-preference",
});
const phonePage = await phone.newPage();
await phonePage.goto(`${base}/effects/lab/fluid-orb`, { waitUntil: "load" });
await phonePage.locator(".sig__quality-current").waitFor({ timeout: 20_000 });
await phonePage.waitForTimeout(1800);
await phonePage.screenshot({ path: "artifacts/proof/captures/lab-ui-mobile.png", fullPage: true });
await phone.close();

const gallery = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const galleryPage = await gallery.newPage();
await galleryPage.goto(`${base}/effects/lab`, { waitUntil: "load" });
await galleryPage.locator(".sig-card").first().waitFor({ timeout: 20_000 });
await galleryPage.waitForTimeout(1200);
await galleryPage.screenshot({ path: "artifacts/proof/captures/lab-gallery-starters.png", fullPage: false });
await gallery.close();

await browser.close();
console.log("captured");
