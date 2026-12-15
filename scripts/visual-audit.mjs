/**
 * Visual audit: full-page screenshots + a few real metrics.
 * Run with: node scripts/visual-audit.mjs
 * Requires the dev server on http://127.0.0.1:3000.
 */
import { chromium, firefox, webkit } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const WIDTHS = [320, 375, 390, 430, 768, 1024, 1440, 1920];
const PAGES = [
  { path: "/", name: "home" },
  { path: "/explore", name: "explore" },
  { path: "/tutorials", name: "tutorials" },
  { path: "/tutorials/primeira-semana", name: "trail" },
  { path: "/assistant", name: "assistant" },
  { path: "/design", name: "design" },
  { path: "/prompts", name: "prompts" },
  { path: "/prompts/studio", name: "studio" },
  { path: "/glossary", name: "glossary" },
  { path: "/start", name: "start" },
  { path: "/settings", name: "settings" },
];

const OUT = "docs/screenshots";
await mkdir(OUT, { recursive: true });
await mkdir("docs/visual-audit", { recursive: true });

const report = { generatedAt: new Date().toISOString(), pages: [], engines: [] };

const browser = await chromium.launch();
for (const target of PAGES) {
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      viewport: { width, height: width < 768 ? 812 : 900 },
      reducedMotion: "no-preference",
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.__lcp = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.__lcp = Math.round(entry.startTime);
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto(`${BASE}${target.path}`, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    // Onboarding would cover the home page; dismiss it for a clean capture.
    const skip = page.getByRole("button", { name: "Saltar personalização" });
    if (await skip.count()) {
      await skip.click().catch(() => {});
      await page.waitForTimeout(250);
    }
    const file = `${OUT}/${target.name}-${width}.png`;
    await page.screenshot({ path: file, fullPage: true });

    const metrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      const fcp = performance.getEntriesByName("first-contentful-paint")[0];
      return {
        lcp: window.__lcp,
        fcp: fcp ? Math.round(fcp.startTime) : null,
        domContentLoaded: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
        transferKb: nav ? Math.round(nav.transferSize / 1024) : null,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        scrollWidth: document.documentElement.scrollWidth,
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    report.pages.push({ ...target, width, file, ...metrics });
    await context.close();
  }
}
await browser.close();

// Engine sanity: render the home page in all three engines and record layout.
for (const [name, engine] of [
  ["chromium", chromium],
  ["firefox", firefox],
  ["webkit", webkit],
]) {
  try {
    const instance = await engine.launch();
    const context = await instance.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const skip = page.getByRole("button", { name: "Saltar personalização" });
    if (await skip.count()) await skip.click().catch(() => {});
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/engine-${name}-1440.png`, fullPage: true });
    const layout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      nexusVisible: Boolean(document.querySelector(".nexus")),
      glassSupported: CSS.supports("backdrop-filter", "blur(1px)"),
      svgFilterOnRim: getComputedStyle(document.querySelector(".ddx-glass__rim") ?? document.body).filter,
    }));
    report.engines.push({ name, ...layout });
    await context.close();
    await instance.close();
  } catch (error) {
    report.engines.push({ name, error: String(error).slice(0, 200) });
  }
}

await writeFile("docs/visual-audit/report.json", JSON.stringify(report, null, 2));
const overflow = report.pages.filter((entry) => entry.overflowX);
console.log(`screenshots: ${report.pages.length}`);
console.log(`horizontal overflow: ${overflow.length ? overflow.map((e) => `${e.name}@${e.width}`).join(", ") : "none"}`);
console.log(`engines: ${report.engines.map((e) => `${e.name}:${e.error ? "error" : "ok"}`).join(" ")}`);
