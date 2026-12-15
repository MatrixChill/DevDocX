/**
 * Capture the authentic Material Studio thumbnails once, from the real
 * three.js renderer, and store them as static PNG files.
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3101";
const OUT = "public/materials/thumbs";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${BASE}/design/materials`, { waitUntil: "networkidle" });
await page.locator(".ms-gallery").scrollIntoViewIfNeeded();
await page.waitForFunction(() => document.querySelectorAll(".ms-card__thumb img").length >= 18, null, { timeout: 60_000 });
const thumbs = await page.evaluate(() =>
  [...document.querySelectorAll(".ms-card")].map((card) => {
    const button = card.querySelector(".ms-card__main");
    const img = card.querySelector(".ms-card__thumb img");
    const name = card.querySelector(".ms-card__name")?.textContent ?? "";
    return { name, src: img?.getAttribute("src") ?? "" };
  }),
);
let saved = 0;
for (const thumb of thumbs) {
  if (!thumb.src.startsWith("data:image/png;base64,")) continue;
  const id = thumb.name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  await writeFile(`${OUT}/${id}.png`, Buffer.from(thumb.src.split(",")[1], "base64"));
  saved += 1;
}
await browser.close();
console.log(JSON.stringify({ saved, names: thumbs.map((entry) => entry.name) }, null, 2));
