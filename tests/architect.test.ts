import { describe, expect, it } from "vitest";
import { detectKind, PLAN_CONTENT, planProject, type ProjectKind } from "@/lib/architect";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";

const SAMPLES: Record<ProjectKind, string> = {
  antivirus: "Quero criar um antivírus defensivo para Windows",
  website: "Quero criar um website para o meu portefólio",
  desktop: "Uma aplicação desktop para organizar ficheiros",
  mobile: "Uma aplicação mobile para treinos",
  game: "Um jogo 2D para o browser",
  saas: "Um SaaS com subscrição para clínicas",
  os: "Quero aprender a fazer um sistema operativo",
  "video-editor": "Um editor de vídeo simples com timeline",
  "ai-assistant": "Um assistente de IA sobre os meus documentos",
  productivity: "Uma ferramenta de produtividade para tarefas e notas",
};

const KINDS = Object.keys(SAMPLES) as ProjectKind[];

describe("architect — detection", () => {
  it("detects every project kind from a plain sentence", () => {
    for (const kind of KINDS) {
      expect(detectKind(SAMPLES[kind]), kind).toBe(kind);
    }
  });

  it("returns null instead of guessing when no project is named", () => {
    expect(detectKind("olá, tudo bem?")).toBeNull();
    expect(planProject({ idea: "olá, tudo bem?" })).toBeNull();
  });

  it("prefers the more specific kind when two keywords appear", () => {
    expect(detectKind("um antivírus para o meu sistema operativo")).toBe("antivirus");
  });
});

describe("architect — plans", () => {
  it("resolves every technology to a real catalogue record", () => {
    for (const kind of KINDS) {
      const plan = planProject({ idea: SAMPLES[kind] });
      expect(plan, kind).not.toBeNull();
      for (const tech of plan!.technologies) {
        expect(RESOURCE_BY_SLUG.has(tech.slug), `${kind}: ${tech.slug}`).toBe(true);
        expect(tech.url.startsWith("http")).toBe(true);
      }
      for (const tool of plan!.tools) {
        expect(RESOURCE_BY_SLUG.has(tool.slug), `${kind}: ${tool.slug}`).toBe(true);
      }
    }
  });

  it("gives technologies, architecture, steps, security and validation for every kind", () => {
    for (const kind of KINDS) {
      const plan = planProject({ idea: SAMPLES[kind] })!;
      expect(plan.technologies.length, kind).toBeGreaterThanOrEqual(2);
      expect(plan.tools.length, kind).toBeGreaterThanOrEqual(1);
      expect(plan.architecture.length, kind).toBeGreaterThanOrEqual(3);
      expect(plan.steps.length, kind).toBeGreaterThanOrEqual(3);
      expect(plan.security.length, kind).toBeGreaterThanOrEqual(2);
      expect(plan.validation.length, kind).toBeGreaterThanOrEqual(2);
      expect(plan.steps.every((step) => step.tasks.length > 0), kind).toBe(true);
    }
  });

  it("starts a website plan with the beginner base before any framework", () => {
    const plan = planProject({ idea: SAMPLES.website })!;
    expect(plan.difficulty.score).toBe(1);
    expect(plan.technologies[0]!.slug).toBe("mdn-web-docs");
    expect(plan.technologies[0]!.name).toBe("MDN Web Docs");
    const framework = plan.technologies.find((tech) => tech.slug === "next-js");
    expect(framework?.role.toLowerCase()).toContain("depois");
    expect(plan.tools.some((tool) => tool.slug === "live-server")).toBe(true);
    expect(plan.learning[0]!.href).toBe("/tutorials/web-html-css-js");
  });

  it("keeps the antivirus plan defensive and explicit about its limits", () => {
    const plan = planProject({ idea: "Quero criar um antivírus defensivo" })!;
    expect(plan.kind).toBe("antivirus");
    expect(plan.difficulty.score).toBe(5);
    expect(plan.technologies.map((tech) => tech.slug)).toEqual(expect.arrayContaining(["yara", "clamav", "sqlite"]));
    expect(plan.caveat).toBeTruthy();
    expect(plan.caveat!.toLowerCase()).toContain("não é um antivírus pronto para produção");
    const layers = plan.architecture.map((layer) => layer.layer.toLowerCase()).join(" ");
    for (const part of ["análise", "tempo real", "quarentena", "assinaturas", "interface"]) {
      expect(layers).toContain(part);
    }
    expect(plan.security.join(" ")).toMatch(/isolada|isolated/);
  });

  it("removes paid options when the budget is free, and records the removal", () => {
    const plan = planProject({ idea: SAMPLES.saas, budget: "free" })!;
    const allowed = ["free", "freemium", "student", "trial"];
    for (const tech of plan.technologies) expect(allowed).toContain(tech.pricing);
    // Anything removed or unresolved is reported, never silently dropped.
    expect(plan.missing.length).toBeGreaterThan(0);
    for (const item of plan.missing) expect(item.length).toBeGreaterThan(2);
  });

  it("states the assumptions instead of silently choosing", () => {
    const plan = planProject({ idea: SAMPLES.desktop })!;
    expect(plan.assumptions.length).toBeGreaterThanOrEqual(2);
    expect(plan.questions.length).toBeGreaterThan(0);
    expect(plan.os).toBe("Confirmar antes de começar");

    const withOs = planProject({ idea: SAMPLES.desktop, os: ["win"], budget: "mixed" })!;
    expect(withOs.os).toBe("win");
    expect(withOs.questions.some((question) => /sistema operativo|operating system/i.test(question))).toBe(false);
  });

  it("produces a readable local answer and a model brief that cite the same plan", () => {
    const plan = planProject({ idea: SAMPLES.website })!;
    expect(plan.answer).toContain(plan.title);
    expect(plan.answer).toContain(plan.technologies[0]!.name);
    expect(plan.brief).toContain(plan.technologies[0]!.slug);
    expect(plan.brief).toContain(plan.steps[0]!.title);
  });

  it("has content for every key in the plan registry", () => {
    for (const kind of KINDS) {
      const content = PLAN_CONTENT[kind];
      expect(content.kind).toBe(kind);
      expect(content.summary.pt.length).toBeGreaterThan(80);
      expect(content.summary.en.length).toBeGreaterThan(80);
    }
  });
});
