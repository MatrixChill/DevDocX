/**
 * Final visual evidence for the creative overhaul.
 *
 * This is a presentation check, not a benchmark: it records real production
 * navigations with motion enabled and captures the transition mid-flight.
 */
import { chromium } from "@playwright/test";
import { copyFile, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3102";
const OUT = "docs/recordings/creative-overhaul";
const VIDEO_DIR = join(tmpdir(), "ddx-creative-video");
await mkdir(OUT, { recursive: true });
await mkdir(VIDEO_DIR, { recursive: true });

const browser = await chromium.launch();
const errors = [];

async function pageFor(width = 1440, height = 900) {
  const context = await browser.newContext({
    viewport: { width, height },
    recordVideo: { dir: VIDEO_DIR, size: { width, height } },
  });
  await context.addInitScript(() => {
    try {
      localStorage.setItem("ddx-onboarding-skip", "yes");
    } catch {
      /* ignore */
    }
  });
  const page = await context.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return { context, page };
}

async function finish(context, page, name) {
  await page.close();
  await context.close();
  const video = await page.video()?.path();
  if (!video) return;
  const target = `${OUT}/${name}.webm`;
  await rm(target, { force: true });
  // The video directory is on the system temp volume; copy across drives.
  await copyFile(video, target);
  await rm(video, { force: true });
  console.log("video", target);
}

// 1. Home, identity and mouse-reactive spatial environment.
{
  const { context, page } = await pageFor();
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/final-home-1440.png` });
  console.log("focus", await page.evaluate(() => ({
    tag: document.activeElement?.tagName,
    outline: document.querySelector("h1") ? getComputedStyle(document.querySelector("h1")).outlineStyle : null,
  })));
  for (let i = 0; i < 4; i += 1) {
    await page.mouse.move(420 + i * 180, 380 + i * 40, { steps: 12 });
    await page.waitForTimeout(900);
  }
  await page.getByRole("heading", { level: 2, name: /Ferramentas com uma razão/ }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await finish(context, page, "01-home-entry-and-spatial-parallax");
}

// 2. Section change mid-flight: home -> Design -> Effect Atlas.
{
  const { context, page } = await pageFor();
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.locator('.app-rail a[href="/design"]').click();
  await page.waitForTimeout(130);
  await page.screenshot({ path: `${OUT}/final-section-wipe-mid-1440.png` });
  await page.waitForURL("**/design");
  await page.waitForTimeout(1200);
  await page.getByRole("link", { name: /Abrir o atlas/ }).click();
  await page.waitForURL("**/effects");
  await page.waitForTimeout(700);
  await page.getByRole("link", { name: "Motion Playground" }).first().click();
  await page.waitForURL("**/effects/playground");
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/final-playground-1440.png` });
  await finish(context, page, "02-section-change-and-playground");
}

// 3. Card -> detail shared morph -> exact return.
{
  const { context, page } = await pageFor();
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  const card = page.locator(".home-bento a.home-feature").first();
  await card.click();
  await page.waitForTimeout(145);
  await page.screenshot({ path: `${OUT}/final-resource-morph-mid-1440.png` });
  await page.waitForURL("**/resources/**");
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/final-resource-1440.png` });
  await page.getByRole("link", { name: "Voltar ao catálogo" }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/final-home-return-1440.png` });
  await finish(context, page, "03-resource-morph-and-return");
}

// 4. Search preview -> Figma, closed inside the same transition.
{
  const { context, page } = await pageFor();
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.keyboard.press("Control+K");
  await page.getByRole("textbox", { name: "Pesquisar", exact: true }).fill("figma");
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/final-palette-preview-1440.png` });
  await page.getByRole("dialog", { name: "Pesquisa universal" }).locator(".palette-preview").getByRole("link", { name: "Abrir ficha" }).click();
  await page.waitForURL("**/resources/figma");
  await page.waitForTimeout(1100);
  await finish(context, page, "04-search-preview-to-result");
}

// 5. Mobile: own bottom navigation and bottom sheet.
{
  const { context, page } = await pageFor(390, 844);
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/final-home-390.png` });
  await page.getByRole("button", { name: "Mais áreas" }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/final-mobile-sheet-390.png` });
  await page.getByRole("dialog", { name: "Menu do DevDocX" }).getByRole("link", { name: "Tutoriais e percursos" }).click();
  await page.waitForURL("**/tutorials");
  await page.waitForTimeout(1000);
  await finish(context, page, "05-mobile-navigation");
}

// 6. Three graphics levels, same content.
for (const [key, label] of [
  ["full", "full"],
  ["balanced", "balanced"],
  ["reduced", "reduced"],
]) {
  const { context, page } = await pageFor();
  await page.addInitScript((level) => {
    try {
      localStorage.setItem("ddx-preferences", JSON.stringify({ quality: level }));
    } catch {
      /* ignore */
    }
  }, key);
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/final-quality-${label}-1440.png` });
  console.log("quality", label, await page.evaluate(() => ({
    quality: document.documentElement.dataset.quality,
    canvas: document.querySelectorAll("canvas.spatial-canvas").length,
  })));
  await finish(context, page, `06-quality-${label}`);
}

await browser.close();
console.log("console errors", errors.length);
if (errors.length) console.log(errors.slice(0, 5));
