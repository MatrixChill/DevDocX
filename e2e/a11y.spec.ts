import { test, expect, type Page, type TestInfo } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PAGES = [
  { path: "/", name: "home" },
  { path: "/explore", name: "explore" },
  { path: "/collections", name: "collections" },
  { path: "/tutorials", name: "tutorials" },
  { path: "/tutorials/primeira-semana", name: "trail" },
  { path: "/assistant", name: "assistant" },
  { path: "/design", name: "design" },
  { path: "/design/typography", name: "typography-studio" },
  { path: "/design/color", name: "color-studio" },
  { path: "/design/icons", name: "icon-studio" },
  { path: "/design/materials", name: "material-studio" },
  { path: "/design/textures", name: "texture-studio" },
  { path: "/design/components/liquid-button", name: "component-detail" },
  { path: "/design/platforms", name: "platform-galleries" },
  { path: "/design/platforms/shadcn-ui", name: "platform-gallery" },
  { path: "/design/reference", name: "reference-image" },
  { path: "/security/ai", name: "ai-security-lab" },
  { path: "/prompts", name: "prompts" },
  { path: "/prompts/refinar-interface-existente", name: "prompt" },
  { path: "/prompts/studio", name: "studio" },
  { path: "/prompts/desktop-apple-liquid-glass", name: "prompt-038" },
  { path: "/glossary", name: "glossary" },
  { path: "/start", name: "start" },
  { path: "/settings", name: "settings" },
  { path: "/skills", name: "skills" },
  { path: "/effects", name: "effects" },
  { path: "/effects/liquid-glass", name: "effect" },
  { path: "/effects/fluid-ink", name: "fluid-ink" },
  { path: "/effects/dispersion", name: "dispersion" },
  { path: "/effects/magnetic-field", name: "magnetic-field" },
  { path: "/effects/type-particles", name: "type-particles" },
  { path: "/effects/lab", name: "signature-lab" },
  { path: "/effects/lab/fluid-orb", name: "signature-lab-effect" },
  { path: "/design/recipes", name: "recipes" },
  { path: "/vision", name: "vision" },
  { path: "/workspace", name: "workspace" },
  { path: "/nexus", name: "nexus" },
  { path: "/library", name: "library" },
  { path: "/library/source", name: "library-sources" },
  { path: "/library/source/reactbits", name: "library-source" },
  { path: "/library/world/glass", name: "world-glass" },
  { path: "/library/inspiration", name: "inspiration-gallery" },
  { path: "/library/coverage", name: "library-coverage" },
  { path: "/library/item/effect-particle-text", name: "library-lab" },
  { path: "/library/item/effect-reactbits-aurora", name: "library-038-external" },
  { path: "/video", name: "video" },
  { path: "/security", name: "security-hub" },
  { path: "/security/lab", name: "security-lab" },
  { path: "/security/research", name: "security-research" },
  { path: "/security/knowledge", name: "security-knowledge" },
  { path: "/apis", name: "api-hub" },
  { path: "/apis/playground", name: "api-playground" },
  { path: "/apis/open-meteo", name: "api-detail" },
  { path: "/communities", name: "communities" },
  { path: "/sdks", name: "sdks" },
  { path: "/services", name: "services" },
  { path: "/ideas", name: "ideas" },
  { path: "/ideas/weather-dashboard", name: "idea-detail" },
  { path: "/library/3d", name: "library-3d" },
  { path: "/feed", name: "developer-feed" },
  { path: "/packages", name: "package-explorer" },
  { path: "/open-source", name: "open-source-hub" },
  { path: "/challenges", name: "challenges" },
  { path: "/career", name: "career-hub" },
  { path: "/documentation", name: "documentation-hub" },
  { path: "/environment", name: "environment-builder" },
  { path: "/brands", name: "brand-coverage" },
  { path: "/mixer", name: "creative-mixer" },
];

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function scan(page: Page, testInfo: TestInfo, includeSelector?: string) {
  // Modal scans are scoped to the dialog: the 68 route scans cover the full
  // pages, and whole-document axe runs with a backdrop-filter modal open crash
  // the Firefox headless SWGL renderer.
  const builder = new AxeBuilder({ page }).withTags(TAGS);
  if (includeSelector) builder.include(includeSelector);
  const results = await builder.analyze();
  const critical = results.violations.filter((violation) => violation.impact === "critical");
  const serious = results.violations.filter((violation) => violation.impact === "serious");
  await testInfo.attach("axe-violations", {
    body: JSON.stringify({ critical, serious }, null, 2),
    contentType: "application/json",
  });
  // Critical and serious violations block the run.
  expect([...critical, ...serious].map((violation) => violation.id)).toEqual([]);
}

for (const target of PAGES) {
  test(`axe scan: ${target.name}`, async ({ page }, testInfo) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("ddx-onboarding-skip", "yes");
      } catch {
        /* ignore */
      }
    });
    await page.goto(target.path, { waitUntil: "domcontentloaded" });
    await page.locator("main, body").first().waitFor({ timeout: 10_000 });
    // Let entrance transitions finish before measuring contrast.
    await page.waitForTimeout(600);
    await scan(page, testInfo);
  });
}

test("axe scan and focus trap: onboarding dialog", async ({ page }, testInfo) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector('html[data-hydrated="true"]', { timeout: 10_000 });
  await page.locator(".app-rail__foot button").first().click();
  const dialog = page.locator('[role="dialog"]');
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(250);

  const focusInside = await page.evaluate(() =>
    Boolean(document.activeElement?.closest('[role="dialog"]')),
  );
  expect(focusInside).toBe(true);

  // Tab and Shift+Tab stay inside the modal.
  for (let index = 0; index < 12; index += 1) await page.keyboard.press("Tab");
  expect(
    await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]'))),
  ).toBe(true);
  await page.keyboard.press("Shift+Tab");
  expect(
    await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]'))),
  ).toBe(true);

  await scan(page, testInfo, '[role="dialog"]');

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("axe scan, focus trap and focus return: command palette", async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ddx-onboarding-skip", "yes");
    } catch {
      /* ignore */
    }
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector('html[data-hydrated="true"]', { timeout: 10_000 });
  await page.locator("button.search-trigger").click();
  const dialog = page.locator('[role="dialog"]');
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(250);

  const inputFocused = await page.evaluate(
    () => document.activeElement?.tagName === "INPUT" && Boolean(document.activeElement.closest('[role="dialog"]')),
  );
  expect(inputFocused).toBe(true);

  for (let index = 0; index < 12; index += 1) await page.keyboard.press("Tab");
  expect(
    await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]'))),
  ).toBe(true);

  await scan(page, testInfo, '[role="dialog"]');

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  const returned = await page.evaluate(
    () => document.activeElement?.classList.contains("search-trigger") ?? false,
  );
  expect(returned).toBe(true);
});
