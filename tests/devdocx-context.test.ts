import { describe, expect, it } from "vitest";
import { devdocxGuideBlock } from "@/lib/ai/devdocx-context";
import { EFFECT_ENTRIES } from "@/lib/effect-atlas";
import { DESIGN_COMPONENTS } from "@/lib/components";
import { GOALS } from "@/lib/goals";
import { AI_DEMO_META } from "@/lib/ai-demos";
import { LAB_CHALLENGES } from "@/lib/ai-lab";
import { PLATFORM_DOSSIERS } from "@/lib/platform-dossiers";
import { PLATFORM_GALLERIES } from "@/lib/platform-galleries";
import { PLATFORM_EXPERIENCES } from "@/lib/platform-experiences";

const ROUTES = [
  "/ia",
  "/security/ai",
  "/effects",
  "/effects/lab",
  "/design/components",
  "/design/color",
  "/design/typography",
  "/design/materials",
  "/goals",
  "/mixer",
  "/prompts/studio",
  "/agents",
  "/skills",
  "/apis",
  "/workspace",
];

describe("assistant DevDocX context", () => {
  it("lists real routes and real counts in Portuguese", () => {
    const block = devdocxGuideBlock("pt");
    for (const route of ROUTES) expect(block, route).toContain(route);
    expect(block).toContain(`${EFFECT_ENTRIES.length} efeitos`);
    expect(block).toContain(`${DESIGN_COMPONENTS.length} recriações`);
    expect(block).toContain(`${GOALS.length} caminhos`);
    expect(block).toContain(`${Object.keys(AI_DEMO_META).length} demonstrações`);
    expect(block).toContain(`${LAB_CHALLENGES.length} desafios`);
    expect(block).toContain(`${Object.keys(PLATFORM_DOSSIERS).length} páginas de plataforma`);
    expect(block).toContain(`${PLATFORM_GALLERIES.length} galerias`);
    expect(block).toContain(`${PLATFORM_EXPERIENCES.length} experiências interativas originais`);
    expect(block).toContain("dados fictícios");
    expect(block).not.toContain("undefined");
    expect(block).not.toContain("NaN");
  });

  it("lists real routes and real counts in English", () => {
    const block = devdocxGuideBlock("en");
    for (const route of ROUTES) expect(block, route).toContain(route);
    expect(block).toContain(`${EFFECT_ENTRIES.length} own effect demos`);
    expect(block).toContain(`${DESIGN_COMPONENTS.length} own recreations`);
    expect(block).toContain(`${GOALS.length} paths`);
    expect(block).toContain(`${Object.keys(AI_DEMO_META).length} deterministic local demos`);
    expect(block).toContain(`${LAB_CHALLENGES.length} controlled challenges`);
    expect(block).toContain(`${Object.keys(PLATFORM_DOSSIERS).length} platform pages`);
    expect(block).toContain(`${PLATFORM_GALLERIES.length} galleries`);
    expect(block).toContain(`${PLATFORM_EXPERIENCES.length} original interactive experiences`);
    expect(block).toContain("fictional data");
    expect(block).not.toContain("undefined");
    expect(block).not.toContain("NaN");
  });

  it("adds matching goals and intents for the question", () => {
    const pt = devdocxGuideBlock("pt", "Quero animações semelhantes a vidro líquido.");
    expect(pt).toContain("/goals/liquid-glass");
    expect(pt).toContain("Caminhos guiados relevantes");

    const en = devdocxGuideBlock("en", "I want to build an impressive website.");
    expect(en).toContain("/goals/site-impressionante");
    expect(en).toContain("Relevant guided paths");
  });

  it("injects matching platform gallery demonstrations with exact deep links", () => {
    const pt = devdocxGuideBlock("pt", "Como faço um diálogo com foco preso no shadcn?");
    expect(pt).toContain("Demonstrações das galerias por plataforma");
    expect(pt).toContain("/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus");
    const en = devdocxGuideBlock("en", "Show me a spring layout experience from the motion gallery");
    expect(en).toContain("Matching platform gallery demonstrations");
    expect(en).toContain("/design/platforms/motion?item=motion-x-spring-layout");
    const empty = devdocxGuideBlock("pt", "");
    expect(empty).not.toContain("Demonstrações das galerias por plataforma");
  });

  it("does not add goal sections for an empty question", () => {
    const block = devdocxGuideBlock("pt", "");
    expect(block).not.toContain("Caminhos guiados relevantes");
    expect(block).not.toContain("Entradas por intenção correspondentes");
  });
});
