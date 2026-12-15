#!/usr/bin/env node
/**
 * Records the 0.27 gallery flow: search recovery, Quick Look navigation and
 * creating a collection without leaving the gallery.
 *
 * The video is produced by the browser, not by a synthetic animation, and is
 * written under artifacts/recordings so it can be inspected frame by frame
 * with ffmpeg. Usage: node scripts/record-library-flow.mjs [baseUrl]
 */
import { chromium } from "@playwright/test";
import { mkdir, readdir, rename } from "node:fs/promises";
import path from "node:path";

const BASE = (process.argv[2] ?? "http://127.0.0.1:3101").replace(/\/$/, "");
const OUT = path.join(process.cwd(), "artifacts", "recordings");
const TMP = path.join(process.cwd(), "artifacts", ".video-027");

await mkdir(OUT, { recursive: true });
await mkdir(TMP, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1360, height: 860 },
  recordVideo: { dir: TMP, size: { width: 1360, height: 860 } },
});
const page = await context.newPage();
const video = page.video();

await page.goto(`${BASE}/library`);
await page.locator("html[data-library='ready']").waitFor({ timeout: 30_000 });
await page.waitForTimeout(800);

// Search recovery: a misspelling still offers a path instead of a dead end.
const search = page.getByPlaceholder(/Procurar por nome/);
await search.click();
await search.pressSequentially("figmq", { delay: 90 });
await page.waitForTimeout(1_600);
await search.pressSequentially("u", { delay: 120 });
await page.waitForTimeout(1_400);

// Clear, then open Quick Look on the first card.
await search.fill("");
await page.waitForTimeout(700);
await page.locator(".library-card__quick").first().click();
const dialog = page.locator("dialog.library-look");
await dialog.waitFor({ state: "visible" });
await page.waitForTimeout(900);

// Navigate with the keyboard, then create a collection inside the dialog.
await page.keyboard.press("ArrowRight");
await page.waitForTimeout(900);
await dialog.getByText("Coleção", { exact: true }).click();
await dialog.getByRole("textbox", { name: "Nome da nova coleção" }).fill("Exploração 0.27");
await page.waitForTimeout(500);
await dialog.getByRole("button", { name: "Criar" }).click();
await page.waitForTimeout(1_500);
await page.keyboard.press("Escape");
await page.waitForTimeout(800);

await context.close();
await browser.close();

const files = (await readdir(TMP)).filter((file) => file.endsWith(".webm"));
const target = path.join(OUT, "library-quicklook-collection-027.webm");
if (files.length === 1) {
  await rename(path.join(TMP, files[0]), target);
  console.log(path.relative(process.cwd(), target));
} else {
  console.log(`Unexpected video count: ${files.length} in ${TMP}`);
  for (const file of files) console.log(file);
}
console.log(video ? "Video handle closed" : "No video handle");
