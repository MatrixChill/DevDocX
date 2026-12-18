/**
 * Release 049 link audit against the local production server.
 *
 * Checks:
 *  - every URL listed in /sitemap.xml returns a successful response;
 *  - every internal link on the release surfaces (home, design, all 20 platform
 *    galleries and their dossiers, reference, assistant, favorites, mixer,
 *    workspace, security/ai) returns a successful response;
 *  - every one of the 168 gallery item deep links returns 200;
 *  - the 20 official platform source links (external) are classified honestly.
 *
 * Run: BASE_URL=http://127.0.0.1:3115 npx tsx scripts/audit-links-049.ts
 * Writes docs/visual-audit/links-049.json.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { PLATFORM_GALLERIES, GALLERY_ITEM_BY_ID } from "../lib/platform-galleries";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3115";
const CONCURRENCY = 10;
const TIMEOUT_MS = 25_000;
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

type Check = { url: string; status: number | string; source?: string };

async function pool<T, R>(items: T[], worker: (item: T) => Promise<R>, limit = CONCURRENCY): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next++;
      results[index] = await worker(items[index]!);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run()));
  return results;
}

async function fetchStatus(url: string): Promise<number | string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "manual",
      signal: controller.signal,
      headers: { "user-agent": UA },
    });
    await response.body?.cancel().catch(() => {});
    return response.status;
  } catch (error) {
    return error instanceof Error ? error.name : String(error);
  } finally {
    clearTimeout(timer);
  }
}

function ok(status: number | string): boolean {
  return typeof status === "number" && status >= 200 && status < 400;
}

function internalLinks(html: string, pageUrl: string): string[] {
  const out = new Set<string>();
  for (const match of html.matchAll(/href\s*=\s*"([^"#]+)"/g)) {
    const href = match[1]!.replaceAll("&amp;", "&");
    if (!href || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) continue;
    let url: URL;
    try {
      url = new URL(href, pageUrl);
    } catch {
      continue;
    }
    if (url.origin !== new URL(BASE).origin) continue;
    if (url.pathname.startsWith("/_next/") || url.pathname.startsWith("/api/")) continue;
    if (/\.(png|jpe?g|svg|webp|ico|css|js|json|xml|txt|woff2?)$/i.test(url.pathname)) continue;
    out.add(`${url.pathname}${url.search}`);
  }
  return [...out];
}

const report: {
  generatedAt: string;
  base: string;
  sitemap: { total: number; failures: Check[] };
  internal: { pagesCrawled: number; total: number; failures: Check[] };
  galleryDeepLinks: { total: number; failures: Check[] };
  externalSources: { total: number; counts: Record<string, number>; rows: Check[] };
} = {
  generatedAt: new Date().toISOString(),
  base: BASE,
  sitemap: { total: 0, failures: [] },
  internal: { pagesCrawled: 0, total: 0, failures: [] },
  galleryDeepLinks: { total: 0, failures: [] },
  externalSources: { total: 0, counts: {}, rows: [] },
};

async function main() {
// 1. Sitemap URLs.
const sitemapResponse = await fetch(`${BASE}/sitemap.xml`);
const sitemapXml = await sitemapResponse.text();
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]!.trim());
report.sitemap.total = sitemapUrls.length;
const sitemapChecks = await pool(sitemapUrls, async (url): Promise<Check | null> => {
  const local = url.replace(/^https?:\/\/[^/]+/, BASE);
  const status = await fetchStatus(local);
  return ok(status) ? null : { url, status };
});
report.sitemap.failures = sitemapChecks.filter((entry): entry is Check => entry !== null);
console.log(`sitemap: ${report.sitemap.total} checked, ${report.sitemap.failures.length} failed`);

// 2. Crawl the release surfaces and every internal link found there.
const seedRoutes = [
  "/",
  "/design",
  "/design/platforms",
  "/design/reference",
  "/favorites",
  "/mixer",
  "/workspace",
  "/assistant",
  "/security/ai",
  ...PLATFORM_GALLERIES.map((gallery) => `/design/platforms/${gallery.slug}`),
  ...PLATFORM_GALLERIES.map((gallery) => `/resources/${gallery.slug}`),
];
const discovered = new Map<string, string>();
for (const route of seedRoutes) discovered.set(route, route);
const pageChecks = await pool(seedRoutes, async (route): Promise<{ route: string; html: string; status: number | string }> => {
  const local = `${BASE}${route}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(local, { signal: controller.signal, headers: { "user-agent": UA } });
    const html = await response.text();
    return { route, html, status: response.status };
  } catch (error) {
    return { route, html: "", status: error instanceof Error ? error.name : String(error) };
  } finally {
    clearTimeout(timer);
  }
});
report.internal.pagesCrawled = seedRoutes.length;
for (const entry of pageChecks) {
  if (!ok(entry.status)) {
    report.internal.failures.push({ url: entry.route, status: entry.status, source: "seed" });
    continue;
  }
  for (const link of internalLinks(entry.html, `${BASE}${entry.route}`)) {
    if (!discovered.has(link)) discovered.set(link, entry.route);
  }
}
const linkUrls = [...discovered.keys()];
report.internal.total = linkUrls.length;
const linkChecks = await pool(linkUrls, async (path): Promise<Check | null> => {
  const status = await fetchStatus(`${BASE}${path}`);
  return ok(status) ? null : { url: path, status, source: discovered.get(path) };
});
report.internal.failures.push(...linkChecks.filter((entry): entry is Check => entry !== null));
console.log(`internal links: ${report.internal.total} checked across ${report.internal.pagesCrawled} pages, ${report.internal.failures.length} failed`);

// 3. Every gallery item deep link.
const deepLinks = [...GALLERY_ITEM_BY_ID.values()].map(
  (hit) => `/design/platforms/${hit.gallery.slug}?item=${encodeURIComponent(hit.item.id)}`,
);
report.galleryDeepLinks.total = deepLinks.length;
const deepChecks = await pool(deepLinks, async (path): Promise<Check | null> => {
  const status = await fetchStatus(`${BASE}${path}`);
  return ok(status) ? null : { url: path, status };
});
report.galleryDeepLinks.failures = deepChecks.filter((entry): entry is Check => entry !== null);
console.log(`gallery deep links: ${report.galleryDeepLinks.total} checked, ${report.galleryDeepLinks.failures.length} failed`);

// 4. Official platform source links (external, read-only status check).
const sources = [...new Map(PLATFORM_GALLERIES.map((gallery) => [gallery.sourceUrl, gallery.slug])).entries()];
report.externalSources.total = sources.length;
const externalChecks = await pool(
  sources,
  async ([url, slug]): Promise<Check> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);
    try {
      let response = await fetch(url, { method: "HEAD", redirect: "follow", signal: controller.signal, headers: { "user-agent": UA } });
      if (response.status === 403 || response.status === 405 || response.status === 429) {
        response = await fetch(url, { method: "GET", redirect: "follow", signal: controller.signal, headers: { "user-agent": UA } });
        await response.body?.cancel().catch(() => {});
      }
      return { url, status: response.status, source: slug };
    } catch (error) {
      return { url, status: error instanceof Error ? error.name : String(error), source: slug };
    } finally {
      clearTimeout(timer);
    }
  },
  4,
);
for (const row of externalChecks) {
  const key =
    typeof row.status === "number"
      ? row.status >= 200 && row.status < 400
        ? "ok"
        : row.status === 401 || row.status === 403 || row.status === 405 || row.status === 429
          ? "restricted"
          : row.status === 404 || row.status === 410
            ? "missing"
            : "http-error"
      : "network-error";
  report.externalSources.counts[key] = (report.externalSources.counts[key] ?? 0) + 1;
  if (key !== "ok") report.externalSources.rows.push({ ...row, status: `${row.status} (${key})` });
}
console.log(`external platform sources: ${report.externalSources.total} checked, counts=${JSON.stringify(report.externalSources.counts)}`);

await mkdir("docs/visual-audit", { recursive: true });
await writeFile("docs/visual-audit/links-049.json", JSON.stringify(report, null, 2));
const failures = report.sitemap.failures.length + report.internal.failures.length + report.galleryDeepLinks.failures.length;
process.exitCode = failures > 0 ? 1 : 0;
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
