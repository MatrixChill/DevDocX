import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = "http://127.0.0.1:3101";
const OUT = "artifacts/044";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(`console: ${message.text()}`);
});

await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
const heading = await page.locator("h1").first().innerText();
console.log("H1", JSON.stringify(heading));
await page.screenshot({ path: `${OUT}/home-1440.jpeg`, type: "jpeg", quality: 70 });

// Creative Showcase: activate one demo with an explicit control.
const showcase = page.locator(".showcase");
await showcase.scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
const firstToggle = page.locator(".showcase__toggle").first();
console.log("TOGGLE_DISABLED", await firstToggle.isDisabled());
await firstToggle.click();
await page.waitForTimeout(1200);
console.log("RUNNING", await page.locator(".showcase__card.is-running").count());
console.log("ENGINES", await page.locator(".showcase__engine canvas, .showcase__engine .ddx-demo").count());
await page.screenshot({ path: `${OUT}/showcase-running-1440.jpeg`, type: "jpeg", quality: 70 });

// Essential mode: no engine may stay mounted.
await page.goto(`${BASE}/settings`, { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await page.getByRole("button", { name: "Essencial", exact: false }).first().click();
await page.waitForTimeout(400);
console.log("MODE_ATTR", await page.evaluate(() => document.documentElement.dataset.graphicsMode));
await page.screenshot({ path: `${OUT}/settings-modes-1440.jpeg`, type: "jpeg", quality: 70, fullPage: false });

await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await page.locator(".showcase").scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
console.log("ESSENTIAL_TOGGLE_DISABLED", await page.locator(".showcase__toggle").first().isDisabled());
await page.screenshot({ path: `${OUT}/showcase-essential-1440.jpeg`, type: "jpeg", quality: 70 });

// Back to automatic for the mobile pass.
await page.goto(`${BASE}/settings`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Automático", exact: false }).first().click();
await page.waitForTimeout(300);

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});
const phone = await mobile.newPage();
phone.on("pageerror", (error) => errors.push(`mobile pageerror: ${error.message}`));
phone.on("console", (message) => {
  if (message.type() === "error") errors.push(`mobile console: ${message.text()}`);
});
await phone.goto(`${BASE}/`, { waitUntil: "networkidle" });
await phone.waitForTimeout(1200);
await phone.screenshot({ path: `${OUT}/home-390.jpeg`, type: "jpeg", quality: 70 });
await phone.locator(".showcase").scrollIntoViewIfNeeded();
await phone.waitForTimeout(400);
const overflow = await phone.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
console.log("MOBILE_OVERFLOW", overflow);
await phone.screenshot({ path: `${OUT}/showcase-390.jpeg`, type: "jpeg", quality: 70 });

console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
