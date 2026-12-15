import { describe, expect, it } from "vitest";
import { parseIntent, searchResources } from "@/lib/search";
import { parseQuery } from "@/lib/query";

function search(q: string) {
  return searchResources(parseQuery({ q }));
}

const names = (q: string, limit = 10) => search(q).items.slice(0, limit).map((item) => item.name);

describe("search intent", () => {
  it("reads a sentence, not every word in it", () => {
    const intent = parseIntent("Quero criar um antivírus para Windows");
    expect(intent.terms).toEqual(["antivirus", "windows"]);
    expect(intent.constraints).toEqual([]);
  });

  it("treats \"no credit card\" as a condition, not a Card component", () => {
    const intent = parseIntent("free API no credit card");
    expect(intent.constraints).toContain("no-card");
    expect(intent.terms).not.toContain("card");
    expect(intent.terms).not.toContain("credit");
    expect(intent.terms).not.toContain("no");

    const top = names("free API no credit card");
    expect(top.some((name) => /(hover card|magic card|credit card)/i.test(name))).toBe(false);
    // A paid-only tool is not an answer to a free request.
    for (const item of search("free API no credit card").items.slice(0, 10)) {
      expect(item.pricing).not.toBe("paid");
    }
  });

  it("reads Portuguese plural free words as a constraint", () => {
    const intent = parseIntent("APIs gratuitas sem cartão");
    expect(intent.constraints).toContain("free");
    expect(intent.constraints).toContain("no-card");
  });

  it("leads an antivirus brief with defensive tools", () => {
    const top = names("quero criar um antivirus para windows", 5);
    expect(top).toContain("YARA");
    expect(top).toContain("ClamAV");
  });

  it("leads a design-skills brief with reviewed skills", () => {
    const result = search("skills de design para claude code");
    const top = result.items.slice(0, 12);
    const topNames = top.map((item) => item.name);
    expect(topNames).toContain("Impeccable");
    expect(topNames).toContain("Frontend Design (Anthropic)");
    expect(top.slice(0, 4).every((item) => item.category === "integrations/skills")).toBe(true);
  });

  it("keeps glass effects for a Liquid Glass website", () => {
    const result = search("quero fazer um website com liquid glass");
    expect(result.total).toBeGreaterThan(0);
    expect(
      result.items
        .slice(0, 8)
        .some((item) => /glass/i.test(`${item.name} ${item.tags.join(" ")}`)),
    ).toBe(true);
  });

  it("leads a 3D game brief with an engine", () => {
    const top = names("quero criar um jogo 3d", 12);
    expect(top).toContain("Godot");
  });

  it("corrects a typo instead of returning nothing", () => {
    const intent = parseIntent("liqid glas");
    expect(intent.corrected).toBe(true);
    expect(intent.terms).toEqual(expect.arrayContaining(["liquid", "glass"]));
    expect(search("liqid glas").total).toBeGreaterThan(0);
  });

  it("returns nothing for an invented name, without inventing a result", () => {
    const result = search("zorblaxtron");
    expect(result.total).toBe(0);
    expect(result.items).toHaveLength(0);
    expect(result.intent.terms).toEqual(["zorblaxtron"]);
  });
});
