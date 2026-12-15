#!/usr/bin/env node
/**
 * Records the agent configurator flow against a running DevDocX build.
 *
 * Usage: BASE_URL=http://127.0.0.1:3102 node scripts/record-agent-flow.mjs
 *
 * The video is evidence of the interface states that were actually rendered:
 * recommendations, generated files per agent, and the save-to-Workspace action.
 */
import { chromium } from "playwright";
import fs from "node:fs";

const BASE_URL = process.env.BASE_URL ?? "http://127.0.0.1:3102";
const OUT_DIR = "artifacts/recordings";
fs.mkdirSync(OUT_DIR, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: OUT_DIR, size: { width: 1280, height: 800 } },
});
const page = await context.newPage();

await page.goto(`${BASE_URL}/agents`, { waitUntil: "load" });
await page.getByRole("heading", { level: 1 }).waitFor();
await page.waitForTimeout(1200);

await page.getByLabel(/^Agente$|^Agent$/).selectOption("codex");
await page.waitForTimeout(700);
await page.getByRole("button", { name: ".codex/config.toml" }).click();
await page.waitForTimeout(900);

await page.getByLabel(/^Linguagem$|^Language$/).selectOption("rust");
await page.waitForTimeout(900);

await page.getByLabel(/^Objetivo$|^Goal$/).selectOption("launch");
await page.waitForTimeout(700);

await page.getByRole("button", { name: /Guardar no Workspace|Save to Workspace/ }).click();
await page.waitForTimeout(1200);

await page.getByLabel(/^Agente$|^Agent$/).selectOption("claude-code");
await page.waitForTimeout(600);
await page.getByRole("button", { name: ".mcp.json" }).click();
await page.waitForTimeout(900);

const video = page.video();
await page.close();
const target = `${OUT_DIR}/agent-configurator-028.webm`;
await video.saveAs(target);
await context.close();
await browser.close();
console.log(`Saved ${target}`);
