/**
 * Release 049 accessibility matrix: 3 themes x 2 viewports on the new release
 * surfaces, including the reference analyzer result state.
 *
 * Run: BASE_URL=http://127.0.0.1:3115 node scripts/a11y-049-themes.mjs
 * Writes docs/visual-audit/a11y-049-themes.json.
 */
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3115";
const THEMES = ["ink", "paper", "amoled"];
const VIEWPORTS = [
  { id: "desktop", width: 1280, height: 900 },
  { id: "mobile", width: 390, height: 844 },
];
const PAGES = [
  { path: "/", name: "home" },
  { path: "/design/platforms", name: "platforms" },
  { path: "/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus", name: "gallery" },
  { path: "/design/reference", name: "reference" },
];

await mkdir("docs/visual-audit", { recursive: true });
const browser = await chromium.launch();
const report = { generatedAt: new Date().toISOString(), base: BASE, states: [] };

for (const theme of THEMES) {
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, locale: "pt-PT" });
    await context.addInitScript((selected) => {
      try {
        localStorage.setItem("ddx-theme", selected);
        localStorage.setItem("ddx-onboarding-skip", "yes");
        localStorage.setItem("ddx-tour-v1", JSON.stringify({ version: 1, status: "dismissed", step: 0, seen: [] }));
      } catch {
        /* ignore */
      }
    }, theme);
    const page = await context.newPage();
    for (const target of PAGES) {
      await page.goto(`${BASE}${target.path}`, { waitUntil: "domcontentloaded", timeout: 45_000 });
      await page.waitForTimeout(target.name === "gallery" ? 900 : 700);
      const states = [{ name: target.name }];
      if (target.name === "reference") {
        await page.locator('input[type="file"]').setInputFiles("e2e/fixtures/references/dashboard.png");
        await page.getByText("Paleta medida").waitFor();
        await page.waitForTimeout(500);
        states.push({ name: "reference-result" });
      }
      for (const state of states) {
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        report.states.push({
          theme,
          viewport: viewport.id,
          page: state.name,
          path: target.path,
          violations: results.violations.map((violation) => ({
            id: violation.id,
            impact: violation.impact,
            help: violation.help,
            nodes: violation.nodes.length,
            targets: violation.nodes.slice(0, 3).map((node) => node.target.join(" ")),
          })),
          passes: results.passes.length,
          incomplete: results.incomplete.length,
        });
      }
    }
    await context.close();
  }
}

await browser.close();
await writeFile("docs/visual-audit/a11y-049-themes.json", JSON.stringify(report, null, 2));
const bad = report.states.filter((state) => state.violations.length > 0);
for (const state of report.states) {
  const rules = state.violations.map((v) => `${v.id}(${v.impact},${v.nodes})`).join(", ") || "none";
  console.log(`${state.theme} ${state.viewport} ${state.page}: ${rules}`);
}
console.log(`states=${report.states.length} withViolations=${bad.length}`);
