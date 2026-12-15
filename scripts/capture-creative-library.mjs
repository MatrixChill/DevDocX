/**
 * Reproducible captures for the creative library phase.
 *
 * Run against a server with the current build:
 *   BASE_URL=http://127.0.0.1:3212 node scripts/capture-creative-library.mjs
 *
 * These are manual visual proofs, not pixel comparisons. The script only
 * touches local storage for the demo profile; it never writes to the app.
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3212";
await mkdir("artifacts", { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  locale: "pt-PT",
  reducedMotion: "reduce",
});
await context.addInitScript(() => {
  try {
    localStorage.setItem("ddx-onboarding-skip", "yes");
    localStorage.setItem("ddx-locale", "pt");
  } catch {
    /* storage can be blocked */
  }
});
const page = await context.newPage();

// 1. Search inside the universal library.
await page.goto(`${BASE}/library`, { waitUntil: "load" });
await page.locator("html[data-library='ready']").waitFor();
await page.screenshot({ path: "artifacts/library-worlds-pt.png" });
await page.getByPlaceholder("Procurar por nome, técnica ou objetivo…").fill("liquid glass");
await page.waitForTimeout(500);
await page.screenshot({ path: "artifacts/library-search-glass.png", fullPage: true });

// 2. Save one result and show the saved shelf.
const card = page.locator(".library-card").first();
await card.hover();
await card.locator(".library-save").click();
await page.goto(`${BASE}/favorites`, { waitUntil: "load" });
await page.waitForTimeout(500);
await page.screenshot({ path: "artifacts/favorites.png", fullPage: true });

// 3. The parameter laboratory.
await page.goto(`${BASE}/library/item/effect-particle-text`, { waitUntil: "load" });
await page.locator(".demo-lab").waitFor();
await page.waitForTimeout(700);
await page.screenshot({ path: "artifacts/item-lab.png" });

// 4. The video playground at 16:9.
await page.goto(`${BASE}/video`, { waitUntil: "load" });
await page.locator(".video-lab__canvas").waitFor();
await page.waitForTimeout(700);
await page.screenshot({ path: "artifacts/video-playground.png" });

// 5. The same library in English, after changing language.
await page.goto(`${BASE}/library`, { waitUntil: "load" });
await page.locator("html[data-library='ready']").waitFor();
await page.getByRole("button", { name: "EN", exact: true }).click();
await page.waitForTimeout(500);
await page.screenshot({ path: "artifacts/library-en.png" });

// 6. Mobile laboratory: controls move into tabs.
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${BASE}/library/item/effect-particle-text`, { waitUntil: "load" });
await page.locator(".demo-lab").waitFor();
await page.waitForTimeout(500);
await page.screenshot({ path: "artifacts/item-lab-mobile.png", fullPage: true });

await browser.close();
console.log("captures written to artifacts/");
