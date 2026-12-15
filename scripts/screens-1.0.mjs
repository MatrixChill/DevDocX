import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = process.argv[2] ?? "http://127.0.0.1:3101";
const OUT = process.argv[3] ?? "docs/screenshots/pass-1.0";
const ROUTES = [
  ["home", "/"],
  ["collections", "/collections"],
  ["tutorials", "/tutorials"],
  ["trail-typescript", "/tutorials/typescript-progressivo"],
  ["trail-glass", "/tutorials/liquid-glass-e-3d"],
  ["assistant", "/assistant"],
  ["explore", "/explore"],
  ["nexus", "/nexus"],
  ["skills", "/skills"],
  ["vision", "/vision"],
  ["workspace", "/workspace"],
  ["effects", "/effects"],
];

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const report = [];
const errors = [];

for (const [name, path] of ROUTES) {
  for (const [width, height, suffix] of [
    [1440, 1000, "1440"],
    [390, 844, "390"],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    // The first-visit onboarding is a modal; visual review is of the page itself.
    await page.addInitScript(() => {
      try {
        localStorage.setItem("ddx-onboarding-skip", "yes");
      } catch {
        /* ignore */
      }
    });
    page.on("console", (message) => {
      if (message.type() === "error") errors.push({ route: path, width, text: message.text().slice(0, 200) });
    });
    page.on("pageerror", (error) => errors.push({ route: path, width, text: String(error).slice(0, 200) }));
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(350);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      anchors: document.querySelectorAll("a[href]").length,
      buttons: document.querySelectorAll("button").length,
      tinyText: [...document.querySelectorAll("p,span,li,small")]
        .map((el) => ({
          size: parseFloat(getComputedStyle(el).fontSize),
          text: (el.textContent ?? "").trim().slice(0, 40),
        }))
        .filter((item) => item.size < 11 && item.text.length > 3).length,
      headings: [...document.querySelectorAll("h1")].length,
    }));
    await page.screenshot({ path: `${OUT}/${name}-${suffix}.png`, fullPage: true });
    report.push({ name, path, width, ...metrics });
    await page.close();
  }
}

await browser.close();
writeFileSync(`${OUT}/metrics.json`, `${JSON.stringify({ generatedAt: new Date().toISOString(), report, errors }, null, 2)}\n`);
console.log(`screens=${report.length} errors=${errors.length}`);
for (const item of report) {
  const overflow = item.scrollWidth > item.clientWidth ? ` OVERFLOW ${item.scrollWidth - item.clientWidth}px` : "";
  console.log(`${item.name.padEnd(17)} ${String(item.width).padEnd(4)} tiny=${item.tinyText} h1=${item.headings}${overflow}`);
}
if (errors.length > 0) console.log(errors.map((error) => `${error.route}@${error.width}: ${error.text}`).join("\n"));
