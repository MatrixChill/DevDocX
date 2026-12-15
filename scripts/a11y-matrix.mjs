/**
 * Accessibility matrix: locale × theme × viewport, with axe-core on the real
 * dev server. Complements scripts/a11y-audit.mjs (one state, every page).
 *
 * Run with: node scripts/a11y-matrix.mjs
 * Writes docs/visual-audit/a11y-matrix.json. It is not a substitute for manual
 * testing with assistive technology or a physical mobile device.
 */
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const PAGES = [
  { path: "/", name: "home" },
  { path: "/explore", name: "explore" },
  { path: "/design", name: "design" },
  { path: "/prompts", name: "prompts" },
  { path: "/skills", name: "skills" },
  { path: "/nexus", name: "nexus" },
  { path: "/collections", name: "collections" },
  { path: "/vision", name: "vision" },
  { path: "/library", name: "library" },
  { path: "/video", name: "video" },
  { path: "/effects/ferrofluid", name: "ferrofluid" },
  { path: "/effects/volumetric-light", name: "volumetric-light" },
];
const LOCALES = ["pt", "en"];
const THEMES = ["ink", "paper"];
const VIEWPORTS = [
  { id: "desktop", width: 1280, height: 900 },
  { id: "mobile", width: 390, height: 844 },
];

await mkdir("docs/visual-audit", { recursive: true });
const browser = await chromium.launch();
const report = { generatedAt: new Date().toISOString(), states: [] };

for (const locale of LOCALES) {
  for (const theme of THEMES) {
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
      });
      await context.addCookies([{ name: "ddx-locale", value: locale, url: BASE }]);
      await context.addInitScript(
        ({ theme, locale }) => {
          try {
            localStorage.setItem("ddx-theme", theme);
            localStorage.setItem("ddx-locale", locale);
            localStorage.setItem("ddx-onboarding-skip", "yes");
            localStorage.setItem("ddx-preferences", JSON.stringify({ textSize: "large" }));
          } catch {
            /* ignore */
          }
        },
        { theme, locale },
      );
      const page = await context.newPage();
      for (const target of PAGES) {
        const id = `${locale}-${theme}-${viewport.id}`;
        try {
          await page.goto(`${BASE}${target.path}`, { waitUntil: "load", timeout: 45_000 });
          await page.locator("body").first().waitFor({ timeout: 10_000 });
          await page.waitForTimeout(350);
          // Audit the settled state: an element halfway through a fade has a
          // temporarily lower contrast and would report a false violation.
          await page.addStyleTag({
            content:
              "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important}",
          });
          const results = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();
          report.states.push({
            state: id,
            page: target.name,
            path: target.path,
            violations: results.violations.map((violation) => ({
              id: violation.id,
              impact: violation.impact,
              help: violation.help,
              nodes: violation.nodes.length,
              targets: violation.nodes.slice(0, 3).map((node) => node.target.join(" ")),
            })),
          });
        } catch (error) {
          report.states.push({
            state: id,
            page: target.name,
            path: target.path,
            error: error instanceof Error ? error.message : String(error),
          });
        }
      }
      await context.close();
    }
  }
}
await browser.close();

await writeFile("docs/visual-audit/a11y-matrix.json", JSON.stringify(report, null, 2) + "\n");

const totals = new Map();
for (const state of report.states) {
  for (const violation of state.violations ?? []) {
    const key = `${violation.id} (${violation.impact})`;
    totals.set(key, (totals.get(key) ?? 0) + violation.nodes);
  }
}
const errors = report.states.filter((state) => state.error);
console.log(`states=${report.states.length} errors=${errors.length}`);
for (const [rule, count] of [...totals.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`${rule}: ${count} node(s)`);
}
if (totals.size === 0) console.log("no axe violations in the matrix");
for (const state of errors.slice(0, 5)) console.log(`ERROR ${state.state} ${state.path}: ${state.error}`);
