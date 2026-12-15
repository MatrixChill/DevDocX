import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EXTRA_BRANDS } from "@/lib/brand-extra";
import { brandForName } from "@/lib/brand";

const root = process.cwd();

describe("hand-checked brand marks", () => {
  it("serves an icon-only, script-free SVG for every extra brand", () => {
    for (const entry of EXTRA_BRANDS) {
      const file = path.join(root, "public", "brands", `${entry.key}.svg`);
      expect(existsSync(file), entry.key).toBe(true);
      const svg = readFileSync(file, "utf8");
      expect(svg).toMatch(/<svg[\s>]/);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/\son\w+\s*=/i);
      expect(svg).not.toMatch(/<foreignObject/i);
      expect(svg).not.toMatch(/href\s*=\s*["']https?:/i);
      expect(svg).not.toMatch(/<use[^>]*href=["']#/i);
      // A wordmark is unreadable at 34 px, so the box must be close to square.
      const width = Number(svg.match(/<svg[^>]*width="(\d+(?:\.\d+)?)"/)?.[1] ?? 0);
      const height = Number(svg.match(/<svg[^>]*height="(\d+(?:\.\d+)?)"/)?.[1] ?? 0);
      expect(width).toBeGreaterThan(0);
      expect(height).toBeGreaterThan(0);
      expect(width / height, entry.key).toBeGreaterThan(0.6);
      expect(width / height, entry.key).toBeLessThan(1.7);
    }
  });

  it("resolves the catalogue name and declares the real source", () => {
    for (const entry of EXTRA_BRANDS) {
      for (const name of [entry.title, ...entry.names]) {
        const brand = brandForName(name);
        expect(brand, name).not.toBeNull();
        expect(brand?.key).toBe(entry.key);
        expect(brand?.source).toBe("vendor");
        expect(brand?.src).toBe(`/brands/${entry.key}.svg`);
        expect(brand?.licenseUrl).toBe(entry.licenseUrl);
      }
    }
  });
});
