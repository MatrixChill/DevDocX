#!/usr/bin/env node
/**
 * Preview inventory: fetch the app's own read-only counts and write a report.
 *
 * Usage:
 *   BASE_URL=http://127.0.0.1:3000 node scripts/preview-inventory.mjs
 *
 * The counts come from `/api/preview-inventory`, which is built from the same
 * `LIBRARY_ITEMS` the gallery renders. This matters: an earlier draft counted
 * occurrences in source files and reported numbers the UI never showed.
 *
 * The report classifies previews by what they actually are:
 * - interactive: a DevDocX recreation that runs in the page.
 * - external: the demo lives with the author; DevDocX links it and copies nothing.
 * - authorized: an official capture used within its terms.
 * - audiovisual: a recording or video preview.
 */
import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.BASE_URL ?? process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
const OUT = process.env.OUT ?? "docs/PREVIEW-INVENTORY.md";

const MEANING = {
  interactive: "Recriação DevDocX que corre na página / DevDocX recreation that runs in the page",
  external: "Demonstração no site do autor; o DevDocX não copia / Demo on the author's site; nothing is copied",
  authorized: "Captura oficial usada dentro dos termos / Official capture used within its terms",
  audiovisual: "Gravação ou vídeo / Recording or video",
};

const response = await fetch(`${BASE_URL}/api/preview-inventory`);
if (!response.ok) {
  console.error(`Preview inventory failed: HTTP ${response.status} from ${BASE_URL}/api/preview-inventory`);
  process.exit(1);
}
const data = await response.json();

const rows = Object.entries(data.byKindPreview ?? {})
  .flatMap(([kind, buckets]) => Object.entries(buckets).map(([preview, count]) => ({ kind, preview, count })))
  .sort((a, b) => a.kind.localeCompare(b.kind) || b.count - a.count);

const lines = [
  "# Preview inventory",
  "",
  `Generated: ${data.generatedAt}`,
  `Source: \`${BASE_URL}/api/preview-inventory\``,
  `Items: ${data.total}`,
  "",
  "Every preview is one of four modes, and website references may additionally",
  "have an authentic capture. The report exists so the difference is tracked over",
  "time and an illustration is never presented as a real capture.",
  "",
  "| Preview | Meaning | Count |",
  "| --- | --- | --- |",
  ...Object.entries(data.byPreview ?? {}).map(([preview, count]) => `| ${preview} | ${MEANING[preview] ?? "—"} | ${count} |`),
  "",
  "## Authentic captures",
  "",
  "| Measurement | Count |",
  "| --- | --- |",
  `| Website references | ${data.captures?.references ?? 0} |`,
  `| With an authentic capture | ${data.captures?.referencesWithCapture ?? 0} |`,
  `| Pending capture | ${data.captures?.referencesPending ?? 0} |`,
  `| Desktop images | ${data.captures?.captured ?? 0} |`,
  `| Mobile images | ${data.captures?.mobile ?? 0} |`,
  `| Blocked or failed pages | ${(data.captures?.blocked ?? 0) + (data.captures?.failed ?? 0)} |`,
  "",
  "## By kind and preview",
  "",
  "| Kind | Preview | Count |",
  "| --- | --- | --- |",
  ...rows.map((row) => `| ${row.kind} | ${row.preview} | ${row.count} |`),
  "",
  "## By area",
  "",
  "| Area | Items |",
  "| --- | --- |",
  ...Object.entries(data.byArea ?? {}).sort((a, b) => b[1] - a[1]).map(([area, count]) => `| ${area} | ${count} |`),
  "",
  "## Largest sources",
  "",
  "| Source | Items |",
  "| --- | --- |",
  ...(data.topSources ?? []).map((source) => `| ${source.name} | ${source.count} |`),
  "",
  "## Method and limits",
  "",
  "- Counts are produced by the application from `LIBRARY_ITEMS`, not by a regex over source files.",
  "- Captures come from `scripts/capture-previews.mjs`: public pages only, no authentication attempted, no challenge bypassed.",
  "- A reference without a capture keeps its official link and is reported as pending; no drawing is counted as a capture.",
  "- `external` means the live demo is on the author's site. DevDocX links it; it does not embed or copy it.",
  "- `interactive` means DevDocX has its own implementation; quality is checked separately by the effect and accessibility audits.",
  "- This report does not verify that an external demo still loads. Link verification is a separate gate (`catalog:verify:library`).",
  "",
];

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, lines.join("\n"));
console.log(`Wrote ${OUT} — ${data.total} items, ${data.byPreview?.interactive ?? 0} interactive, ${data.byPreview?.external ?? 0} external.`);
