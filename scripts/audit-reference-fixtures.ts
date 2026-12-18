import { readdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { analyzeReference, sampleImageGrid } from "../lib/reference-image";

async function main() {
  const dir = join(process.cwd(), "e2e/fixtures/references");
  const files = readdirSync(dir).filter((name) => name.endsWith(".png")).sort();
  for (const file of files) {
    const { data, info } = await sharp(join(dir, file))
      .resize({ width: 160, height: 160, fit: "inside" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const grid = sampleImageGrid(data, info.width, info.height, 2400);
    const analysis = analyzeReference(grid.pixels, { width: grid.width, height: grid.height });
    console.log(
      JSON.stringify({
        file,
        style: analysis.style.styleId,
        confidence: analysis.style.confidence,
        metrics: analysis.metrics,
        components: analysis.components.map((entry) => entry.id),
        effects: analysis.effects.map((entry) => entry.id),
        materials: analysis.materials.map((entry) => entry.id),
        typefaces: analysis.typefaces.map((entry) => entry.id),
      }),
    );
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
