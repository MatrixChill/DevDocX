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

  it("surfaces real platform gallery demonstrations with direct deep links", () => {
    const pt = buildPalette("diálogo com foco preso", "pt");
    const group = pt.groups.find((entry) => entry.label === "Galerias por plataforma");
    expect(group, "gallery group").toBeDefined();
    expect(group!.rows[0]?.href).toBe("/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus");
    expect(group!.rows[0]?.label).toBe("Diálogo com foco preso");
    expect(group!.rows[0]?.hint).toContain("shadcn/ui");

    const en = buildPalette("spring layout", "en");
    const enGroup = en.groups.find((entry) => entry.label === "Platform galleries");
    expect(enGroup, "English gallery group").toBeDefined();
    expect(enGroup!.rows.some((row) => row.href === "/design/platforms/motion?item=motion-x-spring-layout")).toBe(true);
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
