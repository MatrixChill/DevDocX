/**
 * Measures the cost of repeated studio exploration in a real browser.
 *
 * It does not claim a frame rate from a headless GPU. It records:
 *   - JS heap after forced GC, before and after ten material/texture switches;
 *   - how many canvases stay mounted;
 *   - long tasks during the switches;
 *   - icon gallery searches and the heap after leaving the page.
 *
 * Usage: node scripts/perf-studios-035.mjs [baseUrl] [--json=path]
 */
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const baseUrl = process.argv.find((arg) => arg.startsWith("http")) ?? "http://127.0.0.1:3100";
const jsonArg = process.argv.find((arg) => arg.startsWith("--json="));
const jsonPath = jsonArg ? jsonArg.slice("--json=".length) : "artifacts/perf-studios-035.json";

const INIT = () => {
  const state = { longTasks: [] };
  window.__studioPerf = state;
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      state.longTasks.push({ start: Math.round(entry.startTime), duration: Math.round(entry.duration) });
    }
  }).observe({ type: "longtask", buffered: true });
};

async function heap(client) {
  await client.send("HeapProfiler.collectGarbage");
  const usage = await client.send("Runtime.getHeapUsage");
  return Math.round(usage.usedSize / 1024);
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.addInitScript(INIT);
  const client = await context.newCDPSession(page);
  const result = { baseUrl, measuredAt: new Date().toISOString(), pages: {} };

  console.log("materials");
  await page.goto(`${baseUrl}/design/materials`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.locator(".ms-viewport[data-webgl-ready=true]").waitFor({ timeout: 30_000 });
  await page.waitForTimeout(600);
  const materialsBefore = await heap(client);
  const materialLongStart = await page.evaluate(() => (window.__studioPerf?.longTasks.length ?? 0));
  for (let index = 0; index < 10; index += 1) {
    await page.locator(".ms-card__main").nth((index * 3 + 2) % 18).click();
    await page.waitForTimeout(260);
  }
  const materialsAfter = await heap(client);
  const materialLongTasks = await page.evaluate((start) => window.__studioPerf?.longTasks.slice(start) ?? [], materialLongStart);
  result.pages.materials = {
    heapBeforeKiB: materialsBefore,
    heapAfterKiB: materialsAfter,
    deltaKiB: materialsAfter - materialsBefore,
    canvases: await page.locator("canvas").count(),
    longTasks: materialLongTasks,
    maxLongTaskMs: Math.max(0, ...materialLongTasks.map((entry) => entry.duration)),
  };

  console.log("textures");
  await page.goto(`${baseUrl}/design/textures`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.locator(".tx-viewport[data-webgl-ready=true]").waitFor({ timeout: 30_000 });
  await page.waitForTimeout(600);
  const texturesBefore = await heap(client);
  const textureLongStart = await page.evaluate(() => (window.__studioPerf?.longTasks.length ?? 0));
  for (let index = 0; index < 10; index += 1) {
    await page.locator(".tx-card").nth((index * 2 + 1) % 13).click();
    await page.waitForTimeout(300);
  }
  const texturesAfter = await heap(client);
  const textureLongTasks = await page.evaluate((start) => window.__studioPerf?.longTasks.slice(start) ?? [], textureLongStart);
  result.pages.textures = {
    heapBeforeKiB: texturesBefore,
    heapAfterKiB: texturesAfter,
    deltaKiB: texturesAfter - texturesBefore,
    canvases: await page.locator("canvas").count(),
    longTasks: textureLongTasks,
    maxLongTaskMs: Math.max(0, ...textureLongTasks.map((entry) => entry.duration)),
  };

  console.log("icons");
  await page.goto(`${baseUrl}/design/icons`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  const iconsBefore = await heap(client);
  const search = page.getByRole("searchbox", { name: "Procurar ícones" });
  await search.fill("segurança");
  await search.press("Enter");
  await page.waitForTimeout(700);
  await search.fill("chart");
  await search.press("Enter");
  await page.waitForTimeout(700);
  const iconsAfter = await heap(client);
  result.pages.icons = {
    heapBeforeKiB: iconsBefore,
    heapAfterKiB: iconsAfter,
    deltaKiB: iconsAfter - iconsBefore,
    cards: await page.locator(".ics-card").count(),
    renderedSvgs: await page.locator(".ics-card svg").count(),
  };

  console.log("video");
  await page.goto(`${baseUrl}/video?preset=holographic-title`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForTimeout(700);
  const videoBefore = await heap(client);
  for (const preset of ["depth-transition", "animated-aurora", "hud-sequence", "ui-assembly", "liquid-logo"]) {
    await page.goto(`${baseUrl}/video?preset=${preset}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await page.waitForTimeout(320);
  }
  result.pages.video = {
    heapBeforeKiB: videoBefore,
    heapAfterKiB: await heap(client),
    canvases: await page.locator("canvas").count(),
  };

  await mkdir(dirname(jsonPath), { recursive: true });
  await writeFile(jsonPath, `${JSON.stringify(result, null, 2)}\n`);
  console.log(JSON.stringify(result, null, 2));
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
