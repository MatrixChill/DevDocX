/**
 * Final visual proofs for the consolidation phase.
 *
 * Run against a production build:
 *   BASE_URL=http://127.0.0.1:3010 node scripts/final-proof.mjs
 *
 * Captures the main pages in PT and EN, at desktop and mobile widths, plus a
 * real normal-speed navigation for transition review. Screenshots are evidence
 * of this run; they are not pixel comparisons or a substitute for a human
 * review. The script only writes artifact files.
 */
import { chromium } from "@playwright/test";
import { mkdir, rename, rm } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3010";
const OUT = "artifacts/final";

await mkdir(OUT, { recursive: true });

const PAGES = [
  { path: "/", name: "home", fullPage: false },
  { path: "/design", name: "design", fullPage: false },
  { path: "/library", name: "library", fullPage: false },
  { path: "/prompts", name: "prompts", fullPage: false },
  { path: "/tutorials", name: "tutorials", fullPage: false },
  { path: "/effects", name: "effects", fullPage: false },
  { path: "/video", name: "video", fullPage: false },
];

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

const browser = await chromium.launch();

for (const locale of ["pt", "en"]) {
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      locale: locale === "en" ? "en-GB" : "pt-PT",
      reducedMotion: "reduce",
    });
    await context.addCookies([{ name: "ddx-locale", value: locale, url: BASE }]);
    await context.addInitScript((lang) => {
      try {
        localStorage.setItem("ddx-onboarding-skip", "yes");
        localStorage.setItem("ddx-locale", lang);
      } catch {
        /* storage can be blocked */
      }
    }, locale);

    const page = await context.newPage();
    for (const target of PAGES) {
      await page.goto(`${BASE}${target.path}`, { waitUntil: "load", timeout: 60_000 });
      await page.locator("html[data-hydrated='true']").waitFor({ timeout: 30_000 }).catch(() => {});
      await page.waitForTimeout(700);
      await page.screenshot({
        path: `${OUT}/${target.name}-${locale}-${viewport.name}.png`,
        fullPage: target.fullPage,
      });
    }
    await context.close();
    console.log(`captured ${locale} ${viewport.name}`);
  }
}

// One real navigation at normal speed, motion enabled and full effects.
const motionContext = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: `${OUT}/video`, size: { width: 1280, height: 800 } },
});
await motionContext.addInitScript(() => {
  try {
    localStorage.setItem("ddx-onboarding-skip", "yes");
    localStorage.setItem("ddx-locale", "pt");
  } catch {
    /* ignore */
  }
});
const motion = await motionContext.newPage();
await motion.goto(`${BASE}/`, { waitUntil: "load", timeout: 60_000 });
await motion.evaluate(() => {
  document.documentElement.dataset.effects = "full";
});
await motion.waitForTimeout(900);
await motion.getByRole("link", { name: "Effect Atlas" }).first().click();
await motion.waitForURL("**/effects", { timeout: 30_000 });
await motion.waitForTimeout(1200);
await motion.getByRole("link", { name: "Liquid Glass" }).first().click();
await motion.waitForURL("**/effects/liquid-glass", { timeout: 30_000 });
await motion.waitForTimeout(1400);
await motion.close();
await motionContext.close();

const recorded = await motion.video()?.path();
if (recorded) {
  const target = `${OUT}/transition-normal.webm`;
  await rm(target, { force: true });
  await rename(recorded, target);
  console.log("video", target);
}

await browser.close();
console.log("captures written to", OUT);
