#!/usr/bin/env node
/** Second visual pass: the galleries themselves, not only their headers. */
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = "http://127.0.0.1:3102";
const OUT = "artifacts/shots-029";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();

async function shot(name, url, { width = 1440, height = 900, theme = "ink", scrollTo, click } = {}) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.addCookies([{ name: "ddx-locale", value: "pt", domain: "127.0.0.1", path: "/" }]);
  await context.addInitScript((value) => {
    try {
      localStorage.setItem("ddx-theme", value);
    } catch {
      /* ignore */
    }
  }, theme);
  const page = await context.newPage();
  await page.goto(`${BASE}${url}`, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  if (click) {
    await page.getByRole("button", { name: click }).first().click();
    await page.waitForTimeout(1000);
  }
  if (scrollTo) {
    await page.locator(scrollTo).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
  }
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log("saved", name);
  await context.close();
}

await shot("library-portfolio-captures", "/library?sub=portfolio", { scrollTo: ".library-card" });
await shot("library-glass-demos", "/library?sub=liquid-glass", { scrollTo: ".library-card" });
await shot("library-effects-chips", "/library", {
  click: "Efeitos",
  scrollTo: ".library-subs",
});
await shot("coverage-captures", "/library/coverage", { scrollTo: "#coverage-captures" });
await shot("communities-mobile", "/communities", { width: 390, height: 844 });

await browser.close();
