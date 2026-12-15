import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("public brand asset policy", () => {
  it("ships no hand-checked third-party logo files", () => {
    expect(existsSync(path.join(root, "public", "brands"))).toBe(false);
    expect(existsSync(path.join(root, "lib", "brand-extra.ts"))).toBe(false);
  });
});
