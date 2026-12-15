#!/usr/bin/env node
/**
 * Generates the PWA icons as real PNGs, without image dependencies.
 * Draws the DevDocX bracket mark: ink background, warm-white brackets, lime slash.
 */
import { deflateSync } from "node:zlib";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "public", "icons");

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuffer = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function drawIcon(size) {
  const scale = size / 512;
  const pixels = Buffer.alloc(size * size * 4);

  const bg = [8, 9, 11, 255];
  const fg = [236, 234, 228, 255];
  const accent = [201, 242, 77, 255];

  const rect = (x0, y0, x1, y1, color) => {
    const X0 = Math.round(x0 * scale), X1 = Math.round(x1 * scale);
    const Y0 = Math.round(y0 * scale), Y1 = Math.round(y1 * scale);
    for (let y = Y0; y < Y1; y++) {
      for (let x = X0; x < X1; x++) {
        if (x < 0 || y < 0 || x >= size || y >= size) continue;
        const i = (y * size + x) * 4;
        pixels[i] = color[0];
        pixels[i + 1] = color[1];
        pixels[i + 2] = color[2];
        pixels[i + 3] = color[3];
      }
    }
  };

  // background with rounded-ish corners (cut the 24px corners)
  rect(0, 0, size, size, bg);
  const corner = 96;
  for (let y = 0; y < corner * scale; y++) {
    for (let x = 0; x < corner * scale; x++) {
      const dx = corner * scale - x;
      const dy = corner * scale - y;
      if (dx * dx + dy * dy > corner * scale * corner * scale) {
        const i = (Math.floor(y) * size + Math.floor(x)) * 4;
        pixels[i + 3] = 0;
        const j = (Math.floor(y) * size + (size - 1 - Math.floor(x))) * 4;
        pixels[j + 3] = 0;
        const k = ((size - 1 - Math.floor(y)) * size + Math.floor(x)) * 4;
        pixels[k + 3] = 0;
        const l = ((size - 1 - Math.floor(y)) * size + (size - 1 - Math.floor(x))) * 4;
        pixels[l + 3] = 0;
      }
    }
  }

  // left bracket
  rect(148, 150, 178, 362, fg);
  rect(148, 150, 214, 180, fg);
  rect(148, 332, 214, 362, fg);
  // right bracket
  rect(334, 150, 364, 362, fg);
  rect(298, 150, 364, 180, fg);
  rect(298, 332, 364, 362, fg);
  // lime slash
  for (let t = 0; t < 1; t += 1 / 4000) {
    const x = 288 - t * 76;
    const y = 158 + t * 196;
    rect(x - 13, y - 13, x + 13, y + 13, accent);
  }

  return pixels;
}

function encodePng(size) {
  const pixels = drawIcon(size);
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter: none
    pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

await mkdir(OUT_DIR, { recursive: true });
for (const size of [192, 512]) {
  const file = path.join(OUT_DIR, `icon-${size}.png`);
  await writeFile(file, encodePng(size));
  console.log("wrote", path.relative(process.cwd(), file));
}
await writeFile(path.join(OUT_DIR, "icon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" rx="96" fill="#08090b"/><path d="M178 150v212M148 150h66M148 362h66M334 150v212M298 150h66M298 362h66" stroke="#eceae4" stroke-width="30" stroke-linecap="square"/><path d="M288 158 212 354" stroke="#c9f24d" stroke-width="26" stroke-linecap="square"/></svg>\n`);
console.log("wrote public/icons/icon.svg");
