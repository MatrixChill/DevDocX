import { describe, expect, it } from "vitest";
import { readApiQuestion, searchApis } from "@/lib/api-search";
import { parseIntent } from "@/lib/search";

describe("free API search", () => {
  it("reads a Portuguese 'no card' sentence as a condition", () => {
    const intent = parseIntent("APIs gratuitas sem cartão");
    expect(intent.constraints).toContain("no-card");
    expect(intent.constraints).toContain("free");
    expect(intent.terms).not.toContain("cartao");
  });

  it("returns callable APIs that document no card requirement", () => {
    const items = searchApis("APIs gratuitas sem cartão", 8);
    expect(items.length).toBeGreaterThan(3);
    for (const api of items) {
      expect(api.cardRequired).toBe("no");
      expect(api.pricing).not.toBe("paid");
    }
    expect(items.some((api) => api.auth === "none")).toBe(true);
  });

  it("does not return API development tools as if they were APIs", () => {
    const names = searchApis("APIs gratuitas sem cartão", 8).map((api) => api.name.toLowerCase());
    expect(names.some((name) => /postman|insomnia|bruno|hoppscotch|scalar/.test(name))).toBe(false);
  });

  it("matches the subject, not only the price, when a topic is named", () => {
    const items = searchApis("API gratuita sem cartão para dados de clima", 6);
    expect(items.length).toBeGreaterThan(0);
    expect(items.some((api) => api.category === "weather")).toBe(true);
    for (const api of items) expect(api.cardRequired).toBe("no");
  });

  it("keeps an unknown card requirement out of a no-card answer", () => {
    const intent = readApiQuestion("API sem cartão");
    expect(intent.noCard).toBe(true);
    for (const api of searchApis("API sem cartão", 12)) {
      expect(api.cardRequired).toBe("no");
    }
  });
});
