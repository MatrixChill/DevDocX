/**
 * Downloads the latin subset of each typeface used by the Typography Studio.
 *
 * Google Fonts serves the WOFF2 files; the families are under the SIL Open Font
 * Licence 1.1. We self-host them so the studio works offline and the browser
 * only downloads the faces the visitor asks to see.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const FONTS = [
  { id: "inter", family: "Inter", css: "Inter:wght@100..900" },
  { id: "fraunces", family: "Fraunces", css: "Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,100..900,0..100,0..1;1,9..144,100..900,0..100,0..1" },
  { id: "newsreader", family: "Newsreader", css: "Newsreader:ital,opsz,wght@0,6..72,200..800;1,6..72,200..800" },
  { id: "jetbrains-mono", family: "JetBrains Mono", css: "JetBrains Mono:wght@100..800" },
  { id: "space-grotesk", family: "Space Grotesk", css: "Space Grotesk:wght@300..700" },
  { id: "orbitron", family: "Orbitron", css: "Orbitron:wght@400..900" },
  { id: "oxanium", family: "Oxanium", css: "Oxanium:wght@200..800" },
  { id: "bungee", family: "Bungee", css: "Bungee" },
  { id: "dm-sans", family: "DM Sans", css: "DM Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000" },
  { id: "caveat", family: "Caveat", css: "Caveat:wght@400..700" },
  { id: "roboto-flex", family: "Roboto Flex", css: "Roboto Flex:opsz,wdth,wght@8..144,25..151,100..1000" },
  { id: "instrument-serif", family: "Instrument Serif", css: "Instrument Serif:ital@0;1" },
];

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const outDir = join(process.cwd(), "public", "fonts");
await mkdir(outDir, { recursive: true });

const manifest = [];

for (const font of FONTS) {
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font.css).replace(/%3A/g, ":").replace(/%40/g, "@").replace(/%3B/g, ";").replace(/%2C/g, ",")}&display=swap`;
  const response = await fetch(url, { headers: { "user-agent": UA } });
  if (!response.ok) {
    console.error(`FAIL ${font.family} ${response.status}`);
    continue;
  }
  const css = await response.text();
  const blocks = css.split("@font-face").slice(1);
  let downloaded = 0;
  for (const block of blocks) {
    const range = block.match(/unicode-range:\s*([^;]+);/)?.[1] ?? "";
    const isLatin = range.includes("U+0000-00FF");
    const isSingleScript = !range && blocks.length === 1;
    if (!isLatin && !isSingleScript) continue;
    const weight = block.match(/font-weight:\s*([^;]+);/)?.[1]?.trim() ?? "400";
    const style = block.match(/font-style:\s*([^;]+);/)?.[1]?.trim() ?? "normal";
    const src = block.match(/url\((https:[^)]+\.woff2)\)/)?.[1];
    if (!src) continue;
    const suffix = style === "italic" ? `${weight.split(" ")[0]}-italic` : weight.split(" ")[0];
    const file = `${font.id}-${suffix.replace(/\s+/g, "")}.woff2`;
    const binary = await fetch(src, { headers: { "user-agent": UA } });
    if (!binary.ok) {
      console.error(`FAIL file ${font.family} ${suffix} ${binary.status}`);
      continue;
    }
    await writeFile(join(outDir, file), Buffer.from(await binary.arrayBuffer()));
    manifest.push({ id: font.id, family: font.family, weight, style, file });
    downloaded += 1;
  }
  console.log(`${font.family}: ${downloaded} file(s)`);
}

await writeFile(join(process.cwd(), "data", "fonts-manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`total ${manifest.length}`);
