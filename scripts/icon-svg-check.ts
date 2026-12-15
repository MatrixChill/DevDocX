/**
 * Proves that the icon SVG allow-list keeps every body in the nine installed
 * `@iconify-json/*` packages. Run after a dependency bump:
 *
 *   npm run icons:check
 *
 * It reads the same sanitiser the API uses, so a package update that introduces
 * a new tag or attribute fails here instead of silently emptying icons in the
 * studio.
 */
import { readFileSync } from "node:fs";
import { sanitizeIconBody } from "../lib/icon-svg";

const SETS = ["lucide", "ph", "tabler", "iconoir", "heroicons", "material-symbols", "ri", "bi", "simple-icons"] as const;

let total = 0;
let rejected = 0;
for (const set of SETS) {
  const file = JSON.parse(readFileSync(`node_modules/@iconify-json/${set}/icons.json`, "utf8")) as {
    icons?: Record<string, { body?: string }>;
  };
  const icons = Object.entries(file.icons ?? {});
  const bad: string[] = [];
  for (const [name, icon] of icons) {
    total += 1;
    if (sanitizeIconBody(icon.body ?? "") === null) bad.push(name);
  }
  rejected += bad.length;
  console.log(`${set}: ${icons.length} icons, ${bad.length} rejected${bad.length ? ` (${bad.slice(0, 5).join(", ")})` : ""}`);
}

console.log(`total: ${total} icons, ${rejected} rejected`);
process.exit(rejected === 0 ? 0 : 1);
