import { describe, expect, it } from "vitest";
import { STATS } from "@/lib/stats";
import { APIS, API_BY_ID } from "@/lib/data/apis";
import { SDKS, SDK_BY_ID } from "@/lib/data/sdks";
import { SERVICES, SERVICE_BY_ID } from "@/lib/data/services";
import { COMMUNITIES, COMMUNITY_STATS } from "@/lib/data/communities";
import { IDEAS, IDEA_BY_SLUG } from "@/lib/data/ideas";
import { PACKAGES, REPOSITORIES, DOCUMENTATION } from "@/lib/data/ecosystem-036";
import { UNIVERSAL_ENTRIES, UNIVERSAL_STATS } from "@/lib/universal-index";

describe("0.37 central statistics and expanded libraries", () => {
  it("derives every headline count from the datasets", () => {
    expect(STATS.apis).toBe(APIS.length);
    expect(STATS.sdks).toBe(SDKS.length);
    expect(STATS.services).toBe(SERVICES.length);
    expect(STATS.communities).toBe(COMMUNITIES.length);
    expect(STATS.ideas).toBe(IDEAS.length);
    expect(STATS.packages).toBe(PACKAGES.length);
    expect(STATS.repositories).toBe(REPOSITORIES.length);
    expect(STATS.documentation).toBe(DOCUMENTATION.length);
    expect(STATS.icons).toBeGreaterThan(45_000);
    expect(STATS.developerTools).toBeGreaterThan(600);
  });

  it("keeps the expanded libraries above their 0.36 baseline", () => {
    expect(APIS.length).toBeGreaterThanOrEqual(100);
    expect(SDKS.length).toBeGreaterThanOrEqual(70);
    expect(SERVICES.length).toBeGreaterThanOrEqual(60);
    expect(COMMUNITIES.length).toBeGreaterThanOrEqual(60);
    expect(PACKAGES.length).toBeGreaterThanOrEqual(60);
    expect(REPOSITORIES.length).toBeGreaterThanOrEqual(25);
    expect(DOCUMENTATION.length).toBeGreaterThanOrEqual(80);
    expect(IDEAS.length).toBeGreaterThanOrEqual(25);
  });

  it("keeps identifiers unique inside each library", () => {
    expect(new Set(APIS.map((entry) => entry.id)).size).toBe(APIS.length);
    expect(new Set(SDKS.map((entry) => entry.id)).size).toBe(SDKS.length);
    expect(new Set(SERVICES.map((entry) => entry.id)).size).toBe(SERVICES.length);
    expect(new Set(COMMUNITIES.map((entry) => entry.id)).size).toBe(COMMUNITIES.length);
    expect(new Set(IDEAS.map((entry) => entry.slug)).size).toBe(IDEAS.length);
    expect(new Set(PACKAGES.map((entry) => entry.id)).size).toBe(PACKAGES.length);
    expect(SDK_BY_ID.size).toBe(SDKS.length);
    expect(SERVICE_BY_ID.size).toBe(SERVICES.length);
    expect(API_BY_ID.size).toBe(APIS.length);
  });

  it("links every new SDK to a catalogued API", () => {
    for (const sdk of SDKS) {
      if (sdk.apiId) expect(API_BY_ID.has(sdk.apiId), `${sdk.id} -> ${sdk.apiId}`).toBe(true);
    }
  });

  it("resolves every reference used by a project idea", () => {
    for (const idea of IDEAS) {
      for (const id of idea.apis) expect(API_BY_ID.has(id), `${idea.slug} -> ${id}`).toBe(true);
      for (const id of idea.services) expect(SERVICE_BY_ID.has(id), `${idea.slug} -> ${id}`).toBe(true);
      for (const id of idea.communities) {
        expect(COMMUNITIES.some((community) => community.id === id), `${idea.slug} -> ${id}`).toBe(true);
      }
    }
    expect(IDEA_BY_SLUG.size).toBe(IDEAS.length);
  });

  it("keeps package versions and documentation links concrete", () => {
    for (const entry of PACKAGES) {
      expect(entry.version.length).toBeGreaterThan(0);
      expect(entry.docsUrl.startsWith("https://")).toBe(true);
      expect(entry.repoUrl.startsWith("https://")).toBe(true);
      expect(entry.maintenance).toBe("unknown");
    }
    for (const entry of DOCUMENTATION) expect(entry.url.startsWith("https://")).toBe(true);
  });

  it("keeps the universal index free of duplicate refs", () => {
    expect(new Set(UNIVERSAL_ENTRIES.map((entry) => entry.ref)).size).toBe(UNIVERSAL_ENTRIES.length);
    expect(UNIVERSAL_STATS.apis).toBe(APIS.length);
    expect(UNIVERSAL_STATS.sdks).toBe(SDKS.length);
    expect(UNIVERSAL_STATS.services).toBe(SERVICES.length);
    expect(UNIVERSAL_STATS.communities).toBe(COMMUNITIES.length);
    expect(UNIVERSAL_STATS.ideas).toBe(IDEAS.length);
    expect(COMMUNITY_STATS.total).toBe(COMMUNITIES.length);
  });
});
