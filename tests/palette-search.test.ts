import { describe, expect, it } from "vitest";
import { buildPalette, dedupePaletteGroups } from "@/lib/palette-search";

const rows = (query: string) => buildPalette(query, "pt").groups.flatMap((group) => group.rows);

describe("shared palette search", () => {
  it("returns APIs that document no card, in English and Portuguese", () => {
    for (const query of ["free API no credit card", "APIs gratuitas sem cartão"]) {
      const result = buildPalette(query, "pt");
      expect(result.intent.noCard).toBe(true);
      const apis = result.groups.find((group) => group.rows.some((row) => row.kind === "api"));
      expect(apis?.rows.length).toBeGreaterThan(0);
      for (const row of apis!.rows) {
        expect(row.href.startsWith("/apis/")).toBe(true);
        expect(row.hint).toContain("sem cartão");
      }
    }
  });

  it("finds the /systems destination for an operating-systems question", () => {
    const result = buildPalette("sistemas operativos", "pt");
    expect(result.groups[0]?.rows.some((row) => row.href === "/systems")).toBe(true);
  });

  it("dedupes the same destination across the local page group and the server groups", () => {
    const merged = dedupePaletteGroups([
      { label: "Pages", rows: [{ href: "/systems", label: "Sistemas e alvos" }] },
      { label: "Matches", rows: [{ href: "/systems/", label: "Sistemas e alvos" }, { href: "/resources/foo", label: "Foo" }] },
    ]);
    expect(merged).toHaveLength(2);
    expect(merged[1]!.rows.map((row) => row.href)).toEqual(["/resources/foo"]);
  });

  it("keeps an invented word empty", () => {
    const result = buildPalette("zorblaxtron", "pt");
    expect(result.empty).toBe(true);
    expect(result.groups).toHaveLength(0);
  });

  it("does not repeat a destination or a record", () => {
    for (const query of ["sistemas operativos", "free API no credit card", "skills de design para Claude Code"]) {
      const hrefs = rows(query).map((row) => row.href.replace(/\/$/, "").toLowerCase());
      expect(new Set(hrefs).size).toBe(hrefs.length);
    }
  });
});
