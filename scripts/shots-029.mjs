#!/usr/bin/env node
/** Visual evidence for 0.29: real pages, both themes, PT and EN, desktop and mobile. */
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3102";
const OUT = "artifacts/shots-029";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();

async function shoot(name, { viewport, theme = "ink", locale = "pt", url, action }) {
  const context = await browser.newContext({ viewport, locale: locale === "en" ? "en-US" : "pt-PT", deviceScaleFactor: 1 });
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
  await page.waitForTimeout(1400);
  if (action) await action(page);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log("saved", name, page.url());
  await context.close();
}

const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };

await shoot("apis-dark-pt", { viewport: desktop, url: "/apis" });
await shoot("communities-dark-pt", { viewport: desktop, url: "/communities" });
await shoot("playground-response-pt", {
  viewport: desktop,
  url: "/apis/playground?endpoint=open-meteo-forecast",
  action: async (page) => {
    await page.getByRole("button", { name: /Enviar pedido|Send request/ }).click();
    await page.getByText(/HTTP 2\d\d/).waitFor({ timeout: 15_000 });
    await page.waitForTimeout(250);
  },
});
await shoot("library-captures-pt", {
  viewport: desktop,
  url: "/library",
  action: async (page) => {
    const chips = page.locator(".library-subs button");
    const count = await chips.count();
    for (let index = 0; index < count; index += 1) {
      const text = (await chips.nth(index).innerText()).toLowerCase();
      if (text.includes("vidro") || text.includes("glass")) {
        await chips.nth(index).click();
        break;
      }
    }
    await page.waitForTimeout(1200);
  },
});
await shoot("apis-light-en-mobile", { viewport: mobile, theme: "paper", locale: "en", url: "/apis" });
await shoot("library-light-en-mobile", {
  viewport: mobile,
  theme: "paper",
  locale: "en",
  url: "/library?sub=liquid-glass",
});

await browser.close();
