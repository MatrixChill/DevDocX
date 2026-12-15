/**
 * Evidence for the content expansion: the purpose gallery, the coverage audit
 * and three material effects, recorded in a real browser. Run against a local
 * server, for example:
 *
 *   DDX_BASE=http://127.0.0.1:3101 node scripts/capture-expansion.mjs
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.env.DDX_BASE ?? "http://127.0.0.1:3000";
await mkdir("artifacts/recordings", { recursive: true });

const browser = await chromium.launch();

async function record(name, steps) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir: "artifacts/recordings", size: { width: 1280, height: 800 } },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  try {
    await steps(page);
  } finally {
    const video = page.video();
    await context.close();
    await video?.saveAs(`artifacts/recordings/${name}.webm`);
  }
}

await record("library-purposes-desktop", async (page) => {
  await page.goto(`${base}/library/inspiration`, { waitUntil: "domcontentloaded" });
  await page.locator(".reference-gallery").waitFor();
  await page.locator(".reference-gallery").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({ path: "artifacts/expansion-gallery-all.png" });

  const glass = page.locator(".reference-gallery__chips button", { hasText: "Liquid Glass" }).first();
  if (await glass.count()) {
    await glass.click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: "artifacts/expansion-gallery-glass.png" });
  }
  const all = page.locator(".reference-gallery__chips button", { hasText: "Todas" }).first();
  if (await all.count()) {
    await all.click();
    await page.waitForTimeout(400);
  }
  const more = page.locator(".reference-gallery__more button").first();
  if (await more.count()) {
    await more.click().catch(() => undefined);
    await page.waitForTimeout(600);
  }
  await page.mouse.wheel(0, 760);
  await page.waitForTimeout(1200);
});

await record("effects-materials-desktop", async (page) => {
  await page.goto(`${base}/effects/halftone`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: "artifacts/expansion-effect-halftone.png" });
  await page.goto(`${base}/effects/prism`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: "artifacts/expansion-effect-prism.png" });
  await page.goto(`${base}/effects/ascii`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: "artifacts/expansion-effect-ascii.png" });
});

await record("library-coverage-desktop", async (page) => {
  await page.goto(`${base}/library/coverage`, { waitUntil: "domcontentloaded" });
  await page.locator(".coverage-stats").waitFor();
  await page.waitForTimeout(700);
  await page.screenshot({ path: "artifacts/expansion-coverage.png" });
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(1100);
});

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const page = await mobile.newPage();
await page.goto(`${base}/library/inspiration`, { waitUntil: "domcontentloaded" });
await page.locator(".reference-gallery").waitFor();
await page.locator(".reference-gallery").scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
await page.screenshot({ path: "artifacts/expansion-gallery-mobile.png" });
await mobile.close();

await browser.close();
console.log("captured expansion evidence in artifacts/");
