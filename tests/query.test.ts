import { describe, expect, it } from "vitest";
import { buildSearchString, parseQuery, parseView, toggleInList } from "@/lib/query";

describe("query serialisation", () => {
  it("parses repeated filters from a comma list", () => {
    const q = parseQuery({ pricing: "free,freemium", platform: ["linux"], category: "development/ide" });
    expect(q.pricing).toEqual(["free", "freemium"]);
    expect(q.platform).toEqual(["linux"]);
    expect(q.category).toBe("development/ide");
  });

  it("ignores invalid sort and clamps pages", () => {
    expect(parseQuery({ sort: "hacked" }).sort).toBe("relevance");
    expect(parseQuery({ page: "0" }).page).toBe(1);
    expect(parseQuery({ page: "9999" }).page).toBe(500);
  });

  it("builds a clean query string and drops page=1", () => {
    const qs = buildSearchString({ category: "design/icons" }, { page: "1", pricing: ["free"] });
    expect(qs).toContain("category=design%2Ficons");
    expect(qs).toContain("pricing=free");
    expect(qs).not.toContain("page=1");
  });

  it("removes empty values", () => {
    expect(buildSearchString({}, { q: "", tag: [] })).toBe("");
  });

  it("toggles list membership immutably", () => {
    const list = ["free"];
    expect(toggleInList(list, "free")).toEqual([]);
    expect(toggleInList(list, "paid")).toEqual(["free", "paid"]);
    expect(list).toEqual(["free"]);
  });

  it("validates view modes", () => {
    expect(parseView({ view: "cards" })).toBe("cards");
    expect(parseView({ view: "nonsense" })).toBe("gallery");
  });
});
