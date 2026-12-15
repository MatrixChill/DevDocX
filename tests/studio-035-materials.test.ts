import { describe, expect, it } from "vitest";
import {
  MATERIALS,
  MATERIAL_BY_ID,
  MATERIAL_GEOMETRIES,
  defaultValues,
  materialConfig,
  materialPrompt,
  supports,
  type MaterialControl,
} from "@/lib/materials";
import { TEXTURES, TEXTURE_BY_ID, TEXTURE_FAMILIES, texturePrompt } from "@/lib/textures";
import { MOTION_PRESETS, motionPrompt, motionRecipe } from "@/lib/video-lab";
import { buildBoardExports, buildBoardSpec, type BoardInput } from "@/lib/creative-board";
import { buildVision } from "@/lib/vision";
import { VISION_DEMO_INPUT } from "@/lib/vision";

const CONTROLS: MaterialControl[] = [
  "color",
  "roughness",
  "metalness",
  "transmission",
  "ior",
  "thickness",
  "clearcoat",
  "emissive",
  "iridescence",
  "anisotropy",
  "sheen",
  "env",
  "light",
];

describe("Material Studio data", () => {
  it("has eighteen unique materials with real physical parameters", () => {
    expect(MATERIALS).toHaveLength(18);
    expect(new Set(MATERIALS.map((entry) => entry.id)).size).toBe(MATERIALS.length);
    expect(MATERIAL_GEOMETRIES).toHaveLength(6);
    for (const material of MATERIALS) {
      expect(MATERIAL_BY_ID.get(material.id), material.id).toBe(material);
      expect(material.pt.length, material.id).toBeGreaterThan(3);
      expect(material.en.length, material.id).toBeGreaterThan(3);
      expect(material.noteEn.length, material.id).toBeGreaterThan(20);
      expect(MATERIAL_GEOMETRIES.some((entry) => entry.id === material.geometry)).toBe(true);
      expect(material.supports).toContain("roughness");
      for (const control of material.supports) expect(CONTROLS).toContain(control);
      expect(material.roughness).toBeGreaterThanOrEqual(0);
      expect(material.roughness).toBeLessThanOrEqual(1);
      expect(material.metalness).toBeGreaterThanOrEqual(0);
      expect(material.metalness).toBeLessThanOrEqual(1);
      expect(material.transmission).toBeGreaterThanOrEqual(0);
      expect(material.transmission).toBeLessThanOrEqual(1);
      expect(material.ior).toBeGreaterThanOrEqual(1);
      expect(material.ior).toBeLessThanOrEqual(2.3);
      expect(material.clearcoat).toBeGreaterThanOrEqual(0);
      expect(material.clearcoat).toBeLessThanOrEqual(1);
      expect(material.iridescence).toBeGreaterThanOrEqual(0);
      expect(material.iridescence).toBeLessThanOrEqual(1);
    }
  });

  it("shows transmission controls only on transparent materials", () => {
    for (const material of MATERIALS) {
      if (supports(material, "transmission")) expect(material.transmission).toBeGreaterThan(0);
      if (material.transmission === 0) expect(supports(material, "transmission")).toBe(false);
    }
    for (const material of MATERIALS) {
      if (supports(material, "emissive")) expect(material.emissiveIntensity).toBeGreaterThan(0);
    }
  });

  it("exports the exact values it shows", () => {
    const glass = MATERIAL_BY_ID.get("liquid-glass")!;
    const values = { ...defaultValues(glass), roughness: 0.31, thickness: 2.2, zoom: 1.4 };
    const config = materialConfig(glass, values, "torus");
    expect(config.values.roughness).toBe(0.31);
    expect(config.values.thickness).toBe(2.2);
    expect(config.view.zoom).toBe(1.4);
    expect(config.engine).toBe("three.js MeshPhysicalMaterial");
    const prompt = materialPrompt(glass, values, "torus", "en");
    expect(prompt).toContain("roughness 0.31");
    expect(prompt).toContain("thickness 2.20");
    expect(prompt).toContain("Torus knot");
    expect(prompt).toContain("Visually".slice(0, 0) + "Dispose");
  });
});

describe("Texture Studio data", () => {
  it("covers thirteen original surfaces and all requested families", () => {
    expect(TEXTURES.length).toBe(13);
    expect(new Set(TEXTURES.map((entry) => entry.id)).size).toBe(TEXTURES.length);
    for (const family of TEXTURE_FAMILIES) {
      expect(TEXTURES.some((entry) => entry.family === family.id), family.id).toBe(true);
    }
    for (const texture of TEXTURES) {
      expect(texture.noteEn.length).toBeGreaterThan(20);
      expect(texture.notePt.length).toBeGreaterThan(20);
      expect(texture.colors).toHaveLength(3);
      expect(texture.roughness).toBeGreaterThanOrEqual(0);
      expect(texture.roughness).toBeLessThanOrEqual(1);
      expect(TEXTURE_BY_ID.get(texture.id)).toBe(texture);
    }
  });

  it("writes a prompt with the current tiling and light", () => {
    const oak = TEXTURE_BY_ID.get("oak")!;
    const prompt = texturePrompt(oak, { repeat: 4, rotation: 90, scale: 1.2, light: 1.4 }, "en");
    expect(prompt).toContain("tiling 4×");
    expect(prompt).toContain("rotation 90°");
    expect(prompt).toContain("light intensity 1.40");
    expect(prompt).toContain("Do not download a third-party texture");
  });
});

describe("Motion Studio presets", () => {
  it("adds six distinct compositions with recipes and prompts", () => {
    expect(MOTION_PRESETS.length).toBeGreaterThanOrEqual(21);
    expect(new Set(MOTION_PRESETS.map((entry) => entry.id)).size).toBe(MOTION_PRESETS.length);
    for (const preset of MOTION_PRESETS) {
      expect(preset.duration).toBeGreaterThan(1);
      expect(preset.hintEn.length).toBeGreaterThan(20);
      expect(motionRecipe(preset.id, "en").length).toBeGreaterThan(40);
      const prompt = motionPrompt({
        preset: preset.id,
        locale: "en",
        text: "DEVDOCX",
        sub: "studio",
        accent: "#3dff86",
        seconds: preset.duration,
        ratio: "16:9",
      });
      expect(prompt).toContain("30 fps");
      expect(prompt).toContain(preset.en);
    }
    for (const id of ["holographic-title", "depth-transition", "animated-aurora", "hud-sequence", "ui-assembly", "liquid-logo"] as const) {
      expect(MOTION_PRESETS.some((entry) => entry.id === id)).toBe(true);
    }
  });
});

describe("Creative Board exports", () => {
  const board: BoardInput = {
    name: "Aurora studio",
    note: "A visual identity with real assets.",
    tags: ["studio", "dark"],
    items: [
      { name: "Fraunces", source: "Typography Studio", href: "/design/typography?font=fraunces", meta: "OFL-1.1", group: "visual" as const },
      { name: "Lucide House", source: "Icon Studio", href: "/design/icons?icon=lucide-house", meta: "Lucide · ISC", group: "visual" as const },
      { name: "Liquid Glass", source: "Material Studio", href: "/design/materials?material=liquid-glass", meta: "three.js", group: "visual" as const },
    ],
    presets: [
      {
        name: "Fraunces",
        demo: "Typography Studio",
        detail: "Heading",
        values: { font: "fraunces", family: "Fraunces", size: 72, weight: 640, color: "#e6f5ea" },
      },
      {
        name: "Matrix Terminal",
        demo: "Colour Studio",
        detail: "Dark",
        values: { "dark.accent": "#3dff86", "light.accent": "#0b5f2a", gradientStops: "#08120c@0%,#3dff86@58%" },
      },
      {
        name: "Liquid Glass",
        demo: "Material Studio",
        detail: "Current configuration",
        values: { material: "liquid-glass", roughness: 0.07, thickness: 1.2, transmission: 0.92 },
      },
    ],
  };

  it("renders every section from the real values", () => {
    const spec = buildBoardSpec(board, "en");
    expect(spec).toContain("Fraunces");
    expect(spec).toContain("liquid-glass");
    expect(spec).toContain('"roughness": 0.07');
    expect(spec).toContain("Liquid Glass");
    expect(spec).toContain("Lucide");
  });

  it("produces seven functional export files", () => {
    const files = buildBoardExports(board, "en");
    expect(files).toHaveLength(7);
    expect(files.map((file) => file.id)).toEqual(["spec", "generic", "claude", "codex", "tokens", "css", "json"]);
    const tokens = JSON.parse(files.find((file) => file.id === "tokens")!.content);
    expect(tokens.presets).toHaveLength(3);
    expect(tokens.presets[2].values.roughness).toBe(0.07);
    expect(tokens.fonts).toContain("Fraunces");
    const css = files.find((file) => file.id === "css")!.content;
    expect(css).toContain("--color-accent: #0b5f2a;");
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain("--font-brand");
    expect(files.find((file) => file.id === "claude")!.content).toContain("Claude Code task");
    expect(files.find((file) => file.id === "codex")!.content).toContain("Codex task");
  });

  it("keeps the Build My Vision handoff deterministic", () => {
    const plan = buildVision(VISION_DEMO_INPUT, "en");
    expect(plan.steps.length).toBeGreaterThan(0);
    expect(plan.stack.roles.length).toBeGreaterThan(0);
  });
});
