import { describe, expect, it } from "vitest";
import {
  EXPORT_DURATIONS,
  EXPORT_MAX_CONTINUOUS_MS,
  EXPORT_MAX_PIXELS,
  EXPORT_SIZES,
  clampExportSize,
  coverRect,
  exportFileName,
  formatBytes,
  resolveExportSize,
} from "@/lib/export-stage";
import { parseWebmMetadata } from "@/lib/webm";

describe("export sizes", () => {
  it("offers real aspect ratios and native stage export", () => {
    expect(EXPORT_SIZES.map((size) => size.id)).toEqual(["stage", "720p", "1080p", "square", "portrait"]);
    expect(resolveExportSize("1080p", 900, 600)).toEqual({ width: 1920, height: 1080 });
    expect(resolveExportSize("square", 900, 600)).toEqual({ width: 1080, height: 1080 });
  });

  it("uses the live stage size and forces even dimensions", () => {
    expect(resolveExportSize("stage", 1441, 901)).toEqual({ width: 1440, height: 900 });
    expect(resolveExportSize("stage", 1, 1)).toEqual({ width: 64, height: 64 });
  });

  it("covers the target without distorting the source", () => {
    const wide = coverRect(1600, 900, 1080, 1080);
    expect(wide.width).toBeCloseTo(1920, 5);
    expect(wide.height).toBeCloseTo(1080, 5);
    expect(wide.x).toBeCloseTo(-420, 5);

    const tall = coverRect(800, 1200, 1920, 1080);
    expect(tall.width).toBeCloseTo(1920, 5);
    expect(tall.height).toBeCloseTo(2880, 5);
    expect(tall.y).toBeCloseTo(-900, 5);
  });

  it("never returns zero or negative dimensions", () => {
    const zero = coverRect(0, 0, 100, 50);
    expect(zero.width).toBeGreaterThan(0);
    expect(zero.height).toBeGreaterThan(0);
  });

  it("keeps an oversized stage inside the memory budget without changing its shape", () => {
    const huge = clampExportSize(7680, 4320);
    expect(huge.width * huge.height).toBeLessThanOrEqual(EXPORT_MAX_PIXELS);
    expect(huge.width / huge.height).toBeCloseTo(16 / 9, 2);
    expect(clampExportSize(1280, 720)).toEqual({ width: 1280, height: 720 });
  });

  it("caps a continuous recording at one minute", () => {
    expect(EXPORT_MAX_CONTINUOUS_MS).toBe(60_000);
    const loop = EXPORT_DURATIONS.find((entry) => entry.id === "loop");
    expect(loop?.ms ?? EXPORT_MAX_CONTINUOUS_MS).toBe(EXPORT_MAX_CONTINUOUS_MS);
  });
});

describe("export metadata helpers", () => {
  it("writes a safe, dated file name", () => {
    const name = exportFileName("Fluid Orb", "1920p", "webm", new Date("2026-12-06T10:00:00Z"));
    expect(name).toBe("devdocx-fluid-orb-1920p-2026-12-06.webm");
    expect(exportFileName("  ", "  ", "png", new Date("2026-12-06T10:00:00Z"))).toBe(
      "devdocx-stage-export-2026-12-06.png",
    );
  });

  it("keeps a continuous option and real durations", () => {
    expect(EXPORT_DURATIONS.find((entry) => entry.id === "loop")?.ms).toBeNull();
    expect(EXPORT_DURATIONS.filter((entry) => entry.ms !== null).map((entry) => entry.ms)).toEqual([
      3_000, 5_000, 8_000,
    ]);
  });

  it("formats bytes for the status line", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2 kB");
    expect(formatBytes(2 * 1024 * 1024)).toBe("2 MB");
  });

  it("rejects a truncated file instead of calling it a WebM", () => {
    expect(parseWebmMetadata(new ArrayBuffer(8))).toBeNull();
    const bogus = new Uint8Array(32);
    bogus.set([0x1a, 0x45, 0xdf, 0xa3]);
    expect(parseWebmMetadata(bogus.buffer)).toBeNull();
  });
});
