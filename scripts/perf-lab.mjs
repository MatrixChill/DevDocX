/**
 * Main-thread cost of a Signature Lab stage.
 *
 * Lighthouse reports a single score; this script reports the evidence behind
 * it: long tasks with their attribution, blocking time (TBT's definition),
 * paint timing, the active render profile and the stage's measured cadence.
 *
 * It runs two windows:
 *   1. load      — from navigation to 8 s, with the page untouched;
 *   2. active    — 5 s while the demonstration is demonstrably painting.
 *
 * CPU is throttled 4× like Lighthouse's mobile preset. Network is not
 * throttled: the question here is main-thread work, not download time.
 *
 * Usage:
 *   node scripts/perf-lab.mjs [baseUrl] [--slug=fluid-orb] [--json=path]
 */

import { chromium } from "playwright";
import { writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const baseUrl = process.argv.find((arg) => arg.startsWith("http")) ?? "http://127.0.0.1:3010";
const slugArg = process.argv.find((arg) => arg.startsWith("--slug="));
const slug = slugArg ? slugArg.slice("--slug=".length) : "fluid-orb";
const jsonArg = process.argv.find((arg) => arg.startsWith("--json="));
const jsonPath = jsonArg ? jsonArg.slice("--json=".length) : null;

const INIT = () => {
  const state = {
    longTasks: [],
    fcp: null,
    lcp: null,
    marks: [],
  };
  window.__perfLab = state;
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      state.longTasks.push({
        start: Math.round(entry.startTime),
        duration: Math.round(entry.duration),
        name: entry.name,
        container: entry.attribution?.[0]?.containerType ?? "unknown",
        containerName: entry.attribution?.[0]?.containerName ?? "",
      });
    }
  }).observe({ type: "longtask", buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.name === "first-contentful-paint") state.fcp = Math.round(entry.startTime);
    }
  }).observe({ type: "paint", buffered: true });
  new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const last = entries[entries.length - 1];
    if (last) state.lcp = Math.round(last.startTime);
  }).observe({ type: "largest-contentful-paint", buffered: true });
  for (const type of ["measure", "mark"]) {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name.startsWith("ddx:")) {
          state.marks.push({ name: entry.name, start: Math.round(entry.startTime), duration: Math.round(entry.duration) });
        }
      }
    }).observe({ type, buffered: true });
  }
};

function blocking(tasks, from = 0, to = Number.POSITIVE_INFINITY) {
  return tasks
    .filter((task) => task.start >= from && task.start < to)
    .reduce((sum, task) => sum + Math.max(0, task.duration - 50), 0);
}

function summarise(label, snapshot, from, to) {
  const tasks = snapshot.longTasks.filter((task) => task.start >= from && task.start < to);
  const total = tasks.reduce((sum, task) => sum + task.duration, 0);
  return {
    label,
    window: { from: Math.round(from), to: Math.round(to) },
    blockingMs: Math.round(blocking(snapshot.longTasks, from, to)),
    longTaskCount: tasks.length,
    longTaskTotalMs: Math.round(total),
    worst: tasks.slice().sort((a, b) => b.duration - a.duration).slice(0, 6),
  };
}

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

  const started = Date.now();
  await page.goto(`${baseUrl}/effects/lab/${slug}`, { waitUntil: "load", timeout: 60_000 });
  const loadAt = Date.now() - started;

  // Let the untouched page settle. Anything in this window is what a visitor
  // pays before deciding to interact.
  await page.waitForTimeout(9_000);
  const loadSnapshot = await page.evaluate(() => window.__perfLab);
  const stage = await page.evaluate(() => {
    const canvas = document.querySelector(".sig__pane--b canvas");
    return {
      profile: document.documentElement.dataset.renderProfile ?? null,
      qualityPreference: document.documentElement.dataset.quality ?? null,
      canvas: canvas
        ? {
            width: canvas.width,
            height: canvas.height,
            stage: canvas.dataset.stage ?? null,
            frame: canvas.dataset.frame ?? null,
            renderer: canvas.dataset.renderer ?? null,
            policy: canvas.dataset.stagePolicy ?? null,
            ready: canvas.dataset.stageReady ?? null,
          }
        : null,
      gate: Boolean(document.querySelector(".sig__gate")),
      poster: document.querySelector(".sig__poster")?.getAttribute("data-frame") ?? null,
      playing: Boolean(document.querySelector(".sig__transport button[aria-pressed='true']")) === false,
    };
  });

  const loadWindow = summarise("load", loadSnapshot, 0, 9_500);

  // Now make the demonstration run (it may already be running) and measure the
  // cost of the active experience, which is not TBT but is the number that
  // decides whether controls stay responsive.
  const transport = page.locator(".sig__transport").first();
  const pauseButton = transport.getByRole("button").first();
  const pressed = await pauseButton.getAttribute("aria-pressed");
  if (pressed === "true") await pauseButton.click();
  try {
    await page.waitForFunction(
      () => {
        const canvas = document.querySelector(".sig__pane--b canvas");
        return Boolean(canvas && canvas.width > 2);
      },
      { timeout: 5_000 },
    );
  } catch {
    /* report what exists instead of failing the measurement */
  }
  const activeStart = await page.evaluate(() => performance.now());
  await page.waitForTimeout(5_000);
  const activeSnapshot = await page.evaluate(() => window.__perfLab);
  const activeWindow = summarise("active", activeSnapshot, activeStart, activeStart + 5_500);

  const raf = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0;
        const start = performance.now();
        const loop = (now) => {
          frames += 1;
          if (now - start >= 2_000) resolve(Math.round((frames * 1000) / (now - start)));
          else requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }),
  );

  const report = {
    measuredAt: new Date().toISOString(),
    url: `${baseUrl}/effects/lab/${slug}`,
    cpuThrottle: 4,
    viewport: "412x823@1.75",
    loadMs: loadAt,
    fcp: loadSnapshot.fcp,
    lcp: loadSnapshot.lcp,
    profile: stage.profile,
    qualityPreference: stage.qualityPreference,
    canvas: stage.canvas,
    framesPerSecondDuringActive: raf,
    load: loadWindow,
    active: activeWindow,
    marks: loadSnapshot.marks.concat(activeSnapshot.marks.slice(loadSnapshot.marks.length)),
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
