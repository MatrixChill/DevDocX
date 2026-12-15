#!/usr/bin/env node
/**
 * Direct evidence for the white canvas seen in the 0.26 recording.
 *
 * The recording is a WebM encoded by the browser's recorder; a white frame can
 * be a recorder artefact or a real blank stage. This script removes the
 * recorder from the equation: it opens the demo in Chromium, waits for the
 * stage to report a live frame, screenshots the stage element and reports the
 * pixels it actually contains (unique colours, mean luminance, near-white
 * share). It also reports the stage attributes and computed opacity so a
 * hidden or gated canvas is not mistaken for a broken shader.
 *
 * Usage: node scripts/check-stage-frames.mjs [baseUrl]
 */
import { chromium } from "@playwright/test";
import { inflateSync } from "node:zlib";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = (process.argv[2] ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const OUT = path.join(process.cwd(), "artifacts", "stage-frames");
const DEMOS = ["fluid-orb", "glass-orb", "procedural-3d", "ferrofluid"];

function decodePng(buffer) {
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idat = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + length;
  }
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`Unsupported PNG (depth ${bitDepth}, colour type ${colorType})`);
  }
  const channels = colorType === 6 ? 4 : 3;
  const stride = width * channels;
  const raw = inflateSync(Buffer.concat(idat));
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const out = pixels.subarray(y * stride, (y + 1) * stride);
    const prior = y > 0 ? pixels.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? out[x - channels] : 0;
      const up = prior ? prior[x] : 0;
      const upLeft = prior && x >= channels ? prior[x - channels] : 0;
      let value = line[x];
      if (filter === 1) value += left;
      else if (filter === 2) value += up;
      else if (filter === 3) value += Math.floor((left + up) / 2);
      else if (filter === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - upLeft);
        value += pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
      }
      out[x] = value & 0xff;
    }
  }
  return { width, height, channels, pixels };
}

function analyse(buffer) {
  const { width, height, channels, pixels } = decodePng(buffer);
  const seen = new Set();
  let sum = 0;
  let nearWhite = 0;
  let count = 0;
  for (let y = 0; y < height; y += 3) {
    for (let x = 0; x < width; x += 3) {
      const i = y * width * channels + x * channels;
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      seen.add((r << 16) | (g << 8) | b);
      sum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
      if (r > 242 && g > 242 && b > 242) nearWhite += 1;
      count += 1;
    }
  }
  return {
    width,
    height,
    uniqueColours: seen.size,
    meanLuminance: Math.round(sum / count),
    nearWhiteShare: Number((nearWhite / count).toFixed(3)),
  };
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
const report = [];

for (const demo of DEMOS) {
  const url = `${BASE}/effects/lab/${demo}`;
  const response = await page.goto(url, { waitUntil: "domcontentloaded" });
  let ready = false;
  try {
    await page.waitForSelector('[data-frame="ready"]', { timeout: 12_000 });
    ready = true;
  } catch {
    ready = false;
  }
  // Software rendering asks for consent; that is a gate, not a blank shader.
  if (!ready) {
    const gate = page.locator(".sig__gate-action");
    if (await gate.count()) {
      await gate.first().click();
      await page.waitForTimeout(3_000);
      ready = (await page.locator('[data-frame="ready"]').count()) > 0;
    }
  }
  await page.waitForTimeout(1_200);
  const state = await page.evaluate(() => {
    const canvas = document.querySelector("canvas.signature-canvas");
    const poster = document.querySelector(".sig__poster");
    if (!(canvas instanceof HTMLCanvasElement)) return null;
    const canvasStyle = getComputedStyle(canvas);
    return {
      stage: canvas.dataset.stage ?? null,
      frame: canvas.dataset.frame ?? null,
      renderer: canvas.dataset.renderer ?? null,
      width: canvas.width,
      height: canvas.height,
      opacity: canvasStyle.opacity,
      posterOpacity: poster ? getComputedStyle(poster).opacity : null,
      gate: document.querySelector(".sig__gate")?.getAttribute("data-stage-gate") ?? null,
    };
  });
  const stage = page.locator(".sig-detail__stage");
  const shot = await stage.screenshot();
  const file = path.join(OUT, `${demo}.png`);
  await writeFile(file, shot);
  report.push({
    demo,
    status: response?.status() ?? null,
    ready,
    state,
    screenshot: path.relative(process.cwd(), file),
    pixels: analyse(shot),
  });
  console.log(JSON.stringify(report.at(-1)));
}

await browser.close();
await writeFile(path.join(OUT, "report.json"), JSON.stringify({ base: BASE, checkedAt: new Date().toISOString(), demos: report }, null, 2));
console.log(`\nWrote ${report.length} frame checks to ${path.relative(process.cwd(), OUT)}`);
