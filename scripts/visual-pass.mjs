#!/usr/bin/env node
/**
 * Measure horizontal overflow and capture the main pages at desktop and mobile.
 *
 * Usage: node scripts/visual-pass.mjs [baseUrl] [outDir]
 * Defaults: http://127.0.0.1:3101 and docs/screenshots/pass-0.9.
 *
 * It is deliberately small: no assertions hidden in a screenshot. Overflow is
 * read from the document, and the same numbers are written to a JSON report.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://127.0.0.1:3101";
const outDir = process.argv[3] ?? "docs/screenshots/pass-0.9";
const routes = [
  ["home", "/"],
  ["effects", "/effects"],
  ["effect-detail", "/effects/liquid-glass"],
  ["skills", "/skills"],
  ["vision", "/vision"],
  ["workspace", "/workspace"],
  ["nexus", "/nexus"],
  ["prompts", "/prompts"],
  ["studio", "/prompts/studio"],
  ["tutorials", "/tutorials"],
  ["design", "/design"],
  ["explore", "/explore"],
];

fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const results = [];

for (const [width, height, suffix] of [
  [1440, 900, "1440"],
  [390, 844, "390"],
]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(`${message.text()} @ ${page.url()}`);
  });
  page.on("pageerror", (error) => consoleErrors.push(`${error.message} @ ${page.url()}`));
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ddx-onboarding-skip", "yes");
    } catch {
      /* storage may be blocked */
    }
  });

  for (const [name, route] of routes) {
    await page.goto(base + route, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      title: document.title,
    }));
    results.push({ route, viewport: suffix, ...metrics, overflow: metrics.scrollWidth - metrics.clientWidth });
    await page.screenshot({ path: path.join(outDir, `${name}-${suffix}.png`), fullPage: false });
  }

  results.push({ viewport: suffix, consoleErrors });
  await context.close();
}

await browser.close();
fs.writeFileSync(path.join(outDir, "metrics.json"), JSON.stringify({ base, results }, null, 2) + "\n");

const overflowing = results.filter((row) => (row.overflow ?? 0) > 0);
for (const row of results) {
  if (row.route) console.log(`${row.viewport} ${row.route} overflow=${row.overflow}`);
}
const errors = results.flatMap((row) => row.consoleErrors ?? []);
for (const error of [...new Set(errors)]) console.log(`console: ${error}`);
console.log(overflowing.length === 0 ? "OK: no horizontal overflow" : `FAIL: ${overflowing.length} pages overflow`);
process.exit(overflowing.length === 0 && errors.length === 0 ? 0 : 1);
