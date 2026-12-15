import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = "http://127.0.0.1:3101";
const OUT = "artifacts/045";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(`console: ${message.text()}`);
});

// Build My Project: idea → technologies → plan.
await page.goto(`${BASE}/build`, { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/build-idea-1440.jpeg`, type: "jpeg", quality: 70 });

await page.locator("#idea").fill("Quero criar um antivírus defensivo para Windows");
await page.getByRole("button", { name: "Continuar" }).click();
await page.getByRole("button", { name: "Criar plano" }).click();
await page.getByText("YARA", { exact: true }).first().waitFor({ timeout: 15000 });
console.log("TECH_ROWS", await page.getByRole("checkbox").count());
await page.screenshot({ path: `${OUT}/build-technologies-1440.jpeg`, type: "jpeg", quality: 70 });

await page.getByRole("button", { name: "Rever plano" }).click();
await page.getByRole("heading", { name: /Antivírus defensivo/ }).first().waitFor();
await page.screenshot({ path: `${OUT}/build-plan-1440.jpeg`, type: "jpeg", quality: 70, fullPage: false });

// Resource passport on a real record.
await page.goto(`${BASE}/resources/yara`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
const passport = await page.getByText("Passaporte prático").count();
console.log("PASSPORT", passport);
await page.getByText("Passaporte prático").scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT}/passport-yara-1440.jpeg`, type: "jpeg", quality: 70 });

// Preferences: repeat the tour.
await page.goto(`${BASE}/settings`, { waitUntil: "networkidle" });
await page.waitForTimeout(400);
console.log("TOUR_BUTTON", await page.getByRole("button", { name: /Repetir tutorial guiado/ }).count());
await page.screenshot({ path: `${OUT}/settings-tour-1440.jpeg`, type: "jpeg", quality: 70 });

await page.getByRole("button", { name: /Repetir tutorial guiado/ }).click();
await page.getByText("Escolhe o que queres criar").waitFor({ timeout: 10000 });
await page.waitForTimeout(700);
console.log("TOUR_STEP", await page.getByText("1/9").count());
await page.screenshot({ path: `${OUT}/tour-step-1-1440.jpeg`, type: "jpeg", quality: 70 });

// Mobile: welcome card on a clean browser profile.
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
await phone.waitForTimeout(1800);
const welcomeVisible = await phone.getByText("Queres um tutorial curto pela interface real?").count();
console.log("WELCOME_VISIBLE", welcomeVisible);
console.log("MOBILE_OVERFLOW", await phone.evaluate(() => document.documentElement.scrollWidth - window.innerWidth));
await phone.screenshot({ path: `${OUT}/welcome-390.jpeg`, type: "jpeg", quality: 70 });

await phone.getByRole("button", { name: "Iniciar tutorial guiado" }).click();
await phone.waitForTimeout(900);
await phone.screenshot({ path: `${OUT}/tour-step-1-390.jpeg`, type: "jpeg", quality: 70 });

// Customisation: the tour must not block the page underneath.
const blocked = await phone.evaluate(() => {
  const scrim = document.querySelector(".pointer-events-none.fixed.inset-0");
  return scrim ? getComputedStyle(scrim).pointerEvents : "missing";
});
console.log("SCRIM_POINTER_EVENTS", blocked);

console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
