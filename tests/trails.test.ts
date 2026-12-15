import { describe, expect, it } from "vitest";
import { TRAILS, TRAIL_BY_SLUG } from "@/lib/trails";
import { RESOURCES } from "@/lib/catalog";
import { TRAIL_NOTES } from "@/lib/trail-notes";
import { examplesFor, practiceFor } from "@/lib/trail-practice";

const SLUGS = new Set(RESOURCES.map((r) => r.slug));

describe("guided trails", () => {
  it("has unique trail slugs", () => {
    expect(new Set(TRAILS.map((t) => t.slug)).size).toBe(TRAILS.length);
    expect(TRAIL_BY_SLUG.size).toBe(TRAILS.length);
  });

  it("only references resources that exist in the catalogue", () => {
    const missing: string[] = [];
    for (const trail of TRAILS) {
      for (const step of trail.steps) {
        for (const slug of step.resources) {
          if (!SLUGS.has(slug)) missing.push(`${trail.slug} → ${slug}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("gives every trail ordered steps and a realistic duration", () => {
    for (const trail of TRAILS) {
      expect(trail.steps.length).toBeGreaterThanOrEqual(4);
      expect(trail.minutes).toBeGreaterThan(10);
      expect(trail.summary.length).toBeGreaterThan(40);
      expect(trail.steps.every((s) => s.title.length > 3 && s.body.length > 40)).toBe(true);
    }
  });

  it("teaches every step with notes, an example and practice", () => {
    const missing: string[] = [];
    for (const trail of TRAILS) {
      const notes = TRAIL_NOTES[trail.slug];
      if (!notes) missing.push(`${trail.slug}: notes`);
      if (examplesFor(trail.slug).length !== trail.steps.length) missing.push(`${trail.slug}: examples`);
      if (practiceFor(trail.slug).length < 2) missing.push(`${trail.slug}: practice`);
      if (notes && notes.pitfalls.length < 2) missing.push(`${trail.slug}: pitfalls`);
    }
    expect(missing).toEqual([]);
  });

  it("covers the learning areas promised for 1.0", () => {
    const areas = [
      "primeira-semana",
      "web-html-css-js",
      "typescript-progressivo",
      "react-next-producao",
      "csharp-do-zero",
      "python-primeiro-servico",
      "git-github-colaboracao",
      "bases-de-dados",
      "ia-no-editor",
      "claude-code-e-codex",
      "mcp-em-pratica",
      "design-para-devs",
      "liquid-glass-e-3d",
      "testar-e-depurar",
      "seguranca-essencial",
      "publicar-projetos",
    ];
    expect(areas.filter((slug) => !TRAIL_BY_SLUG.has(slug))).toEqual([]);
    expect(TRAILS.length).toBeGreaterThanOrEqual(16);
  });
});
