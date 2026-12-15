import { describe, expect, it } from "vitest";
import { buildVision, visionAgentPrompt, visionMarkdown, VISION_DEMO_INPUT, type VisionInput } from "@/lib/vision";

const BASE: VisionInput = {
  ...VISION_DEMO_INPUT,
  audience: "",
  project: "web",
  budget: "zero",
  os: "windows",
  language: "any",
  experience: "beginner",
  style: "none",
};

function brief(idea: string, extra: Partial<VisionInput> = {}) {
  return buildVision({ ...BASE, idea, ...extra });
}

describe("vision reuses the deterministic architect", () => {
  it("builds an antivirus plan around detection, not web frameworks", () => {
    const plan = brief("Um antivírus educativo para Windows que analisa ficheiros e mostra o risco");
    expect(plan.architect?.kind).toBe("antivirus");

    const names = plan.stack.roles.flatMap((role) => role.items.map((item) => item.name.toLowerCase()));
    expect(names).toContain("yara");
    expect(names).toContain("clamav");
    for (const wrong of ["sveltekit", "astro", "angular", "postgresql"]) {
      expect(names, wrong).not.toContain(wrong);
    }

    expect(plan.steps.length).toBeGreaterThanOrEqual(4);
    const text = plan.steps.map((step) => `${step.title} ${step.detail}`).join(" ").toLowerCase();
    expect(text).toContain("análise");
    expect(text).toContain("regra");

    expect(plan.promptSlugs).toEqual([]);
    expect(plan.skillSlugs).toEqual([]);
    expect(plan.architect?.caveat?.length).toBeGreaterThan(40);
    expect(plan.architect?.security.length).toBeGreaterThan(0);
  });

  it("keeps the chosen project type and suggests the one the description implies", () => {
    const plan = brief("Um antivírus educativo para Windows que analisa ficheiros");
    // The plan follows the description; the form choice only drives the suggestion.
    expect(plan.input.project).toBe("desktop");
    expect(plan.suggestion).toEqual({ project: "desktop", kind: "antivirus" });
    expect(plan.architect?.kind).toBe("antivirus");
  });

  it("does not suggest anything when the description and the choice agree", () => {
    const plan = brief("Um jogo 3D de exploração espacial", { project: "game" });
    expect(plan.architect?.kind).toBe("game");
    expect(plan.suggestion).toBeNull();
  });

  it.each([
    ["Um website simples para uma padaria", "website"],
    ["Uma aplicação desktop para organizar ficheiros", "desktop"],
    ["Uma aplicação mobile para treinos", "mobile"],
    ["Um jogo 3D para o browser", "game"],
    ["Um sistema operativo experimental para aprender", "os"],
    ["Um editor de vídeo simples com timeline", "video-editor"],
    ["Uma plataforma SaaS para clínicas", "saas"],
  ])("classifies %s as %s", (idea, kind) => {
    const plan = brief(idea);
    expect(plan.architect?.kind).toBe(kind);
  });

  it("stays deterministic and keeps every technology in the catalogue", () => {
    const idea = "Um antivírus educativo para Windows que analisa ficheiros e mostra o risco";
    expect(brief(idea)).toEqual(brief(idea));
    const plan = brief(idea);
    for (const tech of plan.architect?.technologies ?? []) {
      expect(tech.slug.length).toBeGreaterThan(0);
      expect(tech.pricing).not.toBe("");
    }
    const json = JSON.parse(JSON.stringify(plan)) as { architect: { kind: string } | null };
    expect(json.architect?.kind).toBe("antivirus");
  });

  it("carries the architect sections into the exports", () => {
    const plan = brief("Um antivírus educativo para Windows que analisa ficheiros");
    const markdown = visionMarkdown(plan);
    expect(markdown).toContain("Arquitetura");
    expect(markdown).toContain("Cuidados de segurança");
    expect(markdown).toContain("Como validar");

    const prompt = visionAgentPrompt(plan, "claude-code");
    expect(prompt).toContain("Arquitetura");
    expect(prompt).toContain("Segurança e validação");
  });
});
