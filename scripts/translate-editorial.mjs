/**
 * Generation-only helper. It produces the checked-in English editions of the
 * prompt templates and guided trails. The app never calls a translation
 * service at runtime.
 *
 * Usage: node scripts/translate-editorial.mjs
 *
 * The source modules are plain data (no imports), so they are parsed by a
 * small TS-to-JSON shim instead of adding a build dependency.
 */
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const CACHE_PATH = "F:/tmp/devdocx-translation-cache.json";
const GOOGLE_URL = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=pt&tl=en&dt=t";

const cache = JSON.parse(await readFile(CACHE_PATH, "utf8").catch(() => "{}"));
let cacheWrites = 0;
async function persistCache() {
  cacheWrites += 1;
  if (cacheWrites % 10 !== 0) return;
  await writeFile(CACHE_PATH, JSON.stringify(cache));
}

function protect(text, tokens) {
  let out = text;
  out = out.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    const token = `@@P${tokens.length}@@`;
    tokens.push(`{{${key}}}`);
    return token;
  });
  out = out.replace(/`([^`\n]+)`/g, (_, code) => {
    const token = `@@C${tokens.length}@@`;
    tokens.push("`" + code + "`");
    return token;
  });
  out = out.replace(/https?:\/\/[^\s)]+/g, (url) => {
    const token = `@@U${tokens.length}@@`;
    tokens.push(url);
    return token;
  });
  return out;
}

function restore(text, tokens) {
  let current = text;
  for (let pass = 0; pass < 4; pass += 1) {
    const next = current.replace(/@@([PCU])(\d+)@@/g, (_, _kind, index) => tokens[Number(index)] ?? "");
    if (next === current) break;
    current = next;
  }
  return current;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The translator occasionally joins a heading marker to its text. */
function normalizeTemplate(text) {
  return text
    .replace(/^(#{1,6})(?!#)(\S)/gm, "$1 $2")
    .replace(/\bax\b/g, "axe");
}

async function translateRaw(text) {
  const hash = createHash("sha256").update(text).digest("hex");
  if (cache[hash]) return cache[hash];
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const url = `${GOOGLE_URL}&q=${encodeURIComponent(text)}`;
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const translated = (data?.[0] ?? []).map((part) => part?.[0] ?? "").join("").trim();
      if (!translated) throw new Error("empty translation");
      cache[hash] = translated;
      await persistCache();
      await sleep(120);
      return translated;
    } catch (error) {
      await sleep(800 * (attempt + 1));
      if (attempt === 4) throw error;
    }
  }
  return text;
}

const PHRASE_FIXES = [
  ["Use hedging to find risks, not to hit goals", "Use coverage to find risks, not to hit targets"],
  ["with lock times and points", "with timings and blockers"],
  ["Packaging the team’s knowledge into a skill", "Pack the team’s knowledge into a skill"],
  ["Packaging the team's knowledge into a skill", "Pack the team's knowledge into a skill"],
  ["eternal dependency", "permanent dependency"],
  ["output cost", "exit cost"],
  ["including the one that fails", "including failure cases"],
  ["Separate blocks from suggestions", "Separate blockers from suggestions"],
  ["Forehead with funds", "Test with backgrounds"],
  ["to play.", "to run."],
  ["Average:", "Medium:"],
  ["current text", "body text"],
  ["Closes and reopens the terminal", "Close and reopen the terminal"],
  ["confirms that", "check that"],
  ["No need to repeat per project", "You do not need to repeat it per project"],
  ["running examples", "examples that run"],
  ["reading measurement", "line length"],
  ["without duplicating the truth", "without duplicating the source of truth"],
];

const IMPERATIVE_FIXES = {
  Uses: "Use",
  Keeps: "Keep",
  Preserves: "Preserve",
  Provides: "Provide",
  Defines: "Define",
  Creates: "Create",
  Returns: "Return",
  Adds: "Add",
  Measures: "Measure",
  Validates: "Validate",
  Compares: "Compare",
  Applies: "Apply",
  Confirms: "Confirm",
  Opens: "Open",
  Lists: "List",
  Marks: "Mark",
  Shows: "Show",
  Avoids: "Avoid",
  Starts: "Start",
  Moves: "Move",
  Extracts: "Extract",
  Closes: "Close",
  Separates: "Separate",
  Freezes: "Freeze",
  Projects: "Project",
  Activates: "Activate",
  Records: "Record",
  Calculates: "Calculate",
  Chooses: "Choose",
  Writes: "Write",
  Reads: "Read",
  Checks: "Check",
  Sets: "Set",
  Sends: "Send",
  Stores: "Store",
};

/** Post-translation editorial pass. Structure is untouched. */
function polish(text) {
  let out = text;
  for (const [from, to] of PHRASE_FIXES) out = out.split(from).join(to);
  out = out
    .split("\n")
    .map((line) =>
      line.replace(/^(\s*(?:- |\d+\. ))([A-Z][a-z]+)\b/, (match, prefix, verb) =>
        IMPERATIVE_FIXES[verb] ? `${prefix}${IMPERATIVE_FIXES[verb]}` : match,
      ),
    )
    .join("\n");
  return out;
}

async function translateText(text, tokens) {
  if (!text || !/\p{L}/u.test(text)) return text;
  if (text.length <= 4500) {
    const ownTokens = [];
    const protectedText = protect(text, ownTokens);
    return polish(restore(await translateRaw(protectedText), ownTokens));
  }
  const parts = text.split(/(\n\s*\n)/);
  const output = [];
  for (const part of parts) {
    if (!part.trim() || /^\n\s*\n$/.test(part)) {
      output.push(part);
      continue;
    }
    const ownTokens = [];
    const protectedPart = protect(part, ownTokens);
    output.push(restore(await translateRaw(protectedPart), ownTokens));
  }
  return polish(output.join(""));
}

/**
 * Translate several short fields in one request, using a sentinel that is
 * protected from the translator. Falls back to individual requests if the
 * service changes the sentinel.
 */
async function translateFields(fields) {
  const meaningful = fields.filter((field) => field && /\p{L}/u.test(field));
  if (meaningful.length === 0) return fields.map(() => "");
  if (meaningful.length === 1) return [await translateText(meaningful[0], [])];

  const tokenSets = [];
  const protectedFields = meaningful.map((field) => {
    const tokens = [];
    tokenSets.push(tokens);
    return protect(field, tokens);
  });
  const joined = protectedFields.join("\n@@SPLIT@@\n");
  const translated = await translateRaw(joined);
  const parts = translated.split(/\s*@@SPLIT@@\s*/);
  if (parts.length !== meaningful.length) {
    return Promise.all(meaningful.map((field) => translateText(field, [])));
  }
  return parts.map((part, index) => polish(restore(part, tokenSets[index] ?? [])));
}

function parseDataModule(source, exportName, context = {}) {
  const marker = exportName.startsWith("export ") ? exportName : `export const ${exportName}`;
  const markerIndex = source.indexOf(marker);
  if (markerIndex < 0) throw new Error(`${exportName} not found`);
  const start = source.indexOf("[", markerIndex);
  const end = source.indexOf("\n];", start);
  if (start < 0 || end < 0) throw new Error(`${exportName} array not found`);
  const literal = source.slice(start, end + 2);
  return Function("BASE_VARS", `"use strict"; return (${literal});`)(context.BASE_VARS);
}

function parseObjectModule(source, exportName) {
  const marker = `export const ${exportName}`;
  const markerIndex = source.indexOf(marker);
  if (markerIndex < 0) throw new Error(`${exportName} not found`);
  const start = source.indexOf("{", markerIndex);
  const end = source.indexOf("\n};", start);
  if (start < 0 || end < 0) throw new Error(`${exportName} object not found`);
  return Function("BASE_VARS", `"use strict"; return (${source.slice(start, end + 2)});`)(undefined);
}

function parseBaseVars(source) {
  const markerIndex = source.indexOf("const BASE_VARS");
  const start = source.indexOf("[", markerIndex);
  const end = source.indexOf("\n];", start);
  return Function(`"use strict"; return (${source.slice(start, end + 2)});`)();
}

const promptsSource = await readFile("lib/prompts.ts", "utf8");
const trailsSource = await readFile("lib/trails.ts", "utf8");
const BASE_VARS = parseBaseVars(promptsSource);
const prompts = parseDataModule(promptsSource, "PROMPTS", { BASE_VARS });
const trails = parseDataModule(trailsSource, "TRAILS");

const usedCacheBefore = Object.keys(cache).length;

const promptEn = {};
for (const prompt of prompts) {
  const [title, summary, goal, when, output] = await translateFields([
    prompt.title,
    prompt.summary,
    prompt.goal,
    prompt.when,
    prompt.output,
  ]);
  const variableFields = prompt.variables.flatMap((variable) => [variable.label, variable.placeholder]);
  const variableTranslations = await translateFields(variableFields);
  const variables = {};
  prompt.variables.forEach((variable, index) => {
    variables[variable.key] = {
      label: variableTranslations[index * 2] ?? variable.label,
      placeholder: variableTranslations[index * 2 + 1] ?? variable.placeholder,
    };
  });
  const optionFields = prompt.variables.flatMap((variable) => variable.options ?? []);
  if (optionFields.length > 0) {
    const optionTranslations = await translateFields(optionFields);
    let cursor = 0;
    for (const variable of prompt.variables) {
      if (!variable.options) continue;
      variables[variable.key].options = variable.options.map(() => optionTranslations[cursor++] ?? "");
    }
  }
  const skillNotes = await translateFields(prompt.skills.map((skill) => skill.note));
  const skills = {};
  prompt.skills.forEach((skill, index) => {
    skills[skill.name] = skillNotes[index] ?? skill.note;
  });
  promptEn[prompt.slug] = {
    title,
    summary,
    goal,
    when,
    output,
    variables,
    template: normalizeTemplate(await translateText(prompt.template, [])),
    skills,
  };
  console.log(`prompt ${Object.keys(promptEn).length}/${prompts.length} ${prompt.slug}`);
}

const trailEn = {};
for (const trail of trails) {
  const [title, kicker, summary, audience, outcome] = await translateFields([
    trail.title,
    trail.kicker,
    trail.summary,
    trail.audience,
    trail.outcome,
  ]);
  const stepFields = trail.steps.flatMap((step) => [step.title, step.body]);
  const stepTranslations = await translateFields(stepFields);
  trailEn[trail.slug] = {
    title,
    kicker,
    summary,
    audience,
    outcome,
    steps: trail.steps.map((step, index) => ({
      title: stepTranslations[index * 2] ?? step.title,
      body: stepTranslations[index * 2 + 1] ?? step.body,
    })),
  };
  console.log(`trail ${Object.keys(trailEn).length}/${trails.length} ${trail.slug}`);
}

await writeFile(CACHE_PATH, JSON.stringify(cache));
console.log(`translations: cache ${usedCacheBefore} -> ${Object.keys(cache).length}`);

const header = `/**\n * English edition of the prompt library. Generated from lib/prompts.ts and\n * reviewed before commit. Structure (placeholders, code, commands, headings and\n * checklists) is validated by tests/prompts-en.test.ts. Never edited by hand at\n * runtime and never fetched from a service.\n */\n\nexport type PromptTranslation = {\n  title: string;\n  summary: string;\n  goal: string;\n  when: string;\n  output: string;\n  variables: Record<string, { label: string; placeholder: string; options?: string[] }>;\n  template: string;\n  skills: Record<string, string>;\n};\n\nexport const PROMPT_EN: Record<string, PromptTranslation> = `;

await writeFile("lib/prompts-en.ts", header + JSON.stringify(promptEn, null, 2) + ";\n");

const trailHeader = `/**\n * English edition of the guided trails. Resource slugs and step order are\n * preserved from lib/trails.ts and validated by tests/trails-en.test.ts.\n */\n\nexport type TrailTranslation = {\n  title: string;\n  kicker: string;\n  summary: string;\n  audience: string;\n  outcome: string;\n  steps: { title: string; body: string }[];\n};\n\nexport const TRAIL_EN: Record<string, TrailTranslation> = `;

await writeFile("lib/trails-en.ts", trailHeader + JSON.stringify(trailEn, null, 2) + ";\n");

console.log("wrote lib/prompts-en.ts and lib/trails-en.ts");

// ---------------------------------------------------------------------------
// Supporting editorial: trail notes, examples, exercises, glossary and packs.
// ---------------------------------------------------------------------------

const notesSource = await readFile("lib/trail-notes.ts", "utf8");
const practiceSource = await readFile("lib/trail-practice.ts", "utf8");
const glossarySource = await readFile("lib/glossary.ts", "utf8");
const packsSource = await readFile("lib/packs.ts", "utf8");

const notes = parseObjectModule(notesSource, "TRAIL_NOTES");
const examples = parseObjectModule(practiceSource, "TRAIL_EXAMPLES");
const practice = parseObjectModule(practiceSource, "TRAIL_PRACTICE");
const glossary = parseObjectModule(glossarySource, "GLOSSARY");
const packs = parseDataModule(packsSource, "PACKS");

const notesEn = {};
for (const [slug, note] of Object.entries(notes)) {
  const prerequisites = await translateFields(note.prerequisites ?? []);
  const [exercise] = await translateFields([note.exercise ?? ""]);
  const pitfalls = [];
  for (const pitfall of note.pitfalls ?? []) {
    const [problem, fix] = await translateFields([pitfall.problem, pitfall.fix]);
    pitfalls.push({ problem, fix });
  }
  const completion = note.completion ? await translateFields(note.completion) : undefined;
  notesEn[slug] = { prerequisites, exercise, pitfalls, ...(completion ? { completion } : {}) };
  console.log(`notes ${Object.keys(notesEn).length}/${Object.keys(notes).length} ${slug}`);
}

const examplesEn = {};
for (const [slug, items] of Object.entries(examples)) {
  examplesEn[slug] = await translateFields(items);
  console.log(`examples ${Object.keys(examplesEn).length}/${Object.keys(examples).length} ${slug}`);
}

const practiceEn = {};
for (const [slug, items] of Object.entries(practice)) {
  const fields = items.flatMap((item) => [item.title, item.brief, item.check]);
  const translated = await translateFields(fields);
  practiceEn[slug] = items.map((item, index) => ({
    title: translated[index * 3] ?? item.title,
    brief: translated[index * 3 + 1] ?? item.brief,
    check: translated[index * 3 + 2] ?? item.check,
  }));
  console.log(`practice ${Object.keys(practiceEn).length}/${Object.keys(practice).length} ${slug}`);
}

const glossaryEn = {};
for (const [key, entry] of Object.entries(glossary)) {
  const [short, long] = await translateFields([entry.short, entry.long]);
  glossaryEn[key] = { short, long };
  console.log(`glossary ${Object.keys(glossaryEn).length}/${Object.keys(glossary).length} ${key}`);
}

const packsEn = {};
for (const pack of packs) {
  const [name, summary, audience] = await translateFields([pack.name, pack.summary, pack.audience]);
  const rationale = await translateFields(pack.rationale);
  packsEn[pack.slug] = { name, summary, audience, rationale };
  console.log(`pack ${Object.keys(packsEn).length}/${packs.length} ${pack.slug}`);
}

const supportHeader = `/**\n * English editions of trail notes, examples, exercises, glossary definitions\n * and curated packs. Generated from their Portuguese source modules and\n * validated by tests/editorial-en.test.ts. Checked in; never fetched at runtime.\n */\n\nexport type TrailNotesTranslation = {\n  prerequisites: string[];\n  exercise: string;\n  pitfalls: { problem: string; fix: string }[];\n  completion?: string[];\n};\n\nexport type TrailPracticeTranslation = { title: string; brief: string; check: string };\n\nexport const TRAIL_NOTES_EN: Record<string, TrailNotesTranslation> = `;

await writeFile(
  "lib/support-en.ts",
  supportHeader +
    JSON.stringify(notesEn, null, 2) +
    ";\n\nexport const TRAIL_EXAMPLES_EN: Record<string, string[]> = " +
    JSON.stringify(examplesEn, null, 2) +
    ";\n\nexport const TRAIL_PRACTICE_EN: Record<string, TrailPracticeTranslation[]> = " +
    JSON.stringify(practiceEn, null, 2) +
    ";\n\nexport const GLOSSARY_EN: Record<string, { short: string; long: string }> = " +
    JSON.stringify(glossaryEn, null, 2) +
    ";\n\nexport const PACKS_EN: Record<string, { name: string; summary: string; audience: string; rationale: string[] }> = " +
    JSON.stringify(packsEn, null, 2) +
    ";\n",
);

console.log("wrote lib/support-en.ts");
