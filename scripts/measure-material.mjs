/**
 * Comparable Material Studio measurement: long tasks during initial load,
 * first viewport activation and one material change. Headless Chromium uses
 * software WebGL, so this is a relative before/after signal, not a GPU result.
 */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3101";
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
await page.addInitScript(() => {
  window.__longTasks = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) window.__longTasks.push({ start: entry.startTime, duration: entry.duration });
  }).observe({ type: "longtask", buffered: true });
});
const started = Date.now();
await page.goto(`${BASE}/design/materials`, { waitUntil: "networkidle" });
const initial = await page.evaluate(() => window.__longTasks.slice());
await page.locator(".ms-gallery").scrollIntoViewIfNeeded();
await page.waitForTimeout(1200);
const afterGallery = await page.evaluate(() => window.__longTasks.slice());
const activate = page.getByRole("button", { name: "Ativar viewport 3D" });
if (await activate.count()) await activate.click();
await page.waitForTimeout(2500);
const afterActivation = await page.evaluate(() => window.__longTasks.slice());
await page.locator(".ms-card__main").nth(1).click();
await page.waitForTimeout(1500);
const afterChange = await page.evaluate(() => window.__longTasks.slice());
const heap = await page.evaluate(() => (performance).memory?.usedJSHeapSize ?? null);
const tbt = (tasks) => tasks.reduce((total, task) => total + Math.max(0, task.duration - 50), 0);
console.log(JSON.stringify({
  elapsedMs: Date.now() - started,
  initial: { tasks: initial.length, tbtMs: Math.round(tbt(initial)), maxMs: Math.round(Math.max(0, ...initial.map((task) => task.duration))) },
  afterGallery: { tasks: afterGallery.length, tbtMs: Math.round(tbt(afterGallery)), maxMs: Math.round(Math.max(0, ...afterGallery.map((task) => task.duration))) },
  afterActivation: { tasks: afterActivation.length, tbtMs: Math.round(tbt(afterActivation)), maxMs: Math.round(Math.max(0, ...afterActivation.map((task) => task.duration))) },
  afterChange: { tasks: afterChange.length, tbtMs: Math.round(tbt(afterChange)), maxMs: Math.round(Math.max(0, ...afterChange.map((task) => task.duration))) },
  heap,
}, null, 2));
await browser.close();
