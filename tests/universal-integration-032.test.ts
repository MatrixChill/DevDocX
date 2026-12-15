import { describe, expect, it } from "vitest";
import {
  UNIVERSAL_ENTRIES,
  UNIVERSAL_STATS,
  getUniversal,
  searchUniversal,
} from "@/lib/universal-index";
import { universalPicks, universalPromptBlock } from "@/lib/ai/universal-context";
import { discoverContent } from "@/lib/discover";
import { CAPTURE_STATS, CAPTURES } from "@/lib/preview-captures";

describe("universal index 0.32", () => {
  it("indexes APIs, SDKs, services, communities and ideas with stable refs", () => {
    expect(UNIVERSAL_STATS.apis).toBeGreaterThan(40);
    expect(UNIVERSAL_STATS.sdks).toBeGreaterThan(30);
    expect(UNIVERSAL_STATS.services).toBeGreaterThan(30);
    expect(UNIVERSAL_STATS.communities).toBeGreaterThan(30);
    expect(UNIVERSAL_STATS.ideas).toBeGreaterThanOrEqual(10);
    expect(UNIVERSAL_STATS.total).toBe(UNIVERSAL_ENTRIES.length);

    const refs = new Set(UNIVERSAL_ENTRIES.map((entry) => entry.ref));
    expect(refs.size).toBe(UNIVERSAL_ENTRIES.length);
    expect(getUniversal("community:portugal-a-programar")?.href).toBe(
      "/communities#portugal-a-programar",
    );
    expect(getUniversal("idea:weather-dashboard")?.href).toBe("/ideas/weather-dashboard");
  });

  it("answers a free AI API question with a real API entry", () => {
    const picks = universalPicks("Quero uma API de inteligência artificial sem cartão bancário", 6);
    expect(picks.some((entry) => entry.kind === "api")).toBe(true);
    for (const entry of picks) {
      expect(entry.href.startsWith("/")).toBe(true);
    }
  });

  it("answers a constraint-only no-card API question with documented no-card APIs", () => {
    const picks = universalPicks("Que APIs gratuitas posso usar sem cartão de crédito?", 6);
    expect(picks.length).toBeGreaterThan(0);
    expect(picks.every((entry) => entry.kind === "api")).toBe(true);
    expect(picks.every((entry) => entry.facts?.card === "no")).toBe(true);
  });

  it("finds Portuguese communities and hosting services", () => {
    const communities = universalPicks("Quero encontrar comunidades portuguesas de programação", 8);
    expect(communities.some((entry) => entry.kind === "community")).toBe(true);

    const hosting = universalPicks("Quero alojar uma aplicação Next.js", 8);
    expect(hosting.some((entry) => entry.kind === "service" || entry.kind === "api")).toBe(true);
  });

  it("writes a prompt block with the real href and kind", () => {
    const picks = searchUniversal("stripe", 3);
    const block = universalPromptBlock(picks, "pt");
    expect(block).toContain("Stripe");
    expect(block).toMatch(/https?:\/\/|— \//);
    const en = universalPromptBlock(picks, "en");
    expect(en).toMatch(/API|SDK|Service/);
  });

  it("offers universal groups in the command palette", () => {
    const groups = discoverContent("stripe api");
    expect(groups.some((group) => group.label === "APIs")).toBe(true);
  });
});

describe("capture provenance 0.32", () => {
  it("never reports a captured desktop file smaller than the CSS viewport", () => {
    for (const entry of CAPTURES) {
      if (entry.status !== "captured" || !entry.desktop) continue;
      // Older entries have no recorded pixel size; the UI then states the
      // viewport and density, which are known. A recorded size must be real.
      if (!entry.pixelWidth) continue;
      expect(entry.pixelWidth).toBeGreaterThanOrEqual(1440);
      expect(entry.pixelHeight ?? 0).toBeGreaterThanOrEqual(900);
    }
  });

  it("keeps the full-page stats consistent with the files", () => {
    expect(CAPTURE_STATS.fullPage).toBe(CAPTURES.filter((entry) => entry.full).length);
    expect(CAPTURE_STATS.fullPageClamped).toBe(
      CAPTURES.filter((entry) => entry.fullClamped).length,
    );
    for (const entry of CAPTURES) {
      if (!entry.fullClamped) continue;
      expect(entry.fullDocumentHeight ?? 0).toBeGreaterThan(entry.fullHeight ?? 0);
    }
  });
});
