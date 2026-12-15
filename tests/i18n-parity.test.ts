import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatNumber } from "../lib/i18n";

const source = readFileSync(new URL("../lib/i18n.tsx", import.meta.url), "utf8");

function keysIn(blockStart: string, blockEnd: string) {
  const start = source.indexOf(blockStart);
  const end = source.indexOf(blockEnd, start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  const block = source.slice(start, end);
  return Array.from(block.matchAll(/^\s{2}"([^"]+)":/gm), (match) => match[1]!);
}

describe("typed PT/EN dictionaries", () => {
  const pt = keysIn("const PT = {", "} as const;");
  const en = keysIn("const EN: Record<MessageKey, string> = {", "};");

  it("has a substantial dictionary, not a header-only translation", () => {
    expect(pt.length).toBeGreaterThan(180);
    expect(pt).toContain("library.title");
    expect(pt).toContain("saved.collections");
    expect(pt).toContain("settings.language");
  });

  it("has exactly the same keys in both languages", () => {
    expect([...en].sort()).toEqual([...pt].sort());
  });

  it("does not leave a key empty", () => {
    for (const key of pt) {
      expect(source).toMatch(new RegExp(`"${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}":\\s*\\n?\\s*"[^"]+"`));
    }
  });

  it("sets both lang and data-locale before paint", () => {
    expect(source).toContain("r.lang=l");
    expect(source).toContain("r.dataset.locale=l");
    expect(source).toContain("ddx-locale");
  });

  it("formats numbers for the selected locale", () => {
    expect(formatNumber(1234.5, "pt")).toBe("1234,5");
    expect(formatNumber(1234.5, "en")).toBe("1,234.5");
  });
});
