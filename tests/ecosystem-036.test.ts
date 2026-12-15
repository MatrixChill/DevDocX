import { describe, expect, it } from "vitest";
import {
  CAREER,
  CHALLENGES,
  DOCUMENTATION,
  ECOSYSTEM_STATS,
  FEED_ITEMS,
  FEED_SOURCES,
  PACKAGES,
  REPOSITORIES,
} from "@/lib/data/ecosystem-036";
import {
  ECOSYSTEM_BY_REF,
  ECOSYSTEM_ENTRIES,
  feedFreshness,
  getEcosystem,
  packagePrompt,
  repoPrompt,
} from "@/lib/ecosystem-036";
import { UNIVERSAL_ENTRIES, UNIVERSAL_STATS, searchUniversal } from "@/lib/universal-index";

describe("0.36 discovery datasets", () => {
  it("keeps every stable reference unique", () => {
    const refs = ECOSYSTEM_ENTRIES.map((entry) => entry.ref);
    expect(new Set(refs).size).toBe(refs.length);
    expect(ECOSYSTEM_BY_REF.size).toBe(refs.length);
    for (const entry of ECOSYSTEM_ENTRIES) {
      expect(getEcosystem(entry.ref)?.id).toBe(entry.id);
    }
  });

  it("counts real entries, not pages", () => {
    expect(ECOSYSTEM_STATS.feedItems).toBe(FEED_ITEMS.length);
    expect(ECOSYSTEM_STATS.feeds).toBe(FEED_SOURCES.length);
    expect(ECOSYSTEM_STATS.packages).toBe(PACKAGES.length);
    expect(ECOSYSTEM_STATS.packageEcosystems).toBe(10);
    expect(new Set(PACKAGES.map((entry) => entry.ecosystem)).size).toBe(10);
    expect(ECOSYSTEM_STATS.repositories).toBe(REPOSITORIES.length);
    expect(ECOSYSTEM_STATS.challenges).toBe(CHALLENGES.length);
    expect(ECOSYSTEM_STATS.career).toBe(CAREER.length);
    expect(ECOSYSTEM_STATS.docs).toBe(DOCUMENTATION.length);
  });

  it("keeps feed items dated, linked and separate from current news", () => {
    for (const item of FEED_ITEMS) {
      expect(item.url.startsWith("https://")).toBe(true);
      expect(item.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(FEED_SOURCES.some((source) => source.id === item.sourceId)).toBe(true);
      expect(item.summaryPt.length).toBeGreaterThan(20);
      expect(item.summaryEn.length).toBeGreaterThan(20);
    }
    expect(feedFreshness("2026-12-09")).toBe("recent");
    expect(feedFreshness("2026-06-01")).toBe("historical");
  });

  it("stores versions read from registries and never calls popularity quality", () => {
    for (const entry of PACKAGES) {
      expect(entry.version.length).toBeGreaterThan(0);
      expect(entry.checkedAt).toBe("2026-12-10");
      expect(entry.install.length).toBeGreaterThan(0);
      expect(entry.docsUrl.startsWith("https://")).toBe(true);
      expect(entry.repoUrl.startsWith("https://")).toBe(true);
      expect(entry.maintenance).toBe("unknown");
    }
    const prompt = packagePrompt(PACKAGES[0]!, "en");
    expect(prompt).toContain(PACKAGES[0]!.version);
    expect(prompt).toContain("not assume a security guarantee");
  });

  it("keeps repository stars dated and prevents an unlicensed claim", () => {
    for (const entry of REPOSITORIES) {
      expect(entry.stars).toBeGreaterThan(0);
      expect(entry.checkedAt).toBe("2026-12-10");
      expect(entry.license.length).toBeGreaterThan(0);
      expect(entry.contributionUrl.startsWith("https://")).toBe(true);
      if (!entry.preview) expect(entry.preview).toBeNull();
    }
    expect(repoPrompt(REPOSITORIES[0]!, "en")).toContain("popularity, not quality");
  });

  it("does not present a dated competition as a current opportunity", () => {
    for (const entry of CHALLENGES) {
      expect(entry.url.startsWith("https://")).toBe(true);
      expect(["always", "scheduled"]).toContain(entry.availability);
      expect(entry.availability).not.toContain("2025");
      expect(entry.pricing).toMatch(/free|freemium/);
    }
  });

  it("keeps career rows free of invented offers and salaries", () => {
    for (const entry of CAREER) {
      expect(entry.url.startsWith("https://")).toBe(true);
      expect(entry.summaryPt.toLowerCase()).not.toContain("salário de");
      expect(entry.noteEn.toLowerCase()).not.toContain("salary of");
    }
  });

  it("links official documentation over https", () => {
    for (const entry of DOCUMENTATION) {
      expect(entry.url.startsWith("https://")).toBe(true);
      expect(entry.related.length).toBeGreaterThan(0);
      expect(entry.summaryPt.length).toBeGreaterThan(20);
    }
  });

  it("adds the new areas to the universal index and palette search", () => {
    expect(UNIVERSAL_STATS.total).toBe(UNIVERSAL_ENTRIES.length);
    expect(new Set(UNIVERSAL_ENTRIES.map((entry) => entry.ref)).size).toBe(UNIVERSAL_ENTRIES.length);
    expect(UNIVERSAL_STATS.packages).toBe(PACKAGES.length);
    expect(UNIVERSAL_STATS.repos).toBe(REPOSITORIES.length);
    expect(searchUniversal("vscode", 24).some((entry) => entry.ref === "repo:vscode")).toBe(true);
    expect(searchUniversal("fastapi", 24).some((entry) => entry.ref === "package:fastapi")).toBe(true);
    expect(searchUniversal("zod", 24).some((entry) => entry.ref === "package:zod")).toBe(true);
  });
});
