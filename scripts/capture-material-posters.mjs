/**
 * Capture a real 3D poster for every material from the activated viewport.
 * These are screenshots of the same three.js scene, not catalogue art.
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3101";
const OUT = "public/materials/posters";
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
await page.goto(`${BASE}/design/materials`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Ativar viewport 3D" }).click();
await page.locator(".ms-viewport[data-webgl-ready=true]").waitFor({ timeout: 30_000 });
// Element screenshots include anything painted above the element. Hide the
// fixed site header so a poster contains only the 3D viewport.
await page.addStyleTag({
  content: ".poster-capture * { visibility: hidden !important; } .poster-capture .ms-viewport canvas { visibility: visible !important; }",
});
const count = await page.locator(".ms-card__main").count();
const ids = [];
for (let index = 0; index < count; index += 1) {
  await page.locator(".ms-card__main").nth(index).click();
  await page.waitForTimeout(450);
  const id = await page.locator(".ms-viewport").getAttribute("data-material");
  if (!id) continue;
  await page.evaluate(() => document.body.classList.add("poster-capture"));
  const png = `${OUT}/${id}.png`;
  await page.locator(".ms-viewport canvas").screenshot({ path: png });
  await sharp(png).webp({ quality: 82, effort: 5 }).toFile(`${OUT}/${id}.webp`);
  await page.evaluate(() => document.body.classList.remove("poster-capture"));
  ids.push(id);
}
await browser.close();
console.log(JSON.stringify({ saved: ids.length, ids }, null, 2));
