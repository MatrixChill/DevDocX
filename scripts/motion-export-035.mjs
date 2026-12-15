import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

await mkdir("artifacts/studio-035/exports", { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await context.newPage();
await page.goto("http://127.0.0.1:3100/video?preset=holographic-title", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(800);
const download = page.waitForEvent("download", { timeout: 30_000 });
await page.getByRole("button", { name: "WebM" }).click();
const file = await download;
await file.saveAs("artifacts/studio-035/exports/holographic-title.webm");
console.log("saved", file.suggestedFilename());
await page.waitForTimeout(500);
console.log("status", await page.locator(".video-lab__status").innerText().catch(() => "none"));
await browser.close();
