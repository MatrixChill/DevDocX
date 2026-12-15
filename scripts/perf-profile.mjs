/**
 * CPU profile of a Signature Lab load, attributed to functions.
 *
 * Chrome's sampling profiler answers the question Lighthouse's score cannot:
 * which code owns the main thread while the page becomes interactive.
 *
 * Usage: node scripts/perf-profile.mjs [baseUrl] [--slug=fluid-orb]
 */

import { chromium } from "playwright";

const baseUrl = process.argv.find((arg) => arg.startsWith("http")) ?? "http://127.0.0.1:3010";
const slugArg = process.argv.find((arg) => arg.startsWith("--slug="));
const slug = slugArg ? slugArg.slice("--slug=".length) : "fluid-orb";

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
  await client.send("Profiler.enable");
  await client.send("Profiler.setSamplingInterval", { interval: 200 });
  await client.send("Profiler.start");

  await page.goto(`${baseUrl}/effects/lab/${slug}`, { waitUntil: "load", timeout: 60_000 });
  await page.waitForTimeout(6_000);

  const { profile } = await client.send("Profiler.stop");
  const byId = new Map(profile.nodes.map((node) => [node.id, node]));
  const self = new Map();
  const timeDeltas = profile.timeDeltas ?? [];
  const samples = profile.samples ?? [];
  for (let index = 0; index < samples.length; index += 1) {
    const node = byId.get(samples[index]);
    if (!node) continue;
    const frame = node.callFrame;
    const key = `${frame.functionName || "(anonymous)"} @ ${(frame.url || "native").replace(baseUrl, "").slice(0, 90)}:${frame.lineNumber + 1}`;
    const delta = Math.max(0, timeDeltas[index] ?? 0) / 1000;
    self.set(key, (self.get(key) ?? 0) + delta);
  }
  const total = [...self.values()].reduce((sum, value) => sum + value, 0);
  const rows = [...self.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map(([key, ms]) => ({ key, ms: Math.round(ms), share: `${((ms / total) * 100).toFixed(1)}%` }));

  console.log(`sampled ${Math.round(total)} ms of main-thread CPU on /effects/lab/${slug}`);
  console.table(rows);

  const gl = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl");
    if (!context) return null;
    const debug = context.getExtension("WEBGL_debug_renderer_info");
    const renderer = debug ? String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return renderer;
  });
  console.log(`renderer: ${gl ?? "none"}`);
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
