/**
 * Cost of a Signature Lab demonstration after the visitor asks for it.
 *
 * Load-time TBT is one number; a running shader is another. This script opens
 * the gated stage, records the compile duration, presses the explicit action,
 * then measures six seconds of real playback (long tasks, cadence and the
 * resolution the stage chose).
 *
 * Usage: node scripts/perf-active.mjs [baseUrl] [--slug=fluid-orb] [--json=path]
 */

import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const baseUrl = process.argv.find((arg) => arg.startsWith("http")) ?? "http://127.0.0.1:3010";
const slugArg = process.argv.find((arg) => arg.startsWith("--slug="));
const slug = slugArg ? slugArg.slice("--slug=".length) : "fluid-orb";
const jsonArg = process.argv.find((arg) => arg.startsWith("--json="));
const jsonPath = jsonArg ? jsonArg.slice("--json=".length) : null;

const INIT = () => {
  const state = { longTasks: [], measures: [] };
  window.__activeLab = state;
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      state.longTasks.push({ start: Math.round(entry.startTime), duration: Math.round(entry.duration) });
    }
  }).observe({ type: "longtask", buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.name.startsWith("ddx:")) {
        state.measures.push({ name: entry.name, start: Math.round(entry.startTime), duration: Math.round(entry.duration) });
      }
    }
  }).observe({ type: "measure", buffered: true });
};

async function main() {
  const browser = await chromium.launch({
    args: ["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"],
  });
  const context = await browser.newContext({
    viewport: { width: 412, height: 823 },
    deviceScaleFactor: 1.75,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (Linux; Android 11; moto g power) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  });
  const page = await context.newPage();
  const client = await context.newCDPSession(page);
  await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.addInitScript(INIT);
  await page.goto(`${baseUrl}/effects/lab/${slug}`, { waitUntil: "load", timeout: 60_000 });

  // The action is server-rendered; wait for hydration before pressing it, or
  // the click lands on a button without a handler.
  await page.waitForFunction(
    () => {
      const current = document.querySelector(".sig__quality-current");
      return current !== null && current.textContent !== "—";
    },
    null,
    { timeout: 30_000 },
  );
  const gate = page.locator(".sig__gate-action");
  const gated = (await gate.count()) > 0;
  await mkdir("artifacts/perf", { recursive: true });
  await page.screenshot({ path: `artifacts/perf/${slug}-gated.png` });

  const startMark = await page.evaluate(() => performance.now());
  if (gated) await gate.click();
  await page.waitForFunction(
    () => Boolean(document.querySelector(".sig__pane--b canvas")) && document.querySelector(".sig__pane--b canvas").dataset.stageReady === "true",
    null,
    { timeout: 120_000 },
  );
  const readyAt = await page.evaluate(() => performance.now());

  // Let the first seconds of playback settle, then measure a clean window.
  await page.waitForTimeout(2_000);
  const activeStart = await page.evaluate(() => performance.now());
  await page.waitForTimeout(6_000);
  const snapshot = await page.evaluate(() => window.__activeLab);
  const stage = await page.evaluate(() => {
    const canvas = document.querySelector(".sig__pane--b canvas");
    return {
      canvas: canvas ? { width: canvas.width, height: canvas.height } : null,
      stage: canvas?.dataset.stage ?? null,
      renderer: canvas?.dataset.renderer ?? null,
      scale: canvas?.dataset.renderScale ?? null,
      profile: canvas?.dataset.renderProfile ?? null,
      meter: document.querySelector(".sig__meter")?.textContent ?? null,
    };
  });
  await page.screenshot({ path: `artifacts/perf/${slug}-active.png` });

  const windowTasks = snapshot.longTasks.filter((task) => task.start >= activeStart);
  const blocking = windowTasks.reduce((sum, task) => sum + Math.max(0, task.duration - 50), 0);
  const compile = snapshot.measures.find((measure) => measure.name === "ddx:stage-build" && measure.start >= startMark);
  const report = {
    measuredAt: new Date().toISOString(),
    url: `${baseUrl}/effects/lab/${slug}`,
    cpuThrottle: 4,
    gated,
    activationMs: Math.round(readyAt - startMark),
    compileMs: compile?.duration ?? null,
    activeWindowMs: 6_000,
    activeLongTasks: windowTasks.length,
    activeBlockingMs: Math.round(blocking),
    worst: windowTasks.sort((a, b) => b.duration - a.duration).slice(0, 5),
    stage,
  };
  console.log(JSON.stringify(report, null, 2));
  if (jsonPath) {
    await mkdir(dirname(jsonPath), { recursive: true });
    await writeFile(jsonPath, `${JSON.stringify(report, null, 2)}\n`);
  }
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
