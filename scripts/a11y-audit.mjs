/**
 * Accessibility audit with axe-core, on the real dev server.
 * Run with: node scripts/a11y-audit.mjs
 * Writes docs/visual-audit/a11y.json. Not a substitute for manual testing
 * with assistive technology.
 */
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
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
];

await mkdir("docs/visual-audit", { recursive: true });
const browser = await chromium.launch();
const report = { generatedAt: new Date().toISOString(), pages: [] };

for (const target of PAGES) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ddx-onboarding-skip", "yes");
    } catch {
      /* ignore */
    }
  });
  await page.goto(`${BASE}${target.path}`, { waitUntil: "domcontentloaded", timeout: 45_000 });
  // Next prefetches links aggressively, so `networkidle` can never settle. The
  // audit only needs the hydrated DOM; give React one frame after load.
  await page.locator("html[data-library='ready'], body").first().waitFor({ timeout: 10_000 });
  // Let the longest staged entrance (240ms per node + 520ms) finish, so a
  // mid-fade node is not reported as a contrast failure.
  await page.waitForTimeout(1600);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  report.pages.push({
    ...target,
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
  await context.close();
}
await browser.close();

await writeFile("docs/visual-audit/a11y.json", JSON.stringify(report, null, 2));
for (const page of report.pages) {
  const critical = page.violations.filter((v) => v.impact === "critical").length;
  const serious = page.violations.filter((v) => v.impact === "serious").length;
  const rules = page.violations.map((v) => `${v.id}(${v.impact},${v.nodes})`).join(", ") || "none";
  console.log(`${page.name}: critical=${critical} serious=${serious} rules=${rules}`);
}
