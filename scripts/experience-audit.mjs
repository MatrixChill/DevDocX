/**
 * Autonomous experience audit.
 *
 * Two measured checks, run against a real server:
 *
 * 1. Rendered contrast — every visible text element on key pages, in the three
 *    themes (ink, paper, amoled), gets its effective foreground and background
 *    colour computed and its WCAG 2.2 AA ratio checked (4.5 normal, 3.0 large).
 *    Text over a gradient or image is counted as "unmeasured", never as a pass.
 * 2. Colour coherence — the route light and the click veil must use the accent
 *    family; per-section hex hues fail the check.
 *
 * Run: BASE_URL=http://127.0.0.1:3000 node scripts/experience-audit.mjs
 * Writes docs/visual-audit/experience.json. Not a substitute for manual review.
 */
import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const PAGES = [
  { path: "/", name: "home" },
  { path: "/explore", name: "explore" },
  { path: "/design", name: "design" },
  { path: "/library", name: "library" },
  { path: "/assistant", name: "assistant" },
  { path: "/settings", name: "settings" },
];
const THEMES = ["ink", "paper", "amoled"];

// ---- 1. Colour coherence (static) -----------------------------------------
const coherence = [];
const globals = await readFile("app/globals.css", "utf8");
const veil = await readFile("components/route-veil.tsx", "utf8");
if (/\[data-route="[^"]+"\]\s*\{\s*--route-a:\s*#/.test(globals)) {
  coherence.push("route light defines per-section hex hues in app/globals.css");
}
if (/\.route-veil\[data-tone=/.test(globals)) {
  coherence.push("click veil defines per-section hex hues in app/globals.css");
}
if (/\bTONES\b/.test(veil)) {
  coherence.push("click veil keeps a per-section TONES map in components/route-veil.tsx");
}
if (!/--veil-accent:\s*var\(--accent\)/.test(globals)) {
  coherence.push("click veil no longer defaults to var(--accent) in app/globals.css");
}

// ---- 2. Rendered contrast (browser) ---------------------------------------
await mkdir("docs/visual-audit", { recursive: true });
const browser = await chromium.launch();
const report = {
  generatedAt: new Date().toISOString(),
  base: BASE,
  coherence: { passed: coherence.length === 0, issues: coherence },
  pages: [],
};
let totalFailures = 0;

for (const theme of THEMES) {
  for (const target of PAGES) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      reducedMotion: "reduce",
      colorScheme: theme === "paper" ? "light" : "dark",
    });
    const page = await context.newPage();
    await page.addInitScript(
      ({ theme: chosen }) => {
        try {
          localStorage.setItem("ddx-onboarding-skip", "yes");
          localStorage.setItem("ddx-theme", chosen);
          localStorage.setItem(
            "ddx-preferences",
            JSON.stringify({ textSize: "normal", transparency: "reduced", focus: true, quality: "off" }),
          );
        } catch {
          /* storage may be blocked */
        }
      },
      { theme },
    );
    await page.goto(`${BASE}${target.path}`, { waitUntil: "domcontentloaded", timeout: 45_000 });
    await page.waitForTimeout(900);
    const result = await page.evaluate(() => {
      const parse = (value) => {
        const match = String(value).match(/rgba?\(([^)]+)\)/);
        if (!match) return null;
        const parts = match[1]
          .split(/[,\s/]+/)
          .filter(Boolean)
          .map(Number);
        return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
      };
      const blend = (top, bottom) => ({
        r: top.r * top.a + bottom.r * (1 - top.a),
        g: top.g * top.a + bottom.g * (1 - top.a),
        b: top.b * top.a + bottom.b * (1 - top.a),
        a: 1,
      });
      const luminance = ({ r, g, b }) => {
        const channel = (value) => {
          const c = value / 255;
          return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
      };
      const contrast = (first, second) => {
        const l1 = luminance(first);
        const l2 = luminance(second);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };

      // Walk up for solid background layers. A gradient or image behind the text
      // makes the exact pixel colour unknown, so the element is not measured.
      const backgroundOf = (element) => {
        const layers = [];
        let node = element;
        while (node && node.nodeType === 1) {
          const style = getComputedStyle(node);
          if (style.backgroundImage && style.backgroundImage !== "none") return null;
          const bg = parse(style.backgroundColor);
          if (bg && bg.a > 0) {
            layers.push(bg);
            if (bg.a >= 0.999) break;
          }
          node = node.parentElement;
        }
        const rootBg = parse(getComputedStyle(document.documentElement).backgroundColor);
        let base;
        if (layers.length > 0 && layers[layers.length - 1].a >= 0.999) {
          base = layers[layers.length - 1];
          for (let index = layers.length - 2; index >= 0; index -= 1) {
            base = blend(layers[index], base);
          }
          return base;
        }
        if (!rootBg || rootBg.a < 0.999) return null;
        base = rootBg;
        for (let index = layers.length - 1; index >= 0; index -= 1) {
          base = blend(layers[index], base);
        }
        return base;
      };

      const skippedParents = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "OPTION", "TITLE", "TEMPLATE"]);
      const failures = [];
      const seen = new Set();
      let checked = 0;
      let unmeasured = 0;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const text = (node.nodeValue ?? "").replace(/\s+/g, " ").trim();
        if (!text) continue;
        const element = node.parentElement;
        if (!element || seen.has(element) || skippedParents.has(element.tagName)) continue;
        seen.add(element);
        if (element.closest("[aria-hidden='true']")) continue;
        const style = getComputedStyle(element);
        if (style.visibility === "hidden" || style.display === "none") continue;
        const rect = element.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        let opacity = 1;
        let ancestor = element;
        while (ancestor) {
          opacity *= Number.parseFloat(getComputedStyle(ancestor).opacity) || 0;
          ancestor = ancestor.parentElement;
        }
        if (opacity < 0.05) continue;
        const fg = parse(style.color);
        if (!fg) continue;
        const bg = backgroundOf(element);
        if (!bg) {
          unmeasured += 1;
          continue;
        }
        const effectiveFg = blend({ ...fg, a: fg.a * opacity }, bg);
        const ratio = contrast(effectiveFg, bg);
        const px = Number.parseFloat(style.fontSize) || 16;
        const weight = Number.parseInt(style.fontWeight, 10) || 400;
        const large = px >= 24 || (px >= 18.66 && weight >= 700);
        const minimum = large ? 3 : 4.5;
        checked += 1;
        if (ratio < minimum) {
          failures.push({
            text: text.slice(0, 70),
            tag: element.tagName.toLowerCase(),
            className:
              typeof element.className === "string" ? element.className.slice(0, 110) : "",
            ratio: Number(ratio.toFixed(2)),
            minimum,
            fontSize: Number(px.toFixed(1)),
            color: style.color,
            background: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`,
          });
        }
      }
      failures.sort((a, b) => a.ratio - b.ratio);
      return { checked, unmeasured, failures: failures.slice(0, 25), failureCount: failures.length };
    });
    totalFailures += result.failureCount;
    report.pages.push({ theme, ...target, ...result });
    console.log(
      `${theme.padEnd(6)} ${target.name.padEnd(10)} checked=${String(result.checked).padStart(3)} unmeasured=${String(
        result.unmeasured,
      ).padStart(3)} failures=${result.failureCount}`,
    );
    await context.close();
  }
}
await browser.close();

await writeFile("docs/visual-audit/experience.json", JSON.stringify(report, null, 2));
console.log(`Coherence: ${coherence.length === 0 ? "pass" : coherence.join("; ")}`);
for (const page of report.pages) {
  for (const failure of page.failures.slice(0, 4)) {
    console.log(
      `  [${page.theme}/${page.name}] ${failure.ratio} < ${failure.minimum} (${failure.fontSize}px) "${failure.text}" ${failure.color} on ${failure.background}`,
    );
  }
}
if (coherence.length > 0 || totalFailures > 0) {
  process.exitCode = 1;
}
