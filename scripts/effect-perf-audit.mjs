/**
 * Matrix effect performance audit.
 *
 * Measures the production build at each graphics tier in Chromium. It records
 * LCP, blocking time (sum of long tasks), frame cadence, heap use, canvas/WebGL
 * presence and the WebGL renderer. Shader/material cost is not exposed by the
 * browser: frame time and the canvas inventory are the observable proxy.
 *
 * Usage:
 *   npm run build
 *   npx next start -H 127.0.0.1 -p 3010
 *   node scripts/effect-perf-audit.mjs
 *
 * PERF_BASE_URL overrides the default http://127.0.0.1:3010.
 */
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";

const BASE_URL = (process.env.PERF_BASE_URL ?? "http://127.0.0.1:3010").replace(/\/$/, "");
const TIERS = ["full", "balanced", "reduced", "off"];
const runs = [];

const browser = await chromium.launch({
  args: ["--enable-precise-memory-info", "--disable-background-timer-throttling"],
});

try {
  for (const quality of TIERS) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "no-preference",
    });
    await context.addInitScript((tier) => {
      const current = JSON.parse(localStorage.getItem("ddx-preferences") ?? "{}");
      localStorage.setItem(
        "ddx-preferences",
        JSON.stringify({ ...current, quality: tier, focus: false }),
      );
      localStorage.setItem("ddx-locale", "pt");
      window.__ddxPerf = { lcp: 0, longTasks: [] };
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__ddxPerf.lcp = entry.startTime;
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__ddxPerf.longTasks.push(entry.duration);
          }
        }).observe({ type: "longtask", buffered: true });
      } catch {
        /* observers unavailable */
      }
    }, quality);
    const page = await context.newPage();
    const started = Date.now();
    await page.goto(`${BASE_URL}/`, { waitUntil: "load" });
    await page.waitForTimeout(3_600);

    const metrics = await page.evaluate(async () => {
      const perf = window.__ddxPerf ?? { lcp: 0, longTasks: [] };
      const longTasks = perf.longTasks;
      const blocking = longTasks.reduce((total, duration) => total + Math.max(0, duration - 50), 0);
      const lcp = perf.lcp || null;
      const nav = performance.getEntriesByType("navigation")[0];
      const dcl = nav instanceof PerformanceNavigationTiming ? nav.domContentLoadedEventEnd : 0;
      const load = nav instanceof PerformanceNavigationTiming ? nav.loadEventEnd : 0;

      const frame = await new Promise((resolve) => {
        const gaps = [];
        let previous = performance.now();
        const start = previous;
        function tick(now) {
          gaps.push(now - previous);
          previous = now;
          if (now - start < 2_200) {
            requestAnimationFrame(tick);
            return;
          }
          const sorted = [...gaps].sort((a, b) => a - b);
          resolve({
            frames: gaps.length,
            averageGap: gaps.reduce((sum, gap) => sum + gap, 0) / Math.max(1, gaps.length),
            p95Gap: sorted[Math.floor(sorted.length * 0.95)] ?? 0,
            worstGap: Math.max(...gaps),
          });
        }
        requestAnimationFrame(tick);
      });

      const canvases = [...document.querySelectorAll("canvas")];
      let webglRenderer = "unavailable";
      try {
        const probe = document.createElement("canvas").getContext("webgl");
        const extension = probe?.getExtension("WEBGL_debug_renderer_info");
        if (probe && extension) {
          webglRenderer = String(probe.getParameter(extension.UNMASKED_RENDERER_WEBGL));
        }
      } catch {
        /* WebGL blocked */
      }

      return {
        lcp,
        blocking,
        longTasks: longTasks.length,
        domContentLoaded: dcl,
        load,
        frame,
        canvases: canvases.length,
        webglCanvases: canvases.filter((canvas) => {
          try {
            return Boolean(canvas.getContext("webgl") || canvas.getContext("webgl2"));
          } catch {
            return false;
          }
        }).length,
        heapUsed: performance.memory?.usedJSHeapSize ?? null,
        heapLimit: performance.memory?.jsHeapSizeLimit ?? null,
        webglRenderer,
        quality: document.documentElement.dataset.quality ?? "unknown",
      };
    });

    runs.push({
      quality,
      url: `${BASE_URL}/`,
      elapsedMs: Date.now() - started,
      ...metrics,
    });
    await context.close();
  }
} finally {
  await browser.close();
}

const report = {
  generatedAt: new Date().toISOString(),
  baseUrl: BASE_URL,
  viewport: "1440×900",
  browser: "Chromium (Playwright)",
  notes: [
    "LCP is the last largest-contentful-paint entry observed 2.8s after load.",
    "Blocking is the sum of (duration − 50ms) for long tasks in this run; it is a lab proxy, not a field TBT.",
    "Frame gaps are requestAnimationFrame intervals over 2.2s after the scene has had time to mount.",
    "Shader and transmission cost is not exposed by WebGL; frame cadence, heap and canvas count are the proxies.",
    "Run against `next start`, never against `next dev`.",
  ],
  runs,
};

writeFileSync("docs/effect-perf.json", `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
