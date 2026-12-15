import { describe, expect, it } from "vitest";
import { recommendForQuestion } from "@/lib/recommend";

const namesFor = (question: string, limit = 6) =>
  recommendForQuestion(question, { limit }).map((item) => item.resource.name);

describe("assistant recommendations", () => {
  it("leads a design-skills question with reviewed design skills", () => {
    const names = namesFor("Que skills de design devo usar para um portfólio editorial?");
    expect(names).toContain("Impeccable");
    expect(names.some((name) => /Frontend Design/.test(name))).toBe(true);
    expect(new Set(names).size).toBe(names.length);
  });

  it("builds a scanner from its layers, not from a generic scan skill", () => {
    const items = recommendForQuestion("Quero criar uma app antivírus para Windows", { limit: 8 });
    const names = items.map((item) => item.resource.name);
    expect(names).toContain("ClamAV");
    expect(names.some((name) => /YARA/.test(name))).toBe(true);
    expect(names.some((name) => /App Store|Preflight/i.test(name))).toBe(false);
    const allowed = new Set([
      "development/languages",
      "development/desktop",
      "development/databases",
      "security/blue-team",
      "security/malware-analysis",
      "security/reverse-engineering",
    ]);
    expect(items.every((item) => allowed.has(item.resource.category))).toBe(true);
  });

  it("answers a protection question with defensive tools, not Windows utilities", () => {
    const names = namesFor("Quero proteger o meu Windows contra malware. Que ferramentas recomendas?", 8);
    expect(names).toContain("ClamAV");
    expect(names.some((name) => /YARA/.test(name))).toBe(true);
    expect(names).not.toContain("Windows Terminal");
    expect(names).not.toContain("Everything");
    expect(new Set(names).size).toBe(names.length);
  });
});
