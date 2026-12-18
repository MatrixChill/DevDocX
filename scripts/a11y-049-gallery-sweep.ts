/**
 * Axe sweep over all 60 gallery experiences in the paper theme (desktop).
 * Checks that every interactive demo keeps WCAG AA contrast and semantics
 * after the per-accent ink fix.
 *
 * Run: BASE_URL=http://127.0.0.1:3115 npx tsx scripts/a11y-049-gallery-sweep.ts
 */
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { PLATFORM_GALLERIES } from "../lib/platform-galleries";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3115";

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "pt-PT" });
  await context.addInitScript(() => {
    try {
      localStorage.setItem("ddx-theme", "paper");
      localStorage.setItem("ddx-onboarding-skip", "yes");
      localStorage.setItem("ddx-tour-v1", JSON.stringify({ version: 1, status: "dismissed", step: 0, seen: [] }));
      localStorage.removeItem("ddx-gallery-saved-v1");
    } catch {
      /* ignore */
    }
  });
  const page = await context.newPage();
  const rows: { item: string; gallery: string; violations: { id: string; impact?: string | null; targets: string[] }[] }[] = [];

  for (const gallery of PLATFORM_GALLERIES) {
    for (const item of gallery.items.filter((entry) => entry.kind === "experience")) {
      const path = `/design/platforms/${gallery.slug}?item=${encodeURIComponent(item.id)}`;
      await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 45_000 });
      await page.waitForTimeout(500);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      if (results.violations.length > 0) {
        rows.push({
          item: item.id,
          gallery: gallery.slug,
          violations: results.violations.map((violation) => ({
            id: violation.id,
            impact: violation.impact,
            targets: violation.nodes.slice(0, 4).map((node) => `${node.target.join(" ")} :: ${(node.failureSummary ?? "").replace(/\s+/g, " ").slice(0, 180)}`),
          })),
        });
      }
    }
  }

  await browser.close();
  await mkdir("docs/visual-audit", { recursive: true });
  await writeFile("docs/visual-audit/a11y-049-gallery-sweep.json", JSON.stringify({ generatedAt: new Date().toISOString(), theme: "paper", rows }, null, 2));
  console.log(`experiences checked: ${PLATFORM_GALLERIES.reduce((sum, entry) => sum + entry.items.filter((item) => item.kind === "experience").length, 0)}`);
  console.log(`with violations: ${rows.length}`);
  for (const row of rows) console.log(`${row.item}: ${row.violations.map((v) => `${v.id}(${v.targets.join(" | ")})`).join("; ")}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
