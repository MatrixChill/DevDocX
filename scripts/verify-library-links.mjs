#!/usr/bin/env node
/**
 * Library link verification.
 *
 * `verify-links.mjs` reads the general catalogue (lib/data/*.ts). The universal
 * library lives in lib/library*.ts and was not part of that pipeline. This
 * script closes the gap without touching the catalogue report:
 *
 *   - collects every https URL from the library and its source profiles;
 *   - deduplicates across files before any request is made;
 *   - reuses results younger than seven days unless LIBRARY_VERIFY_FRESH=1;
 *   - uses bounded concurrency (LIBRARY_VERIFY_CONCURRENCY, default 6) and a
 *     per-request timeout (LIBRARY_VERIFY_TIMEOUT, default 15000);
 *   - never turns a failure into a pass: 404/410 is missing, 401/403/429 is
 *     restricted, a certificate error is tls, a network error is error.
 *
 * Outputs:
 *   data/reports/library-verification.json
 *   data/reports/library-verification.md
 */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const LIB_DIR = path.join(ROOT, "lib");
const REPORT_DIR = path.join(ROOT, "data", "reports");
const CACHE_FILE = path.join(REPORT_DIR, "library-links-cache.json");
const OUT_JSON = path.join(REPORT_DIR, "library-verification.json");
const OUT_MD = path.join(REPORT_DIR, "library-verification.md");
const CONCURRENCY = Number(process.env.LIBRARY_VERIFY_CONCURRENCY ?? 6);
const TIMEOUT_MS = Number(process.env.LIBRARY_VERIFY_TIMEOUT ?? 15000);
const YOUNG_DAYS = Number(process.env.LIBRARY_VERIFY_CACHE_DAYS ?? 7);
const FRESH = process.env.LIBRARY_VERIFY_FRESH === "1";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 DevDocX-LibraryAudit/1.0";

const URL_RE = /https:\/\/[^\s"'`)<>]+/g;

async function collect() {
  const files = (await readdir(LIB_DIR)).filter(
    (file) => /^library.*\.ts$/.test(file) || file === "brand.ts",
  );
  const byUrl = new Map();
  /**
   * A `docsBase` ending in a slash is a prefix: the app appends a row slug.
   * It is not rendered on its own, so a 404 at the prefix does not mean the
   * individual documentation links are broken. `docsIndexOnly` profiles are
   * different: their base is the link the user sees, so they stay checked.
   */
  const prefixBases = new Set();
  for (const file of files) {
    const source = await readFile(path.join(LIB_DIR, file), "utf8");
    for (const match of source.matchAll(/docsBase:\s*"(https:\/\/[^"]+)"([\s\S]*?)\n\s{2}\},/g)) {
      if (!/docsIndexOnly:\s*true/.test(match[2]) && match[1].endsWith("/")) prefixBases.add(match[1]);
    }
  }
  for (const file of files) {
    const source = await readFile(path.join(LIB_DIR, file), "utf8");
    for (const match of source.matchAll(URL_RE)) {
      const url = match[0].replace(/[.,;:]+$/, "");
      if (!url.startsWith("https://")) continue;
      if (prefixBases.has(url)) continue;
      if (!byUrl.has(url)) byUrl.set(url, { url, files: [] });
      const entry = byUrl.get(url);
      if (!entry.files.includes(file)) entry.files.push(file);
    }
  }
  return [...byUrl.values()].sort((a, b) => a.url.localeCompare(b.url));
}

async function loadCache() {
  try {
    const raw = JSON.parse(await readFile(CACHE_FILE, "utf8"));
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
}

function isYoung(entry) {
  if (FRESH || !entry?.checkedAt) return false;
  const age = Date.now() - new Date(entry.checkedAt).getTime();
  return Number.isFinite(age) && age >= 0 && age < YOUNG_DAYS * 86_400_000;
}

async function request(url, method) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method,
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent": UA,
        accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        "accept-language": "pt-PT,pt;q=0.9,en;q=0.8",
      },
    });
    return { status: response.status, finalUrl: response.url || url };
  } finally {
    clearTimeout(timer);
  }
}

function classify(status, finalUrl, original) {
  if (status >= 200 && status < 300) return "ok";
  if (status >= 300 && status < 400) return "redirect";
  if ([401, 403, 405, 429].includes(status)) return "restricted";
  if ([404, 410].includes(status)) return "missing";
  if (status >= 500) return "error";
  return finalUrl !== original ? "redirect" : "error";
}

async function check(url) {
  const checkedAt = new Date().toISOString();
  let head = null;
  try {
    head = await request(url, "HEAD");
  } catch {
    head = null;
  }
  // Some servers answer HEAD with 404 while GET serves the page. Retry those
  // before calling a URL missing; a real 404 costs one extra request.
  if (head && ![404, 405, 410, 429, 501].includes(head.status)) {
    return { status: classify(head.status, head.finalUrl, url), httpStatus: head.status, finalUrl: head.finalUrl, checkedAt };
  }
  try {
    const get = await request(url, "GET");
    return { status: classify(get.status, get.finalUrl, url), httpStatus: get.status, finalUrl: get.finalUrl, checkedAt };
  } catch (error) {
    const message = String(error?.cause?.code ?? error?.code ?? error?.message ?? error);
    const tls = /CERT|TLS|SSL|UNABLE_TO_VERIFY|SELF_SIGNED/i.test(message);
    return { status: tls ? "tls" : "error", errorCode: message.slice(0, 120), checkedAt };
  }
}

async function pool(entries) {
  const queue = [...entries];
  const results = new Map();
  let index = 0;
  async function worker() {
    while (index < queue.length) {
      const current = queue[index];
      index += 1;
      results.set(current.url, await check(current.url));
      if (results.size % 25 === 0) {
        process.stdout.write(`  ${results.size}/${queue.length} checked\n`);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker));
  return results;
}

function summarise(rows) {
  const counts = { ok: 0, redirect: 0, restricted: 0, missing: 0, tls: 0, error: 0 };
  for (const row of rows) counts[row.status] = (counts[row.status] ?? 0) + 1;
  return counts;
}

const entries = await collect();
const cache = await loadCache();
const pending = entries.filter((entry) => !isYoung(cache[entry.url]));
console.log(`Library URLs: ${entries.length}; cached: ${entries.length - pending.length}; to check: ${pending.length}; prefix bases excluded`);

const freshResults = await pool(pending);
const merged = {};
for (const entry of entries) {
  merged[entry.url] = isYoung(cache[entry.url]) ? cache[entry.url] : freshResults.get(entry.url);
}

const rows = entries.map((entry) => ({
  url: entry.url,
  files: entry.files,
  ...merged[entry.url],
}));
const counts = summarise(rows);
const generatedAt = new Date().toISOString();
const report = { generatedAt, concurrency: CONCURRENCY, timeoutMs: TIMEOUT_MS, total: rows.length, counts, rows };

await mkdir(REPORT_DIR, { recursive: true });
await writeFile(CACHE_FILE, JSON.stringify(merged, null, 2));
await writeFile(OUT_JSON, JSON.stringify(report, null, 2));

const byStatus = (status) => rows.filter((row) => row.status === status);
const markdown = `# Library link verification

Generated ${generatedAt} by \`scripts/verify-library-links.mjs\`.

- URLs: **${rows.length}** (deduplicated across lib/library*.ts)
- OK: **${counts.ok}** · redirect: **${counts.redirect}** · restricted: **${counts.restricted}** · missing: **${counts.missing}** · TLS: **${counts.tls}** · network error: **${counts.error}**
- Concurrency ${CONCURRENCY}, timeout ${TIMEOUT_MS} ms, cache ${YOUNG_DAYS} days.

A restricted response is not a dead link; it means automated access is blocked.
A network error is not proof of removal. Only 404/410 is listed as missing.

## Missing (needs a human review)

${byStatus("missing").map((row) => `- ${row.url} (${row.files.join(", ")})`).join("\n") || "None."}

## TLS failures

${byStatus("tls").map((row) => `- ${row.url} — ${row.errorCode ?? ""}`).join("\n") || "None."}
`;
await writeFile(OUT_MD, markdown);

console.log(JSON.stringify({ total: rows.length, counts }, null, 2));
if (counts.missing > 0) process.exitCode = 2;
