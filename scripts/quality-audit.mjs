import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const browser = await chromium.launch();
const results = [];

for (const quality of ["full", "balanced", "reduced", "off"]) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  await page.addInitScript((value) => {
    localStorage.setItem("ddx-onboarding-skip", "yes");
    localStorage.setItem("ddx-preferences", JSON.stringify({ quality: value }));
  }, quality);
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  const sample = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const deltas = [];
        let previous = performance.now();
        const start = previous;
        function frame(now) {
          deltas.push(now - previous);
          previous = now;
          if (now - start < 1500) requestAnimationFrame(frame);
          else {
            const sorted = deltas.slice(1).sort((a, b) => a - b);
            resolve({
              frames: sorted.length,
              avgMs: Number((sorted.reduce((a, b) => a + b, 0) / sorted.length).toFixed(2)),
              p95Ms: Number(sorted[Math.floor(sorted.length * 0.95)].toFixed(2)),
              quality: document.documentElement.dataset.quality,
              effects: document.documentElement.dataset.effects,
              canvases: document.querySelectorAll("canvas").length,
              rain: Boolean(document.querySelector("canvas.digital-rain")),
              nexus: Boolean(document.querySelector(".nexus")),
              runningAnimations: document.getAnimations().filter((a) => a.playState === "running").length,
            });
          }
        }
        requestAnimationFrame(frame);
      }),
  );
  results.push({ mode: quality, ...sample });
  await context.close();
}

const reducedContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
const reducedPage = await reducedContext.newPage();
await reducedPage.addInitScript(() => {
  localStorage.setItem("ddx-onboarding-skip", "yes");
  localStorage.setItem("ddx-preferences", JSON.stringify({ quality: "full" }));
});
await reducedPage.goto(BASE, { waitUntil: "load" });
await reducedPage.waitForTimeout(900);
results.push({
  mode: "prefers-reduced-motion + full",
  ...(await reducedPage.evaluate(() => ({
    quality: document.documentElement.dataset.quality,
    effects: document.documentElement.dataset.effects,
    canvases: document.querySelectorAll("canvas").length,
    rain: Boolean(document.querySelector("canvas.digital-rain")),
    runningAnimations: document.getAnimations().filter((a) => a.playState === "running").length,
  }))),
});
await reducedContext.close();
await browser.close();
await mkdir("docs/visual-audit", { recursive: true });
await writeFile("docs/visual-audit/quality-tiers.json", JSON.stringify(results, null, 2));
for (const result of results) {
  console.log(
    `${result.mode}: avg=${result.avgMs ?? "n/a"}ms p95=${result.p95Ms ?? "n/a"}ms canvases=${result.canvases} animations=${result.runningAnimations}`,
  );
}
