import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { APIS, API_CATEGORIES, API_STATS, API_BY_ID } from "@/lib/data/apis";
import {
  PLAYGROUND_ENDPOINTS,
  PLAYGROUND_HOSTS,
  PLAYGROUND_MAX_BYTES,
  PLAYGROUND_TIMEOUT_MS,
  buildPlaygroundRequest,
} from "@/lib/api-playground";
import { COMMUNITIES, COMMUNITY_AREAS } from "@/lib/data/communities";
import { CAPTURES, CAPTURE_STATS, captureFor } from "@/lib/preview-captures";

describe("API Hub data", () => {
  it("has unique ids and only declared categories", () => {
    const ids = APIS.map((api) => api.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const api of APIS) expect(API_CATEGORIES).toContain(api.category);
  });

  it("links every entry to https documentation and a base URL", () => {
    for (const api of APIS) {
      expect(api.docsUrl.startsWith("https://"), api.id).toBe(true);
      expect(api.baseUrl.startsWith("https://"), api.id).toBe(true);
      expect(api.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(api.summaryPt.length).toBeGreaterThan(20);
      expect(api.summaryEn.length).toBeGreaterThan(20);
      for (const alternative of api.alternatives) expect(API_BY_ID.has(alternative), `${api.id} → ${alternative}`).toBe(true);
    }
  });

  it("never claims a free tier without a pricing statement", () => {
    for (const api of APIS) {
      if (api.freeTier === "yes") expect(["free", "freemium"], api.id).toContain(api.pricing);
    }
    expect(API_STATS.total).toBe(APIS.length);
  });
});

describe("API Playground allow list", () => {
  it("only exposes endpoints of catalogued APIs", () => {
    for (const endpoint of PLAYGROUND_ENDPOINTS) {
      expect(API_BY_ID.has(endpoint.apiId), endpoint.id).toBe(true);
      expect(endpoint.docsUrl.startsWith("https://"), endpoint.id).toBe(true);
    }
    expect(new Set(PLAYGROUND_ENDPOINTS.map((endpoint) => endpoint.id)).size).toBe(PLAYGROUND_ENDPOINTS.length);
  });

  it("builds every example on an allow-listed https host", () => {
    for (const endpoint of PLAYGROUND_ENDPOINTS) {
      const values = Object.fromEntries(endpoint.params.map((param) => [param.key, param.example]));
      const result = buildPlaygroundRequest(endpoint.id, values);
      expect(result.ok, endpoint.id).toBe(true);
      if (result.ok) {
        const url = new URL(result.url);
        expect(url.protocol).toBe("https:");
        expect(PLAYGROUND_HOSTS.has(url.host), endpoint.id).toBe(true);
      }
    }
  });

  it("rejects an unknown endpoint and a URL smuggled as a parameter", () => {
    expect(buildPlaygroundRequest("https://evil.example", {})).toEqual({
      ok: false,
      error: "unknown-endpoint",
      fields: [],
    });

    const smuggled = buildPlaygroundRequest("github-repo", { owner: "https://evil.example", repo: "x" });
    expect(smuggled.ok).toBe(false);

    const path = buildPlaygroundRequest("pokeapi-pokemon", { name: "../../admin" });
    expect(path.ok).toBe(false);

    const outOfRange = buildPlaygroundRequest("open-meteo-forecast", { latitude: "999", longitude: "0" });
    expect(outOfRange.ok).toBe(false);

    const enumBypass = buildPlaygroundRequest("coingecko-price", { ids: "dogecoin", vs: "eur" });
    expect(enumBypass.ok).toBe(false);
  });

  it("keeps hard limits for the upstream call", () => {
    expect(PLAYGROUND_TIMEOUT_MS).toBeLessThanOrEqual(10_000);
    expect(PLAYGROUND_MAX_BYTES).toBeLessThanOrEqual(250_000);
    expect(PLAYGROUND_HOSTS.size).toBeGreaterThan(0);
    for (const host of PLAYGROUND_HOSTS) expect(host).not.toMatch(/localhost|127\.0\.0\.1|\.local/);
  });
});

describe("communities directory", () => {
  it("has unique ids, known areas and https destinations", () => {
    const ids = COMMUNITIES.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of COMMUNITIES) {
      expect(COMMUNITY_AREAS).toContain(entry.area);
      expect(entry.url.startsWith("https://"), entry.id).toBe(true);
      if (entry.rulesUrl) expect(entry.rulesUrl.startsWith("https://"), entry.id).toBe(true);
      expect(entry.language.length).toBeGreaterThan(1);
    }
  });
});

describe("authentic captures", () => {
  it("is internally consistent", () => {
    const ids = CAPTURES.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(CAPTURE_STATS.captured + CAPTURE_STATS.blocked + CAPTURE_STATS.failed).toBe(CAPTURE_STATS.total);
  });

  it("writes every claimed image and never claims one for a blocked page", () => {
    for (const entry of CAPTURES) {
      if (entry.status === "captured") {
        expect(entry.desktop, entry.id).toBeTruthy();
        expect(existsSync(path.join(process.cwd(), "public", entry.desktop!)), entry.id).toBe(true);
        if (entry.mobile) expect(existsSync(path.join(process.cwd(), "public", entry.mobile)), entry.id).toBe(true);
      } else {
        expect(entry.desktop, entry.id).toBeNull();
        expect(captureFor(entry.url)).toBeNull();
      }
    }
  });
});
