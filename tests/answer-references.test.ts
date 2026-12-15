import { describe, expect, it } from "vitest";
import {
  absenceCorrection,
  presentedResources,
  resolveReference,
  buildReferenceIndex,
  normalizeReferenceSlug,
} from "@/lib/ai/answer-references";
import { parseInline } from "@/lib/markdown";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import type { PublicResource } from "@/lib/public";

const vsCode = RESOURCE_BY_SLUG.get("visual-studio-code")! as unknown as PublicResource;
const jestExtension = RESOURCE_BY_SLUG.get("jest-vs-code")! as unknown as PublicResource;
const liveServer = RESOURCE_BY_SLUG.get("live-server")! as unknown as PublicResource;

describe("assistant answer references", () => {
  it("normalises typographic hyphens and resolves both slug spellings", () => {
    expect(normalizeReferenceSlug("jest\u2011vs\u2011code")).toBe("jest-vs-code");
    const index = buildReferenceIndex([jestExtension]);
    expect(resolveReference("jest\u2011vs\u2011code", index)?.slug).toBe("jest-vs-code");
    const tokens = parseInline("Testar com Jest (jest\u2011vs\u2011code).");
    expect(tokens.some((token) => token.type === "slug" && token.text === "jest-vs-code")).toBe(true);
  });

  it("counts a resource once when it is both cited and recommended", () => {
    const presented = presentedResources({
      sources: [vsCode, liveServer],
      recommendations: { resources: [vsCode] },
    });
    expect(presented.recommendations.map((item) => item.slug)).toEqual(["visual-studio-code"]);
    expect(presented.sources.map((item) => item.slug)).toEqual(["live-server"]);
    expect(presented.references.map((item) => item.slug)).toEqual(["visual-studio-code", "live-server"]);
  });

  it("does not count a recommendation hidden behind the architect plan", () => {
    const presented = presentedResources({
      sources: [vsCode],
      recommendations: { resources: [vsCode, liveServer] },
      architect: { technologies: [{ slug: "live-server" }], tools: [] },
    });
    expect(presented.recommendations.map((item) => item.slug)).toEqual(["visual-studio-code"]);
    expect(presented.sources).toHaveLength(0);
    expect(presented.references.map((item) => item.slug)).toEqual(["visual-studio-code"]);
  });

  it("corrects an absence claim only when the resource was retrieved", () => {
    const wrong = "O VS Code não existe no catálogo.";
    expect(absenceCorrection(wrong, "VS Code vale a pena?", [vsCode], "pt")).toContain("Visual Studio Code");
    expect(absenceCorrection(wrong, "VS Code vale a pena?", [liveServer], "pt")).toBe("");
    expect(absenceCorrection("VS Code is available.", "VS Code?", [vsCode], "en")).toBe("");
    expect(absenceCorrection("VS Code is not in the catalogue.", "VS Code?", [vsCode], "en")).toContain(
      "Visual Studio Code is present",
    );
  });
});
