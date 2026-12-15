import { chromium } from "playwright";
import { mkdir, rename } from "node:fs/promises";

const OUT = "artifacts/recordings";
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: OUT, size: { width: 1280, height: 800 } },
});
const page = await context.newPage();
const step = async (label) => console.log(label);
const pause = (ms) => page.waitForTimeout(ms);

await step("icons");
await page.goto("http://127.0.0.1:3100/design/icons?set=simple-icons&q=github", { waitUntil: "domcontentloaded" });
await pause(1200);
const search = page.getByRole("searchbox", { name: "Procurar ícones" });
await search.fill("segurança");
await search.press("Enter");
await pause(900);
const size = page.locator(".ics-controls .ics-field").filter({ hasText: "Tamanho" }).locator("input");
await size.fill("96");
await page.locator(".ics-controls input[type=color]").fill("#ff3366");
await pause(800);
await page.locator(".ics-gallery").scrollIntoViewIfNeeded();
await pause(800);

await step("materials");
await page.goto("http://127.0.0.1:3100/design/materials?material=liquid-glass", { waitUntil: "domcontentloaded" });
await page.locator(".ms-viewport[data-webgl-ready=true]").waitFor({ timeout: 30_000 });
await pause(800);
await page.locator(".ms-field").filter({ hasText: "Rugosidade" }).locator("input").fill("0.4");
await page.getByRole("button", { name: "Cubo" }).click();
await pause(900);

await step("textures");
await page.goto("http://127.0.0.1:3100/design/textures?texture=marble-vein", { waitUntil: "domcontentloaded" });
await page.locator(".tx-viewport[data-webgl-ready=true]").waitFor({ timeout: 30_000 });
await pause(600);
await page.locator(".tx-field").filter({ hasText: "Repetição" }).locator("input").fill("5");
await page.getByRole("tab", { name: "Normal" }).click();
await pause(900);

await step("motion");
await page.goto("http://127.0.0.1:3100/video?preset=holographic-title", { waitUntil: "domcontentloaded" });
await pause(700);
await page.getByRole("button", { name: "Reproduzir" }).first().click();
await pause(2600);

await step("board");
await page.evaluate(() => {
  const now = new Date().toISOString();
  const refs = ["font:fraunces", "icon:lucide-house", "material:liquid-glass", "texture:oak", "video:holographic-title"].map((ref) => ({ ref, addedAt: now }));
  localStorage.setItem("ddx-saved-v1", JSON.stringify({
    version: 1,
    items: refs,
    collections: [{ id: "c-recording", name: "Aurora board", items: refs.map((entry) => entry.ref), note: "Identity with real values.", tags: ["aurora"], createdAt: now, updatedAt: now }],
  }));
});
await page.goto("http://127.0.0.1:3100/favorites", { waitUntil: "domcontentloaded" });
await pause(700);
await page.getByRole("button", { name: /Aurora board/ }).click();
await pause(500);
await page.locator(".saved-board").scrollIntoViewIfNeeded();
const download = page.waitForEvent("download");
await page.getByRole("button", { name: "Tokens JSON" }).click();
const file = await download;
await page.waitForTimeout(300);
console.log("download", file.suggestedFilename());
await pause(1200);

await context.close();
const video = page.video();
const raw = video ? await video.path() : "";
if (raw) await rename(raw, `${OUT}/studios-035-flow.webm`);
console.log("video", raw);
await browser.close();
