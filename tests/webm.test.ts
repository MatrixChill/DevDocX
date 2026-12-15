import { describe, expect, it } from "vitest";
import { parseWebmMetadata } from "@/lib/webm";

function bytes(...values: number[]) {
  return new Uint8Array(values);
}

function concat(parts: Uint8Array[]) {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function idBytes(id: number) {
  const hex = id.toString(16).padStart(2, "0");
  const out = new Uint8Array(hex.length / 2);
  for (let index = 0; index < out.length; index += 1) {
    out[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return out;
}

function sizeBytes(size: number) {
  for (let length = 1; length <= 8; length += 1) {
    const max = 2 ** (7 * length) - 1;
    if (size < max) {
      const out = new Uint8Array(length);
      let value = size;
      for (let index = length - 1; index >= 0; index -= 1) {
        out[index] = value & 0xff;
        value = Math.floor(value / 256);
      }
      out[0] = (out[0] ?? 0) | (1 << (8 - length));
      return out;
    }
  }
  throw new Error("size too large");
}

function element(id: number, payload: Uint8Array) {
  return concat([idBytes(id), sizeBytes(payload.length), payload]);
}

function uint(value: number, length = 2) {
  const out = new Uint8Array(length);
  let rest = value;
  for (let index = length - 1; index >= 0; index -= 1) {
    out[index] = rest & 0xff;
    rest = Math.floor(rest / 256);
  }
  return out;
}

function float64(value: number) {
  const out = new Uint8Array(8);
  new DataView(out.buffer).setFloat64(0, value, false);
  return out;
}

function fixture({ duration = 4_200, width = 1280, height = 720 } = {}) {
  const info = element(0x1549a966, concat([element(0x2ad7b1, uint(1_000_000, 3)), element(0x4489, float64(duration))]));
  const video = element(0x00e0, concat([element(0x00b0, uint(width)), element(0x00ba, uint(height))]));
  const track = element(0x00ae, video);
  const tracks = element(0x1654ae6b, track);
  const segment = element(0x18538067, concat([info, tracks]));
  return concat([element(0x1a45dfa3, new Uint8Array(0)), segment]).buffer;
}

describe("WebM metadata", () => {
  it("reads dimensions and duration without a video element", () => {
    const metadata = parseWebmMetadata(fixture());
    expect(metadata).toEqual({ width: 1280, height: 720, duration: 4.2, durationKnown: true });
  });

  it("accepts a recording without a duration and keeps the byte dimensions", () => {
    const base = new Uint8Array(fixture({ duration: 0 }));
    const metadata = parseWebmMetadata(base.buffer);
    expect(metadata?.width).toBe(1280);
    expect(metadata?.height).toBe(720);
    expect(metadata?.durationKnown).toBe(false);
  });

  it("rejects a file without an EBML header or a video track", () => {
    expect(parseWebmMetadata(new Uint8Array(64).buffer)).toBeNull();
    const noTrack = element(0x18538067, element(0x1549a966, element(0x2ad7b1, uint(1_000_000, 3))));
    expect(parseWebmMetadata(concat([element(0x1a45dfa3, new Uint8Array(0)), noTrack]).buffer)).toBeNull();
  });
});
