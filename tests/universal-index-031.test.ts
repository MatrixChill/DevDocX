import { describe, expect, it } from "vitest";
import { UNIVERSAL_STATS, getUniversal, searchUniversal, universalForRefs } from "@/lib/universal-index";
import { discoverContent } from "@/lib/discover";

describe("universal index (0.31)", () => {
  it("indexes every API, SDK and service without duplicating rows", () => {
    // 0.32 added communities and project ideas; 0.36 added six discovery kinds.
    expect(UNIVERSAL_STATS.total).toBe(
      UNIVERSAL_STATS.apis +
        UNIVERSAL_STATS.sdks +
        UNIVERSAL_STATS.services +
        UNIVERSAL_STATS.communities +
        UNIVERSAL_STATS.ideas +
        UNIVERSAL_STATS.feed +
        UNIVERSAL_STATS.packages +
        UNIVERSAL_STATS.repos +
        UNIVERSAL_STATS.challenges +
        UNIVERSAL_STATS.career +
        UNIVERSAL_STATS.docs,
    );
    expect(UNIVERSAL_STATS.apis).toBeGreaterThan(40);
    expect(UNIVERSAL_STATS.sdks).toBeGreaterThan(30);
    expect(UNIVERSAL_STATS.services).toBeGreaterThan(30);
  });

  it("finds an API, an SDK and a service by name", () => {
    expect(searchUniversal("stripe").some((entry) => entry.ref === "api:stripe")).toBe(true);
    expect(searchUniversal("octokit").some((entry) => entry.kind === "sdk")).toBe(true);
    expect(searchUniversal("supabase").some((entry) => entry.kind === "service")).toBe(true);
  });

  it("requires every token, so a narrow query stays narrow", () => {
    const rows = searchUniversal("stripe api", 8);
    expect(rows[0]?.ref).toBe("api:stripe");
    expect(rows.every((entry) => entry.search.includes("stripe"))).toBe(true);
  });

  it("resolves saved refs back to their own detail page", () => {
    expect(getUniversal("api:openai")?.href).toBe("/apis/openai");
    expect(universalForRefs(["api:openai", "api:missing", "sdk:openai-node"]).map((entry) => entry.ref)).toEqual([
      "api:openai",
      "sdk:openai-node",
    ]);
  });

  it("puts the direct entries in the command palette data, not the category page", () => {
    const groups = discoverContent("stripe api", 4);
    const apis = groups.find((group) => group.label === "APIs");
    expect(apis?.rows[0]).toMatchObject({ href: "/apis/stripe", kind: "api" });
    const sdks = discoverContent("openai node", 4).find((group) => group.label === "SDKs");
    expect(sdks?.rows.some((row) => row.href.startsWith("/sdks#"))).toBe(true);
  });
});
