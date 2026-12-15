import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const out = "artifacts/studio-034";
await mkdir(out, { recursive: true });

const browser = await chromium.launch();

async function shot(name, path, options = {}) {
  const { width = 1440, height = 1100, theme = "ink", locale = "pt", full = true, before } = options;
  const page = await browser.newPage({ viewport: { width, height } });
  await page.addInitScript(
    ({ theme, locale }) => {
      localStorage.setItem("ddx-theme", theme);
      localStorage.setItem("ddx-locale", locale);
    },
    { theme, locale },
  );
  // The server renders its copy from the cookie; localStorage alone gives a
  // mixed page on the first paint.
  await page.context().addCookies([
    { name: "ddx-locale", value: locale, url: "http://127.0.0.1:3000" },
  ]);
  await page.goto(`http://127.0.0.1:3000${path}`, { waitUntil: "networkidle" });
  if (before) await before(page);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: full });
  console.log(name);
  await page.close();
}

await shot("typography-dark-desktop", "/design/typography");
await shot("typography-light-en-desktop", "/design/typography", { theme: "paper", locale: "en" });
await shot("typography-light-mobile", "/design/typography", {
  theme: "paper",
  locale: "pt",
  width: 390,
  height: 844,
});
await shot("color-dark-desktop", "/design/color");
await shot("color-light-en-compare", "/design/color", {
  theme: "paper",
  locale: "en",
  before: async (page) => {
    await page.getByRole("button", { name: "Compare themes" }).click();
    await page.getByRole("button", { name: "Cobalt Glass" }).first().click();
  },
});
await shot("color-light-mobile", "/design/color", {
  theme: "paper",
  width: 390,
  height: 844,
});
await shot("component-detail-en-mobile", "/design/components/liquid-button", {
  theme: "paper",
  locale: "en",
  width: 390,
  height: 844,
});

await browser.close();
