#!/usr/bin/env node
/**
 * Catalogue statistics, derived from the datasets and the generated verification file.
 * Usage: node scripts/catalog-stats.mjs [--json]
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const DATA = path.join(ROOT, "lib", "data");

const files = (await readdir(DATA)).filter((f) => f.endsWith(".ts")).sort();
const perFile = {};
let rows = 0;

for (const file of files) {
  const source = await readFile(path.join(DATA, file), "utf8");
  // Rows are tuple literals indented inside the dataset arrays.
  const count = (source.match(/^\s{2}\[/gm) ?? []).length;
  perFile[file] = count;
  rows += count;
}

const verification = JSON.parse(await readFile(path.join(DATA, "verification.json"), "utf8"));
const entries = Object.entries(verification).filter(([key]) => !key.startsWith("_"));
const statuses = {};
for (const [, value] of entries) statuses[value.status] = (statuses[value.status] ?? 0) + 1;

const flagged = files.reduce(async (acc, file) => {
  const source = await readFile(path.join(DATA, file), "utf8");
  return (await acc) + (source.match(/needsReview:\s*true/g) ?? []).length;
}, Promise.resolve(0));

const report = {
  datasets: perFile,
  rows,
  verificationEntries: entries.length,
  statuses,
  needsReviewFlags: await flagged,
  reachable: (statuses.ok ?? 0) + (statuses.redirect ?? 0),
};

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Datasets: ${files.length}`);
  for (const [file, count] of Object.entries(perFile)) console.log(`  ${file.padEnd(20)} ${count}`);
  console.log(`Rows: ${rows}`);
  console.log(`Verification entries: ${report.verificationEntries}`);
  for (const [status, count] of Object.entries(statuses)) console.log(`  ${status}: ${count}`);
  console.log(`Reachable: ${report.reachable}`);
  console.log(`Entries flagged needsReview: ${report.needsReviewFlags}`);
}
