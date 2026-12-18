/**
 * Contact sheets for the release 049 theme/size matrix.
 * Requires the images produced by scripts/capture-049-themes.mjs.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const SRC = "docs/screenshots/release-049-themes";
const OUT = "docs/screenshots/release-049-themes/sheets";
const THEMES = ["ink", "paper", "amoled"];
const PAGES = ["home", "platforms", "gallery", "reference"];
const GROUPS = [
  { name: "mobile", widths: [320, 390], tileWidth: 300 },
  { name: "wide", widths: [768, 1440, 1920], tileWidth: 420 },
];

await mkdir(OUT, { recursive: true });

for (const page of PAGES) {
  for (const group of GROUPS) {
    const tiles = [];
    for (let row = 0; row < THEMES.length; row += 1) {
      for (let col = 0; col < group.widths.length; col += 1) {
        const theme = THEMES[row];
        const width = group.widths[col];
        const file = `${SRC}/${page}-${theme}-${width}.png`;
        const resized = await sharp(file)
          .resize({ width: group.tileWidth, withoutEnlargement: false })
          .png()
          .toBuffer();
        const meta = await sharp(resized).metadata();
        tiles.push({
          input: resized,
          left: col * (group.tileWidth + 16) + 16,
          top: row * (Math.max(...group.widths.map(() => meta.height ?? 0)) + 16) + 16,
          width: meta.width,
          height: meta.height,
          row,
          col,
        });
      }
    }
    // Recompute row heights from actual resized tiles so rows never overlap.
    const rowHeights = THEMES.map((_, row) => {
      const rowTiles = tiles.filter((tile) => tile.row === row);
      return Math.max(...rowTiles.map((tile) => tile.height ?? 0));
    });
    let y = 16;
    for (let row = 0; row < THEMES.length; row += 1) {
      for (const tile of tiles.filter((entry) => entry.row === row)) {
        tile.top = y;
      }
      y += rowHeights[row] + 16;
    }
    const width = group.widths.length * (group.tileWidth + 16) + 16;
    const height = y;
    const labels = THEMES.map((theme, row) => {
      const top = tiles.find((tile) => tile.row === row)?.top ?? 0;
      return `<text x="4" y="${top + 14}" fill="#111">${theme}</text>`;
    }).join("");
    const labelSvg = Buffer.from(
      `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${labels}</svg>`,
    );
    await sharp({ create: { width, height, channels: 3, background: { r: 245, g: 245, b: 245 } } })
      .composite([...tiles.map((tile) => ({ input: tile.input, left: tile.left, top: tile.top })), { input: labelSvg, left: 0, top: 0 }])
      .jpeg({ quality: 78 })
      .toFile(`${OUT}/${page}-${group.name}.jpg`);
    console.log(`${page}-${group.name}: ${width}x${height}`);
  }
}
