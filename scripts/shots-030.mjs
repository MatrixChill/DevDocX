#!/usr/bin/env node
/** Visual evidence for the 0.30 surfaces. */
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3102";
const OUT = "artifacts/shots-030";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();

async function shot(name, url, { width = 1440, height = 900, theme = "ink", locale = "pt", scrollTo, click } = {}) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.addCookies([{ name: "ddx-locale", value: locale, domain: "127.0.0.1", path: "/" }]);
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
    await page.waitForTimeout(900);
  }
  if (scrollTo) {
    await page.locator(scrollTo).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
  }
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log("saved", name);
  await context.close();
}

await shot("sdks-dark-pt", "/sdks", { scrollTo: "ul" });
await shot("services-light-en", "/services?self=1", { theme: "paper", locale: "en", scrollTo: "ul" });
await shot("ideas-dark-pt", "/ideas", { scrollTo: "ul" });
await shot("idea-detail-pt", "/ideas/weather-dashboard", { scrollTo: "pre" });
await shot("library-3d-pt", "/library/3d", { scrollTo: ".library-card" });
await shot("sdks-mobile-en", "/sdks", { width: 390, height: 844, locale: "en" });
await shot("playground-wikipedia-pt", "/apis/playground?endpoint=wikipedia-summary", { scrollTo: "select" });

await browser.close();
