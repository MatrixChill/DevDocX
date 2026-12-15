#!/usr/bin/env node
/**
 * DevDocX link verification pipeline.
 *
 * Reads every catalog row from lib/data/*.ts, checks the official URL with a
 * bounded concurrency pool and writes:
 *   - lib/data/verification.json  (consumed by the app)
 *   - data/reports/verification.md (human report)
 *
 * Rules:
 *   - HEAD first, GET fallback for servers that reject HEAD.
 *   - A network failure is NOT proof the resource is dead: status "error".
 *   - 404/410 is reported as missing (needs review), never silently dropped.
 *   - 403/405/429 with both a bot and a browser user agent means automated
 *     access is restricted; that is "restricted", not "dead".
 *   - A certificate the local trust store cannot validate is "tls". TLS
 *     verification is never disabled to make a check pass.
 *   - No page content is trusted or executed; only status codes are read.
 *
 * Environment:
 *   VERIFY_CONCURRENCY  parallel requests (default 6)
 *   VERIFY_TIMEOUT      per-request timeout in ms (default 15000)
 *   VERIFY_ONLY         comma-separated slugs to check (report stays partial)
 */
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "lib", "data");
const OUT_JSON = path.join(DATA_DIR, "verification.json");
const REPORT_DIR = path.join(ROOT, "data", "reports");
const CONCURRENCY = Number(process.env.VERIFY_CONCURRENCY ?? 6);
const TIMEOUT_MS = Number(process.env.VERIFY_TIMEOUT ?? 15000);
const ONLY = (process.env.VERIFY_ONLY ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

function slugify(input) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\+\+/g, "-plus")
    .replace(/#/g, "-sharp")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

/**
 * Catalog files do not share one row shape. AI rows start with `[name, url]`,
 * while API and SDK rows start with `[id, displayName, …, url, …]`. Reading the
 * second quoted string as a URL produced 140 false ERR_INVALID_URL failures in
 * 0.33. Take the first actual http(s) string in the row and use the second
 * quoted value as the display name only when it is not a URL.
 */
function readRow(line) {
  const quoted = [...line.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((match) =>
    JSON.parse(`"${match[1]}"`),
  );
  if (quoted.length < 2) return null;
  const url = quoted.find((value) => /^https?:\/\//i.test(value));
  if (!url) return null;
  const first = quoted[0];
  const second = quoted[1];
  const name = /^https?:\/\//i.test(second) ? first : second || first;
  return { name, url };
}

async function collectRows() {
  const files = (await readdir(DATA_DIR)).filter((f) => f.endsWith(".ts") && f !== "rows.ts");
  const seen = new Set();
  const rows = [];
  for (const file of files) {
    const source = await readFile(path.join(DATA_DIR, file), "utf8");
    for (const line of source.split(/\r?\n/)) {
      if (!line.trimStart().startsWith('["')) continue;
      const row = readRow(line);
      if (!row) {
        console.warn(`No URL in ${file}: ${line.trim().slice(0, 90)}`);
        continue;
      }
      const slug = slugify(row.name);
      if (seen.has(slug)) continue;
      seen.add(slug);
      if (ONLY.length > 0 && !ONLY.includes(slug)) continue;
      rows.push({ ...row, slug, file });
    }
  }
  return rows;
}

const BOT_UA = "DevDocX-LinkCheck/0.1 (+https://github.com/MatrixChill/DevDocX)";
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** TLS errors describe a trust-chain problem, not an unreachable host. */
const TLS_CODES = new Set([
  "UNABLE_TO_GET_ISSUER_CERT_LOCALLY",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  "CERT_HAS_EXPIRED",
  "CERT_NOT_YET_VALID",
  "DEPTH_ZERO_SELF_SIGNED_CERT",
  "SELF_SIGNED_CERT_IN_CHAIN",
  "ERR_TLS_CERT_ALTNAME_INVALID",
  "ERR_TLS_CERT_SIGNATURE_ALGORITHM_UNSUPPORTED",
]);

async function request(url, method, userAgent = BOT_UA) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method,
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent": userAgent,
        accept: "text/html,application/xhtml+xml,*/*;q=0.8",
        "accept-language": "pt-PT,pt;q=0.9,en;q=0.8",
      },
    });
    // We only need the status; do not download whole pages.
    try {
      await response.body?.cancel();
    } catch {}
    return { status: response.status, finalUrl: response.url, method };
  } finally {
    clearTimeout(timer);
  }
}

function errorCode(error) {
  const cause = error?.cause;
  return cause?.code ?? error?.code ?? (error?.name === "AbortError" ? "TIMEOUT" : "UNKNOWN");
}

async function check(url) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      let result = await request(url, "HEAD");
      if ([403, 405, 400, 501].includes(result.status)) {
        result = await request(url, "GET");
      }
      // Some CDNs answer 404 to unknown agents. Retry once as a browser before
      // calling a link missing.
      if ([403, 404, 405, 429].includes(result.status)) {
        const retry = await request(url, "GET", BROWSER_UA);
        if (retry.status >= 200 && retry.status < 400) {
          return { ok: true, browserAgent: true, botStatus: result.status, ...retry };
        }
        if ([403, 405, 429].includes(retry.status)) {
          return {
            ok: true,
            restricted: true,
            botStatus: result.status,
            browserStatus: retry.status,
            ...retry,
          };
        }
        if (retry.status === 404) result = retry;
      }
      return { ok: true, ...result };
    } catch (error) {
      lastError = error;
      const code = errorCode(error);
      // A certificate problem will not improve on a retry.
      if (TLS_CODES.has(code)) return { ok: false, tls: true, code, error: error?.message };
      await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
    }
  }
  return { ok: false, code: errorCode(lastError), error: lastError?.message ?? "unknown" };
}

function classify(result, originalUrl) {
  if (!result.ok) return result.tls ? "tls" : "error";
  if (result.restricted) return "restricted";
  if (result.status >= 200 && result.status < 400) {
    const redirected =
      result.finalUrl && result.finalUrl.replace(/\/$/, "") !== originalUrl.replace(/\/$/, "");
    return redirected ? "redirect" : "ok";
  }
  if (result.status === 404 || result.status === 410) return "missing";
  if ([401, 403, 405, 429].includes(result.status)) return "restricted";
  return "error";
}

async function pool(items, worker, size) {
  const results = new Array(items.length);
  let index = 0;
  const runners = Array.from({ length: Math.min(size, items.length) }, async () => {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(items[current], current);
    }
  });
  await Promise.all(runners);
  return results;
}

const startedAt = new Date();
const rows = await collectRows();
console.log(`Checking ${rows.length} catalog URLs with concurrency ${CONCURRENCY}...`);

let done = 0;
const checked = await pool(
  rows,
  async (row) => {
    const result = await check(row.url);
    const status = classify(result, row.url);
    done++;
    if (done % 25 === 0 || status !== "ok") {
      console.log(
        `[${done}/${rows.length}] ${status.padEnd(10)} ${result.status ?? result.code ?? "---"} ${row.name}`,
      );
    }
    return { ...row, ...result, status, httpStatus: result.ok ? result.status : undefined };
  },
  CONCURRENCY,
);

const report = {};
const buckets = { ok: [], redirect: [], missing: [], restricted: [], tls: [], error: [] };
for (const item of checked) {
  report[item.slug] = {
    status: item.status,
    checkedAt: startedAt.toISOString().slice(0, 10),
    httpStatus: item.status === "error" || item.status === "tls" ? undefined : item.httpStatus,
    ...(item.finalUrl && item.finalUrl !== item.url ? { finalUrl: item.finalUrl } : {}),
    ...(item.botStatus ? { botStatus: item.botStatus } : {}),
    ...(item.browserStatus ? { browserStatus: item.browserStatus } : {}),
    ...(item.errorCode ? { errorCode: item.errorCode } : {}),
    ...(item.code && !item.tls ? { errorCode: item.code } : {}),
    ...(item.tls ? { note: "TLS chain not trusted by the local CA store; not verified by disabling TLS" } : {}),
    ...(item.restricted
      ? { note: "Automated access refused (403/405/429) for bot and browser user agents" }
      : {}),
  };
  buckets[item.status].push(item);
}

const counts = {
  total: checked.length,
  ok: buckets.ok.length,
  redirect: buckets.redirect.length,
  missing: buckets.missing.length,
  restricted: buckets.restricted.length,
  tls: buckets.tls.length,
  error: buckets.error.length,
  elapsedSeconds: Math.round((Date.now() - startedAt.getTime()) / 1000),
};

await writeFile(
  OUT_JSON,
  JSON.stringify({ _comment: "Generated by scripts/verify-links.mjs", _generatedAt: startedAt.toISOString(), ...report }, null, 2) + "\n",
  "utf8",
);

const errorGroups = new Map();
for (const item of buckets.error) {
  const code = item.code ?? "UNKNOWN";
  errorGroups.set(code, [...(errorGroups.get(code) ?? []), item]);
}

await mkdir(REPORT_DIR, { recursive: true });
const lines = [
  "# DevDocX — Verification report",
  "",
  `Generated: ${startedAt.toISOString()}`,
  `Catalog URLs checked: **${counts.total}** in ${counts.elapsedSeconds}s`,
  ONLY.length > 0 ? `\n> Partial run: \`VERIFY_ONLY\` limited this report to ${ONLY.length} slugs.` : "",
  "",
  "| Result | Count | Meaning |",
  "| --- | --- | --- |",
  `| OK (2xx) | ${counts.ok} | URL answers directly |`,
  `| Redirect | ${counts.redirect} | URL answers via redirect; final URL recorded |`,
  `| Missing (404/410) | ${counts.missing} | Must be reviewed before publication |`,
  `| Restricted | ${counts.restricted} | Server refuses automated clients (403/405/429); availability not confirmed |`,
  `| TLS chain | ${counts.tls} | Certificate chain not trusted by the local CA store; TLS validation was not disabled |`,
  `| Unreachable | ${counts.error} | No HTTP answer (timeout/reset/DNS); not proof of death |`,
  "",
  "## Method",
  "",
  "- HEAD with a bot user agent, GET fallback, then a browser user agent before any negative verdict.",
  "- Certificate validation is always on. A `TLS chain` result means this machine's trust store does",
  "  not contain the root; it is not repaired with `NODE_TLS_REJECT_UNAUTHORIZED=0`.",
  "- HTTP 200 proves reachability only: not safety, currency, or that the page is still the official",
  "  source.",
  "",
  "## Needs review (404/410)",
  "",
  ...(buckets.missing.length
    ? buckets.missing.map((m) => `- **${m.name}** — ${m.url}`)
    : ["- None."]),
  "",
  "## Restricted (automated access refused)",
  "",
  ...(buckets.restricted.length
    ? buckets.restricted.map(
        (m) => `- **${m.name}** — ${m.url} (bot ${m.botStatus ?? "?"}, browser ${m.browserStatus ?? "?"})`,
      )
    : ["- None."]),
  "",
  "## TLS chain not trusted locally",
  "",
  ...(buckets.tls.length
    ? buckets.tls.map((m) => `- **${m.name}** — ${m.url} (${m.code})`)
    : ["- None."]),
  "",
  "## Unreachable, grouped by failure",
  "",
  ...(buckets.error.length
    ? [...errorGroups.entries()].flatMap(([code, items]) => [
        `### ${code}`,
        "",
        ...items.map((m) => `- **${m.name}** — ${m.url} (${m.error ?? "no response"})`),
        "",
      ])
    : ["- None."]),
  "",
  "## Redirects",
  "",
  ...(buckets.redirect.length
    ? buckets.redirect.map((m) => `- **${m.name}** — ${m.url} → ${m.finalUrl}`)
    : ["- None."]),
  "",
];
await writeFile(path.join(REPORT_DIR, "verification.md"), lines.filter((line) => line !== undefined).join("\n"), "utf8");

console.log("\nSummary:", counts);
console.log(`Wrote ${path.relative(ROOT, OUT_JSON)} and data/reports/verification.md`);
