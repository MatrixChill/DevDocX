/**
 * Produces and validates the two real exports the interface offers.
 * Saves the files under artifacts/proof/exports and prints their measured
 * dimensions, duration and size. Requires a production server on BASE_URL.
 */
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseWebmMetadata } from "../lib/webm.ts";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3010";
mkdirSync("artifacts/proof/exports", { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
await page.goto(`${base}/effects/lab/fluid-orb`, { waitUntil: "load" });
await page.locator(".sig__quality-current").waitFor({ timeout: 20_000 });
await page.locator(".sig__quality-current").filter({ hasNotText: "—" }).waitFor();

const sizeSelect = page.locator(".sig__export-grid select").first();
const durationSelect = page.locator(".sig__export-grid select").nth(1);

await sizeSelect.selectOption("720p");
await durationSelect.selectOption("3s");
const webmPromise = page.waitForEvent("download", { timeout: 30_000 });
await page.getByRole("button", { name: /^WebM$/ }).click();
const webmDownload = await webmPromise;
const webmPath = "artifacts/proof/exports/lab-fluid-orb-720p.webm";
await webmDownload.saveAs(webmPath);
const webm = readFileSync(webmPath);
const meta = parseWebmMetadata(webm.buffer.slice(webm.byteOffset, webm.byteOffset + webm.byteLength));

await sizeSelect.selectOption("1080p");
const pngPromise = page.waitForEvent("download", { timeout: 20_000 });
await page.getByRole("button", { name: /^PNG$/ }).click();
const pngDownload = await pngPromise;
const pngPath = "artifacts/proof/exports/lab-fluid-orb-1080p.png";
await pngDownload.saveAs(pngPath);
const png = readFileSync(pngPath);

const result = {
  webm: {
    path: webmPath,
    bytes: webm.byteLength,
    width: meta?.width ?? null,
    height: meta?.height ?? null,
    seconds: meta ? Math.round(meta.duration * 100) / 100 : null,
    durationKnown: meta?.durationKnown ?? false,
  },
  png: {
    path: pngPath,
    bytes: png.byteLength,
    width: png.readUInt32BE(16),
    height: png.readUInt32BE(20),
    signature: png.subarray(0, 8).toString("hex"),
  },
};
writeFileSync("artifacts/proof/exports/lab-export-report.json", JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
await browser.close();
