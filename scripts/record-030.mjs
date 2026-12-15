#!/usr/bin/env node
/** Records the 0.30 flow: 3D gallery, SDKs, services, idea import and a real API request. */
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

await page.goto(`${BASE}/library/3d`, { waitUntil: "load" });
await page.waitForTimeout(1500);
await page.locator(".library-card").first().scrollIntoViewIfNeeded();
await page.waitForTimeout(1600);
await page.locator(".library-card").first().locator("a").click();
await page.waitForTimeout(1600);
await page.goBack();

await page.goto(`${BASE}/sdks`, { waitUntil: "load" });
await page.waitForTimeout(1000);
await page.getByRole("link", { name: "Python", exact: true }).first().click();
await page.waitForTimeout(1500);

await page.goto(`${BASE}/services?self=1`, { waitUntil: "load" });
await page.waitForTimeout(1400);

await page.goto(`${BASE}/ideas/weather-dashboard`, { waitUntil: "load" });
await page.waitForTimeout(1200);
await page.getByRole("button", { name: /Criar no Workspace/ }).click();
await page.waitForTimeout(1800);
await page.goBack();

await page.goto(`${BASE}/apis/playground?endpoint=wikipedia-summary`, { waitUntil: "load" });
await page.waitForTimeout(1200);
await page.getByRole("button", { name: /Enviar pedido/ }).click();
await page.getByText(/HTTP 2\d\d/).waitFor({ timeout: 15_000 });
await page.waitForTimeout(1500);

const video = page.video();
await page.close();
const target = `${OUT}/devdocx-030-3d-sdks-services-ideas-api.webm`;
await video.saveAs(target);
await context.close();
await browser.close();
console.log(`Saved ${target}`);
