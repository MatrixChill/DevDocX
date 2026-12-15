import { describe, expect, it } from "vitest";
import { buildBoardPrompt, buildBoardSpec, groupForKind } from "@/lib/creative-board";

const board = {
  name: "Launch board",
  note: "Premium glass landing page with a single product object.",
  tags: ["liquid glass", "editorial"],
  items: [
    {
      name: "Glass hero",
      source: "DevDocX",
      href: "/library/glass-hero",
      meta: "effect · own",
      description: "A refracted panel with a readable headline.",
      group: "demo" as const,
    },
    {
      name: "Awwwards reference",
      source: "Awwwards",
      href: "https://example.com/reference",
      meta: "website · external link",
      group: "visual" as const,
    },
  ],
};

describe("creative boards", () => {
  it("maps library kinds conservatively", () => {
    expect(groupForKind("effect")).toBe("demo");
    expect(groupForKind("style")).toBe("visual");
    expect(groupForKind("library")).toBe("technical");
    expect(groupForKind("something-else")).toBe("other");
  });

  it("separates visual references, demos and technical requirements", () => {
    const spec = buildBoardSpec(board, "en");
    expect(spec).toContain("## Visual references");
    expect(spec).toContain("## Demos and effects");
    expect(spec).toContain("Glass hero");
    expect(spec).toContain("Awwwards reference");
    expect(spec.indexOf("Visual references")).toBeLessThan(spec.indexOf("Demos and effects"));
    expect(spec).toContain("do not invent libraries or compatibility");
    expect(spec).toContain("liquid glass, editorial");
  });

  it("writes a complete prompt in both languages without guessing dependencies", () => {
    const en = buildBoardPrompt(board, "en");
    expect(en).toContain("Requirements:");
    expect(en).toContain("Acceptance criteria:");
    expect(en).toContain("Tests:");
    expect(en).toContain("Do not claim that two libraries are compatible");
    expect(en).toContain("https://example.com/reference");

    const pt = buildBoardPrompt(board, "pt");
    expect(pt).toContain("Critérios de aceitação:");
    expect(pt).toContain("Não afirmes que duas bibliotecas são compatíveis");
    expect(pt).toContain("Nota do board:");
  });

  it("keeps an empty board honest", () => {
    const empty = buildBoardSpec({ name: "Empty", items: [] }, "pt");
    expect(empty).toContain("Ainda sem nota");
    expect(empty).toContain("Requisitos técnicos");
  });

  it("carries saved laboratory parameters verbatim into the spec and prompt", () => {
    const withPreset = {
      ...board,
      presets: [
        {
          name: "Ember orb",
          demo: "Fluid Orb",
          detail: "Ember · Deformation 1.1 · Speed 0.9×",
          values: { palette: "ember", deform: 1.1, speed: 0.9 },
        },
      ],
    };
    const spec = buildBoardSpec(withPreset, "en");
    expect(spec).toContain("## Saved parameters");
    expect(spec).toContain("Ember orb");
    expect(spec).toContain('"deform": 1.1');
    expect(spec).toContain("do not round a slider");

    const prompt = buildBoardPrompt(withPreset, "pt");
    expect(prompt).toContain("Parâmetros guardados no laboratório");
    expect(prompt).toContain('"palette":"ember"');
    expect(prompt).toContain("Ember orb");
  });
});
