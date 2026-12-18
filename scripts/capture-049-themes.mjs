/**
 * Release 049 visual matrix: three themes x five widths for home, platform
 * galleries index, one gallery deep link and the reference analyzer result.
 *
 * Run with the production server on BASE_URL (default 127.0.0.1:3115).
 * Writes screenshots and docs/visual-audit/release-049-themes.json.
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3115";
const OUT = "docs/screenshots/release-049-themes";
const THEMES = ["ink", "paper", "amoled"];
const WIDTHS = [320, 390, 768, 1440, 1920];

await mkdir(OUT, { recursive: true });
await mkdir("docs/visual-audit", { recursive: true });

const browser = await chromium.launch();
const report = { generatedAt: new Date().toISOString(), base: BASE, shots: [], themeMismatches: [] };

async function open(theme, width) {
  const height = width < 768 ? 844 : width < 1440 ? 1000 : 1080;
  const context = await browser.newContext({
    viewport: { width, height },
    locale: "pt-PT",
    reducedMotion: "reduce",
    deviceScaleFactor: 1,
  });
  await context.addInitScript((selected) => {
    try {
      localStorage.setItem("ddx-theme", selected);
      localStorage.setItem("ddx-onboarding-skip", "yes");
      localStorage.setItem("ddx-tour-v1", JSON.stringify({ version: 1, status: "dismissed", step: 0, seen: [] }));
      localStorage.removeItem("ddx-gallery-saved-v1");
    } catch {
      /* storage may be blocked */
    }
  }, theme);
  const page = await context.newPage();
  return { context, page };
}

async function capture(page, meta, name) {
  const metrics = await page.evaluate(() => {
    const visible = (el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
    };
    const emptyDemos = [...document.querySelectorAll(".ddx-demo")].filter((el) => visible(el) && (el.textContent ?? "").trim().length < 8).length;
    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
      theme: document.documentElement.dataset.theme ?? "",
      emptyDemos,
      text: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 180),
    };
  });
  const file = `${OUT}/${name}.png`;
  await page.screenshot({ path: file });
  if (metrics.theme !== meta.theme) report.themeMismatches.push(name);
  report.shots.push({ name, file, ...meta, ...metrics });
}

for (const theme of THEMES) {
  for (const width of WIDTHS) {
    // Home.
    {
      const { context, page } = await open(theme, width);
      await page.goto(`${BASE}/`, { waitUntil: "load" });
      await page.waitForTimeout(500);
      await capture(page, { page: "home", theme, width }, `home-${theme}-${width}`);
      await context.close();
    }
    // Platforms index.
    {
      const { context, page } = await open(theme, width);
      await page.goto(`${BASE}/design/platforms`, { waitUntil: "load" });
      await page.waitForTimeout(500);
      await capture(page, { page: "platforms", theme, width }, `platforms-${theme}-${width}`);
      await context.close();
    }
    // Platform gallery deep link.
    {
      const { context, page } = await open(theme, width);
      await page.goto(`${BASE}/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus`, { waitUntil: "load" });
      await page.waitForTimeout(700);
      await capture(page, { page: "gallery", theme, width }, `gallery-${theme}-${width}`);
      await context.close();
    }
    // Reference analyzer after a real local upload.
    {
      const { context, page } = await open(theme, width);
      await page.goto(`${BASE}/design/reference`, { waitUntil: "load" });
      await page.locator('input[type="file"]').setInputFiles("e2e/fixtures/references/dashboard.png");
      await page.getByText("Paleta medida").waitFor();
      await page.waitForTimeout(500);
      await page.locator('[aria-labelledby="ref-style-title"]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await capture(page, { page: "reference", theme, width }, `reference-${theme}-${width}`);
      await context.close();
    }
  }
  console.log(`theme ${theme}: done`);
}

await browser.close();
await writeFile("docs/visual-audit/release-049-themes.json", JSON.stringify(report, null, 2));
const overflow = report.shots.filter((shot) => shot.overflowX);
console.log(`screenshots: ${report.shots.length}`);
console.log(`horizontal overflow: ${overflow.length ? overflow.map((s) => s.name).join(", ") : "none"}`);
console.log(`theme mismatches: ${report.themeMismatches.length}`);
console.log(`empty demos: ${report.shots.filter((shot) => shot.emptyDemos > 0).length}`);
