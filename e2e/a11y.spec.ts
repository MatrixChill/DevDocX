import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PAGES = [
  { path: "/", name: "home" },
  { path: "/explore", name: "explore" },
  { path: "/tutorials/primeira-semana", name: "trail" },
  { path: "/assistant", name: "assistant" },
  { path: "/library", name: "library" },
  { path: "/library/source/reactbits", name: "library source" },
  { path: "/library/source", name: "library sources index" },
  { path: "/brands", name: "brand coverage" },
  { path: "/mixer", name: "creative mixer" },
];

/**
 * Critical violations fail the run. Serious ones are reported so they can be
 * triaged, because some originate in third-party demo surfaces.
 */
for (const target of PAGES) {
  test(`axe scan: ${target.name}`, async ({ page }, testInfo) => {
    await page.goto(target.path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const critical = results.violations.filter((violation) => violation.impact === "critical");
    const serious = results.violations.filter((violation) => violation.impact === "serious");
    await testInfo.attach("axe-violations", {
      body: JSON.stringify({ critical, serious }, null, 2),
      contentType: "application/json",
    });
    expect(critical.map((violation) => violation.id)).toEqual([]);
  });
}
