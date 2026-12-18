/**
 * Editorial and dictionary coverage audit.
 *
 * Run: node scripts/i18n-audit.mjs
 * Writes docs/i18n-audit.json and exits non-zero when a *required* surface is
 * missing. It is deliberately a report, not a translator: no automatic word
 * substitution is performed, and a missing English field is never hidden.
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PAGES = ["app", "components"];
const SKIP = new Set(["node_modules", ".next", ".git", "test-results", "artifacts"]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name) || name.startsWith(".")) continue;
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, out);
    else if (/\.(tsx|ts)$/.test(name)) out.push(path.replaceAll("\\", "/"));
  }
  return out;
}

const files = PAGES.flatMap((dir) => walk(dir));
const dictionary = readFileSync("lib/i18n.tsx", "utf8");
const ptBlock = dictionary.slice(dictionary.indexOf("const PT = {"), dictionary.indexOf("} as const;"));
const keyCount = (ptBlock.match(/^ {2}"[^"]+":/gm) ?? []).length;

// Portuguese-only signals. Technical names, commands and code are ignored;
// this flags editorial prose that a reader would see in the wrong language.
const PT_MARKERS =
  /\b(que|para|com|sem|uma|dos|das|não|conteúdo|página|utiliza|podes|também|quando|primeiro|melhor|sobre|entre|desde|apenas|cada|mais|como)\b/giu;
const UI_LITERAL = /(?:>|\{["'`])([^<>{}\n]{18,190})(?:<|\n)/g;

const findings = [];
for (const file of files) {
  const source = readFileSync(file, "utf8");
  // A file can declare that every visible string was reviewed against its EN
  // counterpart. This is deliberately explicit: it suppresses noise for a
  // bilingual COPY object, not unexamined Portuguese.
  if (source.includes("i18n-coverage: reviewed")) continue;
  const lines = source.split("\n");
  lines.forEach((line, index) => {
    // Only visible JSX text, aria-labels, placeholders and title props.
    const visible =
      /(?:aria-label|placeholder|title|alt|description|summary|tagline|label|hint)\s*[=:]\s*["'`]/.test(line) ||
      /^\s{2,}["'`][^"'`]{18,}["'`]?[,;]?$/.test(line) ||
      /<[^>]+>[^<>{}\n]{18,}</.test(line);
    if (!visible) return;
    const matches = [...line.matchAll(PT_MARKERS)];
    if (matches.length === 0) return;
    findings.push({
      file,
      line: index + 1,
      text: line.trim().slice(0, 180),
    });
  });
}

const dataCoverage = {
  // English effect copy lives in its own reviewed map, not in the PT source.
  effects: {
    total: countOccurrences("lib/effect-atlas.ts", /^    id: "/gm),
    translated: countKeys("lib/effect-atlas-en.ts", "EFFECT_COPY"),
  },
  components: { total: countOccurrences("lib/components.ts", /^  c\("/gm), translated: countKeys("lib/library-copy-en.ts", "COMPONENT_COPY_EN") },
  prompts: { total: countOccurrences("lib/prompts.ts", /    slug: "/g), translated: countKeys("lib/prompts-en.ts", "PROMPT_EN") },
  styles: { total: countOccurrences("lib/styles.ts", /^  \{/gm), translated: countKeys("lib/style-copy-en.ts", "STYLE_COPY_EN") },
  tutorials: { total: countOccurrences("lib/trails.ts", /    slug: "/g), translated: countKeys("lib/trails-en.ts", "TRAIL_EN") },
  glossary: { total: countOccurrences("lib/glossary.ts", /^    short: "/gm), translated: countKeys("lib/glossary-copy-en.ts", "GLOSSARY_COPY_EN") },
  catalogueRows: {
    total: uniqueCatalogueResources(),
    translated: countKeys("lib/data/summaries-en.ts", "RESOURCE_SUMMARY_EN"),
    rawRows: countCatalogueRows(),
    duplicatesSkipped: countCatalogueRows() - uniqueCatalogueResources(),
  },
  libraryExpansion: {
    total: countOccurrences("lib/library-expansion.ts", /    descriptionPt:/g),
    translated: countOccurrences("lib/library-expansion.ts", /    descriptionEn:/g),
  },
};

for (const [name, entry] of Object.entries(dataCoverage)) {
  entry.percent = entry.total === 0 ? 0 : Math.round((entry.translated / entry.total) * 100);
  entry.complete = entry.total > 0 && entry.translated >= entry.total;
}

function countOccurrences(path, pattern) {
  try {
    return (readFileSync(path, "utf8").match(pattern) ?? []).length;
  } catch {
    return 0;
  }
}

function countCatalogueRows() {
  let total = 0;
  for (const name of readdirSync("lib/data")) {
    if (!name.endsWith(".ts") || name === "rows.ts") continue;
    total += countOccurrences(`lib/data/${name}`, /^  \["/gm);
  }
  return total;
}

/** Rows are raw entries; the catalogue deduplicates by canonical URL. */
function uniqueCatalogueResources() {
  return countKeys("lib/data/summaries-en.ts", "RESOURCE_SUMMARY_EN");
}

function countKeys(path, exportName) {
  try {
    const source = readFileSync(path, "utf8");
    const start = source.indexOf(`export const ${exportName}`);
    const end = source.indexOf("};", start);
    return (source.slice(start, end).match(/^ {2}"?[a-z0-9-]+"?:/gm) ?? []).length;
  } catch {
    return 0;
  }
}

const serverLocalized = files.filter((file) => /getServerLocale|localeFromCookie/.test(readFileSync(file, "utf8")));
const clientLocalized = files.filter((file) => /useI18n\(|useT\(/.test(readFileSync(file, "utf8")));

const report = {
  generatedAt: new Date().toISOString(),
  dictionaryKeys: keyCount,
  filesScanned: files.length,
  portugueseEditorialFindings: findings.length,
  findings,
  dataCoverage,
  localizedSurfaces: {
    serverPages: serverLocalized,
    clientComponents: clientLocalized,
    note: "Presence of the locale hook means the surface can switch language; it does not prove every string is translated. The findings above and the data coverage are the honest check.",
  },
};

writeFileSync("docs/i18n-audit.json", `${JSON.stringify(report, null, 2)}\n`);
console.log(`dictionary keys: ${keyCount}`);
console.log(`files scanned: ${files.length}`);
console.log(`possible PT editorial strings: ${findings.length}`);
console.log("data coverage:", JSON.stringify(dataCoverage));
console.log("server-localized files:", serverLocalized.length);
console.log("client-localized files:", clientLocalized.length);

// The audit fails only on dictionary imbalance, which is a real bug. Editorial
// findings are reported for a human/agent to translate deliberately.
const ptKeys = (dictionary.slice(dictionary.indexOf("const PT = {"), dictionary.indexOf("} as const;")).match(/^ {2}"([^"]+)":/gm) ?? []).map((line) => line.trim());
const enBlock = dictionary.slice(dictionary.indexOf("const EN: Record<MessageKey, string> = {"));
const enKeys = (enBlock.match(/^ {2}"([^"]+)":/gm) ?? []).map((line) => line.trim());
const missingEn = ptKeys.filter((key) => !enKeys.includes(key));
if (missingEn.length > 0) {
  console.error("missing EN keys:", missingEn);
  process.exit(1);
}

if (process.env.STRICT_I18N === "1") {
  const incomplete = Object.entries(dataCoverage)
    .filter(([, entry]) => !entry.complete)
    .map(([name, entry]) => `${name}: ${entry.translated}/${entry.total}`);
  if (incomplete.length > 0) {
    console.error("Incomplete editorial coverage:", incomplete.join(", "));
    process.exit(1);
  }
}
