/**
 * Motion evidence, not a performance benchmark.
 *
 * Records two real navigations (home → Effect Atlas → effect detail) and
 * captures the click-origin veil mid-flight. A second context with reduced
 * motion proves the veil and ambient canvas are absent.
 */
import { chromium } from "@playwright/test";
import { mkdir, rename, rm } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3101";
const SHOTS = "docs/screenshots/pass-1.1";
const VIDEOS = "docs/recordings/pass-1.1";
await mkdir(SHOTS, { recursive: true });
await mkdir(VIDEOS, { recursive: true });

const browser = await chromium.launch();
const errors = [];

const context = await browser.newContext({
  viewport: { width: 1280, height: 820 },
  recordVideo: { dir: VIDEOS, size: { width: 1280, height: 820 } },
});
const page = await context.newPage();
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
await page.addInitScript(() => {
  try {
    localStorage.setItem("ddx-onboarding-skip", "yes");
  } catch {
    /* ignore */
  }
});

await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.waitForTimeout(1100);
await page.getByRole("link", { name: "Effect Atlas" }).first().click();
await page.waitForURL("**/effects");
await page.waitForTimeout(900);
await page.getByRole("link", { name: "Liquid Glass" }).first().click();
await page.waitForURL("**/effects/liquid-glass");
await page.waitForTimeout(1000);
await page.screenshot({ path: `${SHOTS}/effect-detail-1280.png` });
await page.close();
await context.close();
const video = await page.video()?.path();
if (video) {
  const target = `${VIDEOS}/navegacao-e-veil.webm`;
  await rm(target, { force: true });
  await rename(video, target);
  console.log("video", target);
}

// Mid-flight veil, captured without waiting for the navigation.
const midContext = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const mid = await midContext.newPage();
await mid.addInitScript(() => {
  try {
    localStorage.setItem("ddx-onboarding-skip", "yes");
  } catch {
    /* ignore */
  }
});
await mid.goto(`${BASE}/`, { waitUntil: "networkidle" });
await mid.waitForTimeout(800);
await mid.evaluate(() => {
  const anchor = [...document.querySelectorAll("a")].find((a) => a.getAttribute("href") === "/effects");
  anchor?.click();
});
await mid.waitForTimeout(120);
const veilCount = await mid.locator(".route-veil").count();
await mid.screenshot({ path: `${SHOTS}/route-veil-mid-1280.png` });
console.log("veil at 120ms", veilCount);
await midContext.close();

// Reduced motion: no veil, no ambient canvas.
const reducedContext = await browser.newContext({
  viewport: { width: 1280, height: 820 },
  reducedMotion: "reduce",
});
const reduced = await reducedContext.newPage();
await reduced.addInitScript(() => {
  try {
    localStorage.setItem("ddx-onboarding-skip", "yes");
  } catch {
    /* ignore */
  }
});
await reduced.goto(`${BASE}/`, { waitUntil: "networkidle" });
const canvas = await reduced.locator("canvas.digital-rain").count();
await reduced.evaluate(() => {
  const anchor = [...document.querySelectorAll("a")].find((a) => a.getAttribute("href") === "/effects");
  anchor?.click();
});
await reduced.waitForTimeout(120);
const reducedVeil = await reduced.locator(".route-veil").count();
console.log("reduced motion: canvas", canvas, "veil", reducedVeil);
await reduced.screenshot({ path: `${SHOTS}/reduced-motion-effects-1280.png` });
await reducedContext.close();
await browser.close();

console.log("console errors", errors.length);
if (errors.length) console.log(errors.slice(0, 5));
if (canvas !== 0 || reducedVeil !== 0) process.exitCode = 1;
