import { describe, expect, it } from "vitest";
import {
  MIXER_PALETTES,
  MIXER_PALETTE_BY_ID,
  MIXER_PRESETS,
  buildMixerHtml,
  buildMixerJson,
  buildMixerPrompt,
  buildMixerTokensCss,
  clampNumber,
  defaultRecipe,
  mixerFilename,
  mixerTokens,
  presetRecipe,
} from "@/lib/mixer";

describe("creative mixer", () => {
  const recipe = {
    ...defaultRecipe(),
    name: "Estúdio Aurora",
    headline: "Luz sobre matéria.",
    sub: "Uma landing com vidro e orbe.",
    palette: "aurora" as const,
    orb: { on: true, size: 47, tone: "cool" as const, glow: 63 },
    aura: { on: true, intensity: 71 },
    particles: { on: true, density: 33 },
    glass: { blur: 37, tint: 41, border: 58, radius: 19 },
    type: { family: "mono" as const, scale: 118, tracking: -5 },
    motion: "reduced" as const,
  };

  it("keeps every chosen value in the CSS tokens", () => {
    const tokens = mixerTokens(recipe);
    expect(tokens["--mx-orb-size"]).toBe("47%");
    expect(tokens["--mx-orb-glow"]).toBe("63%");
    expect(tokens["--mx-aura"]).toBe("0.71");
    expect(tokens["--mx-particles"]).toBe("0.33");
    expect(tokens["--mx-glass-blur"]).toBe("37px");
    expect(tokens["--mx-glass-tint"]).toBe("0.41");
    expect(tokens["--mx-glass-border"]).toBe("0.58");
    expect(tokens["--mx-radius"]).toBe("19px");
    expect(tokens["--mx-type-scale"]).toBe("1.18");
    expect(tokens["--mx-tracking"]).toBe("-0.05em");
    expect(tokens["--mx-type-family"]).toContain("JetBrains Mono");
    expect(tokens["--mx-type-family"]).not.toContain("var(--font-");
    expect(tokens["--mx-texture"]).toBe("0.32");
    expect(tokens["--mx-accent"]).toBe(MIXER_PALETTES.find((p) => p.id === "aurora")?.accent);
  });

  it("localises the default recipe and preset names", () => {
    expect(defaultRecipe("pt").name).toBe("Nebulosa landing");
    expect(defaultRecipe("en").name).toBe("Nebula landing");
    const preset = MIXER_PRESETS.find((entry) => entry.id === "cobalt-editorial")!;
    expect(presetRecipe(preset, "pt").name).toBe("Editorial cobalto");
    expect(presetRecipe(preset, "en").name).toBe("Cobalt editorial");
    const css = buildMixerTokensCss(recipe);
    expect(css).not.toContain("var(--font-");
  });

  it("exports the material overlay and the headline motion", () => {
    const css = buildMixerTokensCss({ ...recipe, texture: { type: "halftone", amount: 24 }, kinetic: "shimmer" });
    expect(css).toContain("--mx-texture: 0.24;");
    expect(css).toContain("Material overlay: halftone at 24% opacity");
    expect(css).toContain("Headline motion: shimmer");
    for (const locale of ["pt", "en"] as const) {
      const prompt = buildMixerPrompt({ ...recipe, texture: { type: "scan", amount: 38 }, kinetic: "rise" }, locale);
      expect(prompt).toMatch(/scan|varrimento/i);
      expect(prompt).toContain("38%");
      expect(prompt).toMatch(/rise|Entrada/i);
    }
  });

  it("gives the grain cinema preset its own material", () => {
    const preset = MIXER_PRESETS.find((entry) => entry.id === "grain-cinema");
    expect(preset).toBeTruthy();
    expect(preset!.recipe.texture).toEqual({ type: "grain", amount: 46 });
    expect(preset!.recipe.kinetic).toBe("rise");
  });

  it("ships the cobalt editorial preset with its own tokens", () => {
    const preset = MIXER_PRESETS.find((entry) => entry.id === "cobalt-editorial");
    expect(preset).toBeTruthy();
    expect(MIXER_PALETTE_BY_ID.get("cobalt")?.accent).toBe("#6ea8ff");
    const tokens = mixerTokens(preset!.recipe);
    expect(tokens["--mx-accent"]).toBe("#6ea8ff");
    expect(tokens["--mx-type-scale"]).toBe("1.18");
  });

  it("writes a CSS file whose values match the recipe", () => {
    const css = buildMixerTokensCss(recipe);
    expect(css).toContain("--mx-glass-blur: 37px;");
    expect(css).toContain("--mx-type-scale: 1.18;");
    expect(css).toContain("--mx-radius: 19px;");
    expect(css).toContain("Palette: aurora");
    expect(css.trim().endsWith("*/")).toBe(true);
  });

  it("writes a standalone HTML recipe with the chosen material and no external asset", () => {
    const html = buildMixerHtml({ ...recipe, headline: "Luz <script>alert(1)</script>" });
    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).toContain("--mx-glass-blur: 37px;");
    expect(html).toContain("--mx-texture: 0.32;");
    expect(html).toContain("mx-rise");
    expect(html).toContain("ui-monospace");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
    // The SVG namespace is a string, not a request; only real references count.
    expect(html).not.toMatch(/(?:src|href)=["']https?:/);
    expect(html).not.toMatch(/url\(["']?https?:/);
    expect(html).not.toContain("var(--font-");
    // Without color-mix() the solid declarations must still paint.
    expect(html).toContain("background: var(--mx-bg);\n        background:\n");
    expect(html).toContain("background: var(--mx-surface);\n        background: color-mix");
    expect(html).toContain("@media (max-width: 520px)");
  });

  it("keeps the four stage layouts and the particle field in the export", () => {
    const base = { ...recipe, particles: { on: true, density: 100 }, headline: "Título" };
    const markers = {
      landing: ["Começar grátis", "particles", "spark"],
      portfolio: ["Identidade", "works"],
      dashboard: ["Receita", "metrics", "chart"],
      ai: ["Agente online", "composer", "bubble user"],
    } as const;
    for (const [scenario, expected] of Object.entries(markers)) {
      const html = buildMixerHtml({ ...base, scenario: scenario as typeof base.scenario });
      for (const marker of expected) expect(html, `${scenario}:${marker}`).toContain(marker);
    }
    expect(buildMixerHtml(base, "en")).toContain('<html lang="en">');
    expect(buildMixerHtml(base, "en")).toContain("Start free");
  });

  it("writes JSON that round-trips the exact recipe", () => {
    const parsed = JSON.parse(buildMixerJson(recipe));
    expect(parsed.format).toBe("devdocx-creative-mixer");
    expect(parsed.version).toBe(1);
    expect(parsed.recipe).toEqual(recipe);
    expect(parsed.tokens["--mx-orb-size"]).toBe("47%");
  });

  it("writes a prompt with the copy, the palette and the numbers", () => {
    for (const locale of ["pt", "en"] as const) {
      const prompt = buildMixerPrompt(recipe, locale);
      expect(prompt).toContain("Luz sobre matéria.");
      expect(prompt).toContain("Uma landing com vidro e orbe.");
      expect(prompt).toContain("37px");
      expect(prompt).toContain("118%");
      expect(prompt).toContain("-0.05em");
      expect(prompt).toContain(":root {");
      expect(prompt).toContain("prefers-reduced-motion");
    }
  });

  it("clamps numbers instead of trusting input", () => {
    expect(clampNumber(120, 0, 100, 50)).toBe(100);
    expect(clampNumber(-4, 0, 100, 50)).toBe(0);
    expect(clampNumber("33.6", 0, 100, 50)).toBe(34);
    expect(clampNumber("nope", 0, 100, 50)).toBe(50);
    expect(clampNumber(undefined, 0, 100, 50)).toBe(50);
  });

  it("names files from the recipe name", () => {
    expect(mixerFilename(recipe, "md")).toBe("devdocx-mixer-estudio-aurora.md");
    expect(mixerFilename({ ...recipe, name: "   " }, "json")).toBe("devdocx-mixer-mixer-recipe.json");
  });

  it("gives every palette a full set of colours", () => {
    for (const palette of MIXER_PALETTES) {
      for (const key of ["background", "surface", "accent", "accentAlt", "text", "muted", "line"] as const) {
        expect(palette[key], `${palette.id}.${key}`).toMatch(/^#|^rgba/);
      }
    }
  });
});
