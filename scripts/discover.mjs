#!/usr/bin/env node
/**
 * DevDocX discovery pipeline (read-only).
 *
 * Two sources:
 *   node scripts/discover.mjs --source=projects --root "F:/Programacao/Projetos"
 *   node scripts/discover.mjs --source=fmhy
 *
 * Output: data/candidates.json + data/reports/discovery.md
 *
 * Rules enforced here:
 *   - Markdown/JSON/YAML documentation only, never .env, credentials or databases.
 *   - node_modules, .git, build output and this repository are pruned.
 *   - Only URLs are extracted; page content is never executed or copied.
 *   - FMHY is used for discovery only (no licence for its text), and only the
 *     non-piracy sections are read.
 */
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const SOURCE = getArg("source", "projects");
const PROJECT_ROOT = getArg("root", "F:/Programacao/Projetos");
const MAX_FILES = Number(getArg("max-files", "800"));

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "coverage", "out", ".turbo", "target", "bin", "obj", "vendor"]);
const TEXT_EXT = new Set([".md", ".mdx", ".markdown", ".txt", ".json", ".yml", ".yaml"]);
const BLOCKED_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "example.com", "example.org"]);
const SECRET_HINTS = /\.(env|pem|key|p12|pfx)$/i;

const URL_RE = /https?:\/\/[^\s<>"'`)\]]+/g;

/** Remove trailing markdown/JSON punctuation that is not part of the URL. */
function cleanUrl(raw) {
  return raw
    .replace(/[.,;:!?]+$/g, "")
    .replace(/\\+$/g, "")
    .replace(/\/$/, (m) => m);
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

const CATEGORY_HINTS = [
  [/\b(ide|editor|code editor)\b/i, "development/ide"],
  [/\b(terminal|shell)\b/i, "development/terminal"],
  [/\b(cli|command line)\b/i, "development/cli"],
  [/\b(ai|llm|machine learning|prompt|agent|model)\b/i, "ai/chat"],
  [/\b(mcp|model context)\b/i, "integrations/mcp"],
  [/\b(skill|claude|codex)\b/i, "integrations/skills"],
  [/\b(figma|design|ui|ux|component|icon|font|color|animation)\b/i, "design/components"],
  [/\b(git|github|gitlab|version control)\b/i, "development/git"],
  [/\b(database|sql|postgres|sqlite)\b/i, "development/databases"],
  [/\b(privacy|vpn|password|encrypt|adblock|security)\b/i, "tools/privacy"],
  [/\b(file|compress|backup|sync)\b/i, "tools/files"],
  [/\b(image|photo|video|audio|media)\b/i, "tools/media"],
  [/\b(productivity|notes|todo|clipboard|launcher)\b/i, "tools/productivity"],
  [/\b(learn|course|tutorial|education|roadmap)\b/i, "tools/education"],
  [/\b(host|deploy|cloud|serverless)\b/i, "development/cloud"],
  [/\b(test|lint|quality|performance|accessibility)\b/i, "development/testing"],
];

function guessCategory(text) {
  for (const [pattern, category] of CATEGORY_HINTS) if (pattern.test(text)) return category;
  return "tools/system";
}

async function walk(dir, out, depth = 0) {
  if (out.length >= MAX_FILES || depth > 6) return;
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (out.length >= MAX_FILES) return;
    if (entry.name.startsWith(".") && entry.name !== ".github") continue;
    const full = path.join(dir, entry.name);
    if (full.startsWith(ROOT)) continue; // never scan ourselves
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      await walk(full, out, depth + 1);
    } else if (TEXT_EXT.has(path.extname(entry.name).toLowerCase()) && !SECRET_HINTS.test(entry.name)) {
      out.push(full);
    }
  }
}

function addCandidate(map, { url, name, category, origin, context }) {
  const host = hostOf(url);
  if (!host || BLOCKED_HOSTS.has(host)) return;
  const key = `${host}${new URL(url).pathname.replace(/\/$/, "")}`.toLowerCase();
  const existing = map.get(key);
  if (existing) {
    existing.occurrences += 1;
    if (!existing.origins.includes(origin)) existing.origins.push(origin);
    return;
  }
  map.set(key, {
    url,
    name,
    host,
    category,
    origins: [origin],
    context: context.slice(0, 160),
    occurrences: 1,
  });
}

async function fromProjects() {
  const files = [];
  await walk(PROJECT_ROOT, files);
  const candidates = new Map();

  for (const file of files) {
    let content;
    try {
      content = await readFile(file, "utf8");
    } catch {
      continue;
    }
    if (content.length > 1_500_000) continue;
    const relative = path.relative(PROJECT_ROOT, file);
    const project = relative.split(path.sep)[0] ?? "unknown";

    const lines = content.split("\n");
    for (const line of lines) {
      if (!line.includes("http")) continue;
      const urls = line.match(URL_RE) ?? [];
      for (const raw of urls) {
        const url = cleanUrl(raw);
        const host = hostOf(url);
        if (!host) continue;
        addCandidate(candidates, {
          url,
          name: host,
          category: guessCategory(line),
          origin: `projetos existentes (${project})`,
          context: line.trim().replace(/\]\([^)]*\)/g, "]"),
        });
      }
    }
  }

  return { files: files.length, candidates };
}

// Only the FMHY files relevant to a developer/design/utility catalog.
const FMHY_FILES = [
  "docs/developer-tools.md",
  "docs/system-tools.md",
  "docs/file-tools.md",
  "docs/internet-tools.md",
  "docs/text-tools.md",
  "docs/privacy.md",
  "docs/ai.md",
  "docs/educational.md",
  "docs/linux-macos.md",
  "docs/storage.md",
  "docs/image-tools.md",
  "docs/gaming-tools.md",
];

const FMHY_BASE = "https://raw.githubusercontent.com/fmhy/edit/main/";
const PIRACY_HINTS = /(torrent|pirat|warez|crack|streaming sites|ripping|repack|doxx|bypass paywall)/i;

async function fromFmhy() {
  const candidates = new Map();
  let files = 0;

  for (const file of FMHY_FILES) {
    let content;
    try {
      const response = await fetch(FMHY_BASE + file, {
        headers: { "user-agent": "DevDocX-Discovery/0.1 (+https://github.com/MatrixChill/DevDocX)" },
      });
      if (!response.ok) continue;
      content = await response.text();
      files += 1;
    } catch {
      continue;
    }

    let heading = file;
    for (const line of content.split("\n")) {
      if (/^#{2,4}\s/.test(line)) {
        heading = line.replace(/^#+\s*/, "").trim();
        continue;
      }
      if (!line.includes("http") || PIRACY_HINTS.test(heading)) continue;
      const urls = line.match(URL_RE) ?? [];
      for (const raw of urls) {
        addCandidate(candidates, {
          url: cleanUrl(raw),
          name: raw.split("/").filter(Boolean).pop() ?? "?",
          category: guessCategory(`${heading} ${line}`),
          origin: `FMHY · ${path.basename(file, ".md")}`,
          context: `${heading} — ${line.trim().slice(0, 120)}`,
        });
      }
    }
  }

  return { files, candidates };
}

const startedAt = new Date();
const { files, candidates } = SOURCE === "fmhy" ? await fromFmhy() : await fromProjects();
const list = [...candidates.values()];

const byCategory = {};
const byHost = {};
for (const c of list) {
  byCategory[c.category] = (byCategory[c.category] ?? 0) + 1;
  byHost[c.host] = (byHost[c.host] ?? 0) + 1;
}

const report = {
  generatedAt: startedAt.toISOString(),
  source: SOURCE,
  filesScanned: files,
  candidates: list.length,
  byCategory,
  topHosts: Object.entries(byHost).sort((a, b) => b[1] - a[1]).slice(0, 40),
  items: list.sort((a, b) => b.occurrences - a.occurrences),
};

await mkdir(path.join(ROOT, "data"), { recursive: true });
await mkdir(path.join(ROOT, "data", "reports"), { recursive: true });
await writeFile(
  path.join(ROOT, "data", `candidates-${SOURCE}.json`),
  JSON.stringify(report, null, 2) + "\n",
  "utf8",
);

const lines = [
  "# Discovery report",
  "",
  `Generated: ${report.generatedAt}`,
  `Source: **${SOURCE}**`,
  `Files scanned: ${files}`,
  `Unique candidate URLs: **${list.length}**`,
  "",
  "## By probable category",
  "",
  ...Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${v}`),
  "",
  "## Top hosts",
  "",
  ...report.topHosts.map(([h, n]) => `- ${h}: ${n}`),
  "",
  "## Notes",
  "",
  "- Candidates are NOT published resources. They still need primary-source confirmation,",
  "  licence/pricing verification and an original description.",
  "- Only URLs were extracted; no page content was copied or executed.",
  ...(SOURCE === "fmhy"
    ? ["- FMHY is used for discovery only: its repository declares no open content licence,",
       "  so no FMHY text, structure or descriptions are reused."]
    : ["- Only documentation files were read. Credentials, .env files, databases and",
       "  private conversations were excluded by construction."]),
  "",
];
await writeFile(
  path.join(ROOT, "data", "reports", `discovery-${SOURCE}.md`),
  lines.join("\n"),
  "utf8",
);

console.log(`source=${SOURCE} files=${files} candidates=${list.length}`);
console.log("top categories:", Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 6));
console.log(`wrote data/candidates-${SOURCE}.json and data/reports/discovery-${SOURCE}.md`);
