/**
 * Visual proof capture: PT/EN × Matrix dark/light × desktop/mobile.
 *
 * Run against a running dev server on 127.0.0.1:3000:
 *   node scripts/visual-proof.mjs
 *
 * This is evidence, not a pass/fail test. Screenshots land in artifacts/proof/.
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const BASE = "http://127.0.0.1:3000";
const OUT = "artifacts/proof";
const PAGES = [
  ["home", "/"],
  ["library", "/library"],
  ["prompt", "/prompts/refinar-interface-existente"],
  ["tutorial", "/tutorials/primeira-semana"],
  ["effects", "/effects"],
  ["workspace", "/workspace"],
  ["vision", "/vision"],
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const viewports = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

for (const locale of ["pt", "en"]) {
  for (const theme of ["ink", "paper"]) {
    for (const [device, viewport] of Object.entries(viewports)) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
      await context.addCookies([
        { name: "ddx-locale", value: locale, url: BASE },
      ]);
      await context.addInitScript(
        ({ locale: value, theme: scheme }) => {
          localStorage.setItem("ddx-locale", value);
          localStorage.setItem("ddx-theme", scheme);
        },
        { locale, theme },
      );
      const page = await context.newPage();
      for (const [name, path] of PAGES) {
        await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
        await page.waitForFunction(
          () => document.documentElement.dataset.hydrated === "true",
          undefined,
          { timeout: 15_000 },
        );
        await page.waitForTimeout(name === "home" ? 1_800 : 500);
        await page.screenshot({
          path: `${OUT}/${locale}-${theme}-${device}-${name}.png`,
          fullPage: false,
        });
      }
      await context.close();
      console.log(`captured ${locale}/${theme}/${device}`);
    }
  }
}

await browser.close();
