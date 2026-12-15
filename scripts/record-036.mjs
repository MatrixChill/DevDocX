/**
 * Visual proof for 0.36. Records the real discovery pages and the complete
 * Creative Board path through the interface, without seeding storage.
 */
import { chromium } from "@playwright/test";
import { mkdir, readdir, rename } from "node:fs/promises";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3101";
const OUT = "artifacts/036";
await mkdir(`${OUT}/shots`, { recursive: true });
await mkdir(`${OUT}/video`, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: `${OUT}/video`, size: { width: 1280, height: 800 } },
});
const page = await context.newPage();

for (const [route, name] of [
  ["/feed", "feed"],
  ["/packages", "packages"],
  ["/open-source", "open-source"],
  ["/challenges", "challenges"],
  ["/career", "career"],
  ["/documentation", "documentation"],
  ["/environment?project=api&language=typescript&framework=none&agent=claude-code&goal=launch&autonomy=balanced&security=strict&tests=e2e", "environment"],
]) {
  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/shots/${name}.png`, fullPage: false });
  await page.waitForTimeout(700);
}

// Complete board path: collection, five studio choices, board, four exports.
await page.goto(`${BASE}/favorites`, { waitUntil: "networkidle" });
await page.getByLabel("Nome da coleção").fill("Board 0.36");
await page.getByRole("button", { name: "Criar" }).click();

await page.goto(`${BASE}/design/typography`, { waitUntil: "networkidle" });
await page.locator(".ts-grid button").filter({ hasText: "Fraunces" }).first().click();
await page.getByRole("button", { name: "Guardar: Fraunces" }).click();

await page.goto(`${BASE}/design/color`, { waitUntil: "networkidle" });
await page.locator(".cs-gallery button").filter({ hasText: "Cobalt Glass" }).first().click();
await page.getByRole("button", { name: "Guardar: Cobalt Glass" }).click();

await page.goto(`${BASE}/design/icons`, { waitUntil: "networkidle" });
await page.locator(".ics-grid button").first().click();
await page.getByRole("button", { name: /^Guardar:/ }).first().click();

await page.goto(`${BASE}/design/materials`, { waitUntil: "networkidle" });
await page.locator(".ms-card__main").filter({ hasText: "Liquid Glass" }).first().click();
await page.getByRole("button", { name: /^Guardar:/ }).first().click();

await page.goto(`${BASE}/design/textures`, { waitUntil: "networkidle" });
await page.locator(".tx-card").filter({ hasText: "Mármore" }).first().click();
await page.locator(".tx-object-controls").getByRole("button", { name: "Cubo" }).click();
await page.getByRole("button", { name: /^Guardar:/ }).first().click();

await page.goto(`${BASE}/video`, { waitUntil: "networkidle" });
await page.getByRole("tab").first().click();
await page.getByRole("button", { name: /^Guardar:/ }).first().click();

await page.goto(`${BASE}/favorites`, { waitUntil: "networkidle" });
for (let index = 0; index < 6; index += 1) {
  await page.locator('select[aria-label^="Adicionar à coleção:"]').nth(index).selectOption({ label: "Board 0.36" });
}
await page.locator(".saved-collection > button").filter({ hasText: "Board 0.36" }).first().click();
await page.getByLabel("Nota do projeto").fill("Prova visual da versão 0.36.");
await page.getByLabel("Nota do projeto").blur();
await page.screenshot({ path: `${OUT}/shots/board.png`, fullPage: false });
for (const label of ["Tokens JSON", "CSS", "JSON", "Exportar .md"]) {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: label, exact: true }).click(),
  ]);
  const target = `${OUT}/exports`;
  await mkdir(target, { recursive: true });
  await download.saveAs(path.join(target, download.suggestedFilename()));
}
await page.getByRole("link", { name: /Build My Vision/ }).click();
await page.getByRole("button", { name: "Construir a visão" }).click();
await page.getByRole("heading", { name: "Passos com prova" }).waitFor();
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/shots/vision.png`, fullPage: false });

await context.close();
const videos = (await readdir(`${OUT}/video`)).filter((file) => file.endsWith(".webm"));
if (videos.length) await rename(path.join(`${OUT}/video`, videos[0]), `${OUT}/video/discovery-and-board.webm`);

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
const mobilePage = await mobile.newPage();
for (const route of ["/feed", "/packages", "/open-source", "/challenges", "/career", "/documentation", "/environment"]) {
  await mobilePage.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
  await mobilePage.screenshot({ path: `${OUT}/shots/mobile-${route.slice(1)}.png`, fullPage: false });
}
await mobile.close();
await browser.close();
console.log("0.36 visual proof written to", OUT);
