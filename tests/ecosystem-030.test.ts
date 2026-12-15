import { describe, expect, it } from "vitest";
import {
  PLAYGROUND_ENDPOINTS,
  PLAYGROUND_HOSTS,
  buildPlaygroundRequest,
} from "@/lib/api-playground";
import { isBlockedIpv4, isBlockedIpv6, isPublicAddress, resolvePublicHost } from "@/lib/playground-guard";
import { APIS, API_BY_ID } from "@/lib/data/apis";
import { SDKS, SDK_LANGUAGES, SDK_STATS } from "@/lib/data/sdks";
import { SERVICES, SERVICE_CATEGORIES, SERVICE_STATS } from "@/lib/data/services";
import { IDEAS, IDEA_BY_SLUG } from "@/lib/data/ideas";
import { COMMUNITIES } from "@/lib/data/communities";
import { LIBRARY_BY_ID } from "@/lib/library";

describe("playground network guard", () => {
  it("rejects loopback, private, link-local and reserved IPv4 ranges", () => {
    for (const address of [
      "127.0.0.1",
      "10.1.2.3",
      "172.16.5.4",
      "192.168.0.10",
      "169.254.169.254",
      "0.0.0.0",
      "100.64.0.1",
      "224.0.0.1",
      "255.255.255.255",
    ]) {
      expect(isBlockedIpv4(address), address).toBe(true);
    }
    expect(isBlockedIpv4("1.1.1.1")).toBe(false);
    expect(isBlockedIpv4("93.184.216.34")).toBe(false);
  });

  it("rejects loopback, unique-local, link-local and IPv4-mapped private IPv6", () => {
    for (const address of ["::1", "::", "fe80::1", "fd00::1", "fc00::1", "ff02::1", "::ffff:192.168.1.1"]) {
      expect(isBlockedIpv6(address), address).toBe(true);
    }
    expect(isBlockedIpv6("2606:4700:4700::1111")).toBe(false);
  });

  it("only treats global unicast addresses as public", () => {
    expect(isPublicAddress("8.8.8.8")).toBe(true);
    expect(isPublicAddress("::1")).toBe(false);
  });

  it("refuses a host when any DNS answer is private", async () => {
    const result = await resolvePublicHost("example.test", async () => [
      { address: "93.184.216.34", family: 4 },
      { address: "10.0.0.5", family: 4 },
    ]);
    expect(result).toEqual({ ok: false, reason: "private-address" });
  });

  it("refuses a host that does not resolve, and accepts a public answer", async () => {
    expect(await resolvePublicHost("missing.test", async () => { throw new Error("ENOTFOUND"); })).toEqual({
      ok: false,
      reason: "unresolvable",
    });
    expect(await resolvePublicHost("empty.test", async () => [])).toEqual({ ok: false, reason: "no-address" });
    const ok = await resolvePublicHost("example.test", async () => [{ address: "93.184.216.34", family: 4 }]);
    expect(ok.ok).toBe(true);
  });
});

describe("playground endpoints in 0.30", () => {
  it("has unique ids and only allow-listed https hosts", () => {
    const ids = PLAYGROUND_ENDPOINTS.map((endpoint) => endpoint.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const endpoint of PLAYGROUND_ENDPOINTS) {
      const values = Object.fromEntries(endpoint.params.map((param) => [param.key, param.example]));
      const built = buildPlaygroundRequest(endpoint.id, values);
      expect(built.ok, endpoint.id).toBe(true);
      if (built.ok) {
        const url = new URL(built.url);
        expect(url.protocol).toBe("https:");
        expect(PLAYGROUND_HOSTS.has(url.host)).toBe(true);
      }
    }
  });

  it("adds Wikipedia, Open Library and Nominatim and rejects injected values", () => {
    for (const id of ["wikipedia-summary", "openlibrary-search", "nominatim-search"]) {
      expect(PLAYGROUND_ENDPOINTS.some((endpoint) => endpoint.id === id)).toBe(true);
    }
    expect(buildPlaygroundRequest("wikipedia-summary", { title: "Liquid glass" }).ok).toBe(true);
    expect(buildPlaygroundRequest("wikipedia-summary", { title: "../admin" }).ok).toBe(false);
    expect(buildPlaygroundRequest("wikipedia-summary", { title: "a".repeat(200) }).ok).toBe(false);
    expect(buildPlaygroundRequest("openlibrary-search", { q: "design&limit=999" }).ok).toBe(false);
    expect(buildPlaygroundRequest("openlibrary-search", { q: "a" }).ok).toBe(false);
    expect(buildPlaygroundRequest("nominatim-search", { q: "Lisbon; DROP" }).ok).toBe(false);
  });

  it("links every playground endpoint to a catalogued API", () => {
    for (const endpoint of PLAYGROUND_ENDPOINTS) {
      expect(API_BY_ID.has(endpoint.apiId), endpoint.id).toBe(true);
    }
  });
});

describe("SDK library", () => {
  it("has unique ids, https documentation and valid languages", () => {
    const ids = SDKS.map((sdk) => sdk.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const sdk of SDKS) {
      expect(sdk.docsUrl.startsWith("https://"), sdk.id).toBe(true);
      expect(sdk.languages.length).toBeGreaterThan(0);
      for (const language of sdk.languages) {
        expect(SDK_LANGUAGES).toContain(language);
      }
      if (sdk.apiId) expect(API_BY_ID.has(sdk.apiId), `${sdk.id} -> ${sdk.apiId}`).toBe(true);
    }
    expect(SDK_STATS.total).toBe(SDKS.length);
    expect(SDK_STATS.official + SDK_STATS.community).toBe(SDKS.length);
  });

  it("covers every supported language and both kinds of client", () => {
    for (const language of SDK_LANGUAGES) {
      expect(SDKS.some((sdk) => sdk.languages.includes(language)), language).toBe(true);
    }
    expect(SDKS.some((sdk) => sdk.official)).toBe(true);
    expect(SDKS.some((sdk) => !sdk.official)).toBe(true);
  });
});

describe("developer services", () => {
  it("has unique ids, valid categories and resolvable alternatives", () => {
    const ids = SERVICES.map((service) => service.id);
    expect(new Set(ids).size).toBe(ids.length);
    const known = new Set(ids);
    for (const service of SERVICES) {
      expect(SERVICE_CATEGORIES).toContain(service.category);
      expect(service.pricingUrl.startsWith("https://"), service.id).toBe(true);
      for (const alternative of service.alternatives) {
        expect(known.has(alternative), `${service.id} -> ${alternative}`).toBe(true);
      }
    }
    expect(SERVICE_STATS.total).toBe(SERVICES.length);
  });
});

describe("project ideas", () => {
  it("references only resources that exist", () => {
    const slugs = IDEAS.map((idea) => idea.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const serviceIds = new Set(SERVICES.map((service) => service.id));
    const communityIds = new Set(COMMUNITIES.map((community) => community.id));
    for (const idea of IDEAS) {
      for (const apiId of idea.apis) expect(API_BY_ID.has(apiId), `${idea.slug} -> ${apiId}`).toBe(true);
      for (const serviceId of idea.services) expect(serviceIds.has(serviceId), `${idea.slug} -> ${serviceId}`).toBe(true);
      for (const communityId of idea.communities) expect(communityIds.has(communityId), `${idea.slug} -> ${communityId}`).toBe(true);
      for (const libraryId of idea.libraryIds) expect(LIBRARY_BY_ID.has(libraryId), `${idea.slug} -> ${libraryId}`).toBe(true);
      expect(idea.stepsPt.length).toBeGreaterThan(2);
      expect(idea.stepsEn.length).toBe(idea.stepsPt.length);
      expect(idea.preview).toBe("conceptual");
    }
  });

  it("states a conceptual preview so no plan is counted as a demo", () => {
    for (const idea of IDEA_BY_SLUG.values()) {
      expect(idea.previewNotePt.length).toBeGreaterThan(20);
      expect(idea.previewNoteEn.length).toBeGreaterThan(20);
    }
  });
});

describe("API dataset after 0.30", () => {
  it("has unique ids, https documentation and valid categories", () => {
    const ids = APIS.map((api) => api.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const api of APIS) {
      expect(api.docsUrl.startsWith("https://"), api.id).toBe(true);
      expect(api.baseUrl.startsWith("https://"), api.id).toBe(true);
    }
    expect(APIS.length).toBeGreaterThanOrEqual(52);
  });

  it("does not claim a playground for an API that failed verification", () => {
    expect(APIS.find((api) => api.id === "jikan")?.playground).toBe(false);
  });

  it("does not claim a key-free playground for an API without an endpoint", () => {
    const playgroundApis = new Set(PLAYGROUND_ENDPOINTS.map((endpoint) => endpoint.apiId));
    for (const api of APIS.filter((entry) => entry.playground)) {
      expect(playgroundApis.has(api.id), api.id).toBe(true);
    }
  });
});
