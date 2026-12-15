import { chromium } from "playwright";

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));

await page.goto("http://127.0.0.1:3100/design/textures", { waitUntil: "networkidle" });
await page.waitForTimeout(2000);
await page.getByRole("tab", { name: "Normal" }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: "artifacts/studio-035/textures-normal-strong.jpeg", type: "jpeg", quality: 68 });

await page.goto("http://127.0.0.1:3100/design/typography?font=fraunces", { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await page.locator(".ts-glyphs").scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await page.screenshot({ path: "artifacts/studio-035/typography-glyphs.jpeg", type: "jpeg", quality: 68 });

await page.goto("http://127.0.0.1:3100/design/color", { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.locator(".cs-swatch input[type=color]").nth(4).fill("#08120c");
await page.waitForTimeout(300);
console.log("WARN", await page.locator(".cs-contrast-warning").innerText().catch(() => "none"));
await page.locator(".cs-contrast-warning").scrollIntoViewIfNeeded().catch(() => {});
await page.screenshot({ path: "artifacts/studio-035/color-contrast-warning.jpeg", type: "jpeg", quality: 68 });

await page.goto("http://127.0.0.1:3100/", { waitUntil: "domcontentloaded" });
await page.evaluate(() => {
  const now = new Date().toISOString();
  const refs = ["font:fraunces", "icon:lucide-house", "material:liquid-glass", "texture:oak", "video:holographic-title"].map((ref) => ({ ref, addedAt: now }));
  localStorage.setItem("ddx-saved-v1", JSON.stringify({
    version: 1,
    items: refs,
    collections: [{ id: "c-aurora", name: "Aurora board", items: refs.map((entry) => entry.ref), note: "Identity with real values.", tags: ["aurora"], createdAt: now, updatedAt: now }],
  }));
});
await page.goto("http://127.0.0.1:3100/favorites", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Aurora board/ }).click();
await page.waitForTimeout(300);
await page.locator(".saved-board").scrollIntoViewIfNeeded();
await page.screenshot({ path: "artifacts/studio-035/creative-board-exports.jpeg", type: "jpeg", quality: 68 });

console.log("ERRORS", JSON.stringify(errors));
await browser.close();
