import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3115";
const OUT = "docs/screenshots/ux-review";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const report = [];

async function context(viewport, skipOnboarding = true) {
  const ctx = await browser.newContext({ viewport, locale: "pt-PT" });
  if (skipOnboarding) {
    await ctx.addInitScript(() => {
      try {
        localStorage.setItem("ddx-onboarding-skip", "yes");
        localStorage.setItem("ddx-tour-v1", JSON.stringify({ version: 1, status: "dismissed", step: 0, seen: [] }));
      } catch {}
    });
  }
  return ctx;
}

async function visit(page, name, path, { fullPage = false, after } = {}) {
  const errors = [];
  const onError = (error) => errors.push(String(error));
  page.on("pageerror", onError);
  await page.goto(`${BASE}${path}`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  if (after) await after(page);
  const metrics = await page.evaluate(() => {
    const visible = (el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
    };
    const buttons = [...document.querySelectorAll("button")].filter(visible);
    const links = [...document.querySelectorAll("a")].filter(visible);
    const smallText = [...document.querySelectorAll("p, span, li, label, button")].filter((el) => {
      if (!visible(el) || !el.textContent?.trim()) return false;
      const size = parseFloat(getComputedStyle(el).fontSize);
      return size > 0 && size < 11;
    }).length;
    const main = document.querySelector("main") ?? document.body;
    const text = main.innerText.replace(/\s+/g, " ").trim();
    const emptyDemos = [...document.querySelectorAll(".ddx-demo")].filter((el) => visible(el) && (el.textContent ?? "").trim().length < 8).length;
    return {
      title: document.title,
      h1: [...document.querySelectorAll("h1")].map((h) => h.textContent?.trim()).filter(Boolean),
      buttons: buttons.length,
      links: links.length,
      smallText,
      overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      bodyChars: text.length,
      excerpt: text.slice(0, 260),
      emptyDemos,
      placeholderIssues: /\b(undefined|NaN|TODO|Lorem ipsum)\b/.test(text),
    };
  });
  const pathOut = `${OUT}/${name}.png`;
  await page.screenshot({ path: pathOut, fullPage });
  report.push({ name, path: pathOut, errors, ...metrics });
  return page;
}

// First visit without skipping onboarding.
{
  const ctx = await context({ width: 1440, height: 900 }, false);
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/home-new-visitor-1440.png`, fullPage: false });
  const modalText = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"], .onboarding, .ddx-tour, [data-tour]');
    return dialog ? (dialog.textContent ?? "").replace(/\s+/g, " ").slice(0, 600) : "";
  });
  report.push({ name: "home-new-visitor-1440", path: `${OUT}/home-new-visitor-1440.png`, modalText });
  await ctx.close();
}

{
  const ctx = await context({ width: 1440, height: 900 });
  const page = await ctx.newPage();
  await visit(page, "home-1440", "/");
  await visit(page, "design-1440", "/design");
  await visit(page, "design-platforms-1440", "/design/platforms");
  await visit(page, "gallery-shadcn-1440", "/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus");
  await visit(page, "reference-1440", "/design/reference", {
    after: async (p) => {
      await p.locator('input[type="file"]').setInputFiles("e2e/fixtures/references/dashboard.png");
      await p.getByRole("heading", { name: "Bento Grid", exact: true }).waitFor();
      await p.waitForTimeout(400);
    },
  });
  await visit(page, "favorites-1440", "/favorites");
  await visit(page, "mixer-1440", "/mixer");
  await visit(page, "workspace-1440", "/workspace");
  await visit(page, "assistant-1440", "/assistant");
  await visit(page, "security-ai-1440", "/security/ai");
  await visit(page, "dossier-shadcn-1440", "/resources/shadcn-ui");
  await ctx.close();
}

{
  const ctx = await context({ width: 390, height: 844 });
  const page = await ctx.newPage();
  await visit(page, "home-390", "/");
  await visit(page, "gallery-shadcn-390", "/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus");
  await visit(page, "reference-390", "/design/reference", {
    after: async (p) => {
      await p.locator('input[type="file"]').setInputFiles("e2e/fixtures/references/mobile.png");
      await p.getByRole("heading", { name: "Estética Apple", exact: true }).waitFor();
      await p.waitForTimeout(400);
    },
  });
  await visit(page, "mixer-390", "/mixer");
  await visit(page, "favorites-390", "/favorites");
  await ctx.close();
}

await browser.close();
for (const item of report) console.log(JSON.stringify(item));
