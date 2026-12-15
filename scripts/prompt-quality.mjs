#!/usr/bin/env node
/**
 * Score every prompt template with the same rubric used by the model sample.
 *
 * This is a structural audit, not a claim that a generated implementation
 * works. It finds templates that never state acceptance conditions, tests or
 * safety rules, so the editorial gap is visible instead of hidden behind the
 * six-prompt model run.
 *
 * Usage:
 *   node --experimental-strip-types scripts/prompt-quality.mjs [--strict]
 */

import fs from "node:fs";
import { PROMPTS, withPromptContract } from "../lib/prompts.ts";
import { evaluatePromptText } from "../lib/prompt-rubric.ts";

const strict = process.argv.includes("--strict");
const rows = PROMPTS.map((prompt) => {
  // Score the text the visitor actually receives: the template plus the shared
  // minimum contract appended by `promptFor`. The raw score is kept to show how
  // much of the baseline comes from the contract itself.
  const raw = evaluatePromptText(prompt.template);
  const result = evaluatePromptText(withPromptContract(prompt.template, "pt"));
  const gaps = result.criteria.filter((criterion) => criterion.applicable && criterion.score === 0).map((criterion) => criterion.id);
  return {
    slug: prompt.slug,
    category: prompt.category,
    level: prompt.level,
    score: result.score,
    rawScore: raw.score,
    passed: result.passed,
    gaps,
    criteria: Object.fromEntries(result.criteria.map((criterion) => [criterion.id, criterion.score])),
    formatting: result.formatting,
  };
});

const byCategory = new Map();
for (const row of rows) {
  const list = byCategory.get(row.category) ?? [];
  list.push(row.score);
  byCategory.set(row.category, list);
}
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? Math.round((sorted[middle - 1] + sorted[middle]) / 2) : sorted[middle];
};

const summary = {
  auditedAt: new Date().toISOString(),
  prompts: rows.length,
  average: Math.round(rows.reduce((sum, row) => sum + row.score, 0) / rows.length),
  median: median(rows.map((row) => row.score)),
  rawAverage: Math.round(rows.reduce((sum, row) => sum + row.rawScore, 0) / rows.length),
  rawPassing: rows.filter((row) => row.rawScore >= 70).length,
  passing: rows.filter((row) => row.passed).length,
  withGaps: rows.filter((row) => row.gaps.length > 0).length,
  gapCounts: rows
    .flatMap((row) => row.gaps)
    .reduce((counts, gap) => ({ ...counts, [gap]: (counts[gap] ?? 0) + 1 }), {}),
  categories: [...byCategory.entries()]
    .map(([category, scores]) => ({
      category,
      prompts: scores.length,
      median: median(scores),
      minimum: Math.min(...scores),
    }))
    .sort((a, b) => a.median - b.median),
  worst: [...rows].sort((a, b) => a.score - b.score).slice(0, 10),
  rows,
};

fs.mkdirSync("docs", { recursive: true });
fs.writeFileSync("docs/prompt-quality.json", `${JSON.stringify(summary, null, 2)}\n`);

console.log(`prompts: ${summary.prompts}`);
console.log(
  `effective: average ${summary.average} · median ${summary.median} · passing ${summary.passing}/${summary.prompts}`,
);
console.log(`raw templates: average ${summary.rawAverage} · passing ${summary.rawPassing}/${summary.prompts}`);
console.log(`gaps: ${JSON.stringify(summary.gapCounts)}`);
console.log("weakest categories:");
for (const category of summary.categories.slice(0, 6)) {
  console.log(`  ${category.category}: median ${category.median}, min ${category.minimum} (${category.prompts})`);
}
console.log("lowest scoring templates:");
for (const row of summary.worst.slice(0, 6)) {
  console.log(`  ${row.score} ${row.slug} [${row.gaps.join(", ") || "no zero"}]`);
}

if (strict && summary.passing !== summary.prompts) {
  console.error(`${summary.prompts - summary.passing} prompts do not pass the structural rubric.`);
  process.exit(1);
}
