#!/usr/bin/env node
/**
 * Records the 0.29 surfaces that changed: authentic captures in the gallery,
 * the API Playground sending a real request, and the communities directory.
 */
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3102";
const OUT = "artifacts/recordings";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: OUT, size: { width: 1280, height: 800 } },
});
const page = await context.newPage();

await page.goto(`${BASE}/library?sub=portfolio`, { waitUntil: "load" });
await page.waitForTimeout(1500);
await page.locator(".library-card").first().scrollIntoViewIfNeeded();
await page.waitForTimeout(1800);
await page.locator(".library-card").nth(1).scrollIntoViewIfNeeded();
await page.waitForTimeout(1400);
await page.getByRole("button", { name: /Pré-visualizar|Preview/ }).first().click().catch(() => {});
await page.waitForTimeout(1800);
await page.keyboard.press("Escape");

await page.goto(`${BASE}/apis/playground?endpoint=open-meteo-forecast`, { waitUntil: "load" });
await page.waitForTimeout(1200);
await page.getByRole("button", { name: /Enviar pedido|Send request/ }).click();
await page.getByText(/HTTP 2\d\d/).waitFor({ timeout: 15_000 });
await page.waitForTimeout(1800);

await page.goto(`${BASE}/communities`, { waitUntil: "load" });
await page.waitForTimeout(1400);
await page.locator(".badge").filter({ hasText: /Cibersegurança|Cybersecurity/ }).first().click().catch(() => {});
await page.waitForTimeout(1800);

const video = page.video();
await page.close();
const target = `${OUT}/devdocx-029-preview-api-communities.webm`;
await video.saveAs(target);
await context.close();
await browser.close();
console.log(`Saved ${target}`);
