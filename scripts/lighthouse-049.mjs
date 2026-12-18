/**
 * Lighthouse mobile and desktop runs for release 049.
 *
 * Uses the repository's configured Chrome path when available and npx lighthouse
 * (not added to package.json). Writes raw JSON reports and a compact summary.
 *
 * Run: BASE_URL=http://127.0.0.1:3115 node scripts/lighthouse-049.mjs
 */
import { spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3115";
const OUT = "docs/visual-audit/lighthouse-049";
const CHROME =
  process.env.CHROME_PATH ??
  (existsSync("C:/Program Files/Google/Chrome/Application/chrome.exe")
    ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
    : undefined);
const NPX_CLI = existsSync("C:/Program Files/nodejs/node_modules/npm/bin/npx-cli.js")
  ? "C:/Program Files/nodejs/node_modules/npm/bin/npx-cli.js"
  : null;

export const TARGETS = [
  { name: "home", path: "/" },
  { name: "platforms", path: "/design/platforms" },
  { name: "gallery-shadcn", path: "/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus" },
  { name: "reference", path: "/design/reference" },
  { name: "dossier-shadcn", path: "/resources/shadcn-ui" },
];

await mkdir(OUT, { recursive: true });

function run(target, mode, origin = BASE) {
  const url = `${origin}${target.path}`;
  const output = `${OUT}/${target.name}-${mode}${origin === BASE ? "" : "-published"}.json`;
  const lighthouseArgs = [
    "--yes",
    "lighthouse",
    url,
    "--output=json",
    `--output-path=${output}`,
    "--only-categories=performance,accessibility,best-practices,seo",
    "--quiet",
    "--chrome-flags=--headless=new --no-sandbox --disable-gpu",
  ];
  if (mode === "desktop") lighthouseArgs.push("--preset=desktop");
  const result = spawnSync(NPX_CLI ? process.execPath : "npx", NPX_CLI ? [NPX_CLI, ...lighthouseArgs] : lighthouseArgs, {
    encoding: "utf8",
    timeout: 150_000,
    env: { ...process.env, ...(CHROME ? { CHROME_PATH: CHROME } : {}) },
  });
  return {
    output,
    status: result.status,
    error:
      result.status === 0
        ? null
        : [result.error?.message, result.stderr, result.stdout].filter(Boolean).join(" | ").slice(-400),
  };
}

const summary = { generatedAt: new Date().toISOString(), base: BASE, runs: [], errors: [] };
for (const target of TARGETS) {
  for (const mode of ["mobile", "desktop"]) {
    const result = run(target, mode);
    if (result.status !== 0) {
      summary.errors.push({ name: target.name, mode, error: result.error });
      console.log(`${target.name} ${mode}: ERROR`);
      continue;
    }
    try {
      const report = JSON.parse(await readFile(result.output, "utf8"));
      const audit = report.audits ?? {};
      const score = (key) => (typeof report.categories?.[key]?.score === "number" ? Math.round(report.categories[key].score * 100) : null);
      const row = {
        name: target.name,
        mode,
        url: report.finalDisplayedUrl ?? `${BASE}${target.path}`,
        performance: score("performance"),
        accessibility: score("accessibility"),
        bestPractices: score("best-practices"),
        seo: score("seo"),
        fcpMs: Math.round(audit["first-contentful-paint"]?.numericValue ?? 0),
        lcpMs: Math.round(audit["largest-contentful-paint"]?.numericValue ?? 0),
        tbtMs: Math.round(audit["total-blocking-time"]?.numericValue ?? 0),
        cls: Number((audit["cumulative-layout-shift"]?.numericValue ?? 0).toFixed(3)),
        speedIndexMs: Math.round(audit["speed-index"]?.numericValue ?? 0),
        transferKb: Math.round((audit["total-byte-weight"]?.numericValue ?? 0) / 1024),
      };
      summary.runs.push(row);
      console.log(JSON.stringify(row));
    } catch (error) {
      summary.errors.push({ name: target.name, mode, error: String(error).slice(0, 300) });
    }
  }
}
await writeFile("docs/visual-audit/lighthouse-049.json", JSON.stringify(summary, null, 2));
console.log(`runs=${summary.runs.length} errors=${summary.errors.length}`);
