/**
 * Real captures for the platform galleries, reference image analysis,
 * AI lab progression and discovery-action disclosure.
 *
 * Run with the production server on BASE_URL (default 127.0.0.1:3115).
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3115";
const OUT = "docs/screenshots";
await mkdir(OUT, { recursive: true });

const referencePng = await sharp("e2e/fixtures/references/dashboard.png").png().toBuffer();

const browser = await chromium.launch();
const report = [];

async function open(viewport, path) {
  const context = await browser.newContext({ viewport, locale: "pt-PT" });
  await context.addInitScript(() => {
    try {
      localStorage.setItem("ddx-onboarding-skip", "yes");
      localStorage.setItem("ddx-tour-v1", JSON.stringify({ version: 1, status: "dismissed", step: 0, seen: [] }));
      localStorage.removeItem("ddx-gallery-saved-v1");
    } catch {
      /* ignore */
    }
  });
  const page = await context.newPage();
  await page.goto(`${BASE}${path}`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  return { context, page };
}

async function shot(page, name, fullPage = false) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  const path = `${OUT}/${name}.png`;
  await page.screenshot({ path, fullPage });
  report.push({ name, path, ...overflow, overflowX: overflow.scrollWidth > overflow.innerWidth });
}

// 1. Platform galleries index (desktop).
{
  const { context, page } = await open({ width: 1440, height: 900 }, "/design/platforms");
  await shot(page, "platforms-index-1440", true);
  await context.close();
}

// 2. One platform gallery with an experiment selected and customised.
{
  const { context, page } = await open({ width: 1440, height: 900 }, "/design/platforms/shadcn-ui");
  await page.getByRole("button", { name: /Diálogo com foco preso/ }).first().click();
  await page.locator('aside[aria-label="Item selecionado"]').getByLabel("Cor de destaque").fill("#336699");
  await page.waitForTimeout(350);
  await shot(page, "platform-gallery-1440");
  await page.locator('aside[aria-label="Item selecionado"]').getByRole("button", { name: "Guardar configuração", exact: true }).click();
  await page.waitForTimeout(250);
  await shot(page, "platform-gallery-saved-1440");
  await context.close();
}

// 3. Reference image analysis after a local upload.
{
  const { context, page } = await open({ width: 1440, height: 900 }, "/design/reference");
  await page.locator('input[type="file"]').setInputFiles({ name: "referencia.png", mimeType: "image/png", buffer: referencePng });
  await page.getByText("Paleta medida").waitFor();
  await page.waitForTimeout(400);
  await shot(page, "reference-analysis-1440", true);
  await context.close();
}

// 4. AI lab with progression, robustness summary and required defences.
{
  const { context, page } = await open({ width: 1440, height: 900 }, "/security/ai");
  await page.getByRole("button", { name: /Código do laboratório/ }).click();
  await page.getByRole("button", { name: "Ativar necessárias" }).click();
  await page.evaluate(() => {
    const label = Array.from(document.querySelectorAll("p")).find((node) => node.textContent?.trim() === "Resumo de robustez");
    label?.scrollIntoView({ block: "center" });
  });
  await page.waitForTimeout(350);
  await shot(page, "ai-lab-1440");
  await context.close();
}

// 5. Effect discovery actions: two primary + disclosed secondary actions.
{
  const { context, page } = await open({ width: 1440, height: 900 }, "/effects/liquid-glass");
  const section = page.locator('section[aria-labelledby="discovery-actions-title"]');
  await section.scrollIntoViewIfNeeded();
  await section.locator("details summary").click();
  await page.waitForTimeout(250);
  await section.screenshot({ path: `${OUT}/effect-actions-1440.png` });
  report.push({ name: "effect-actions-1440", path: `${OUT}/effect-actions-1440.png` });
  await context.close();
}

// 6. Mobile gallery.
{
  const { context, page } = await open({ width: 390, height: 844 }, "/design/platforms/shadcn-ui");
  await page.getByRole("button", { name: /Diálogo com foco preso/ }).first().click();
  await page.waitForTimeout(350);
  await shot(page, "platform-gallery-390");
  await context.close();
}

await browser.close();
for (const item of report) {
  console.log(`${item.name}: ${item.path}${item.overflowX ? " OVERFLOW" : ""}`);
}
