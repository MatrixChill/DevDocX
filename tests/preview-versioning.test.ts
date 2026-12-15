import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CAPTURES, CAPTURE_STATS, captureFor } from "@/lib/preview-captures";

const root = process.cwd();

describe("public preview asset policy", () => {
  it("does not redistribute third-party website captures", () => {
    expect(existsSync(path.join(root, "public", "previews"))).toBe(false);
    expect(existsSync(path.join(root, "lib", "data", "preview-captures.json"))).toBe(false);
    expect(CAPTURES).toEqual([]);
    expect(CAPTURE_STATS.total).toBe(0);
    expect(CAPTURE_STATS.storedFiles).toBe(0);
  });

  it("returns a pending preview for every website reference", () => {
    expect(captureFor("https://example.com/")).toBeNull();
    expect(captureFor(null)).toBeNull();
  });
});
