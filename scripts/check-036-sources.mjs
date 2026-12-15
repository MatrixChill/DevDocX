/**
 * Read-only source check for the 0.36 datasets.
 *
 * It asks official registries for the current version and downloads a small
 * snapshot of approved feeds. Nothing here writes app data; the output is used
 * to author the datasets with real values and dates.
 */
import { writeFile, mkdir } from "node:fs/promises";

const headers = { "user-agent": "DevDocX-0.36-source-check" };
const timeout = (ms) => AbortSignal.timeout(ms);

async function json(url, init = {}) {
  const response = await fetch(url, { ...init, headers: { ...headers, ...(init.headers ?? {}) }, signal: timeout(12000) });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

const packages = [
  ["npm", "react", () => json("https://registry.npmjs.org/react/latest")],
  ["npm", "zod", () => json("https://registry.npmjs.org/zod/latest")],
  ["npm", "three", () => json("https://registry.npmjs.org/three/latest")],
  ["pypi", "fastapi", () => json("https://pypi.org/pypi/fastapi/json").then((d) => ({ version: d.info.version, license: d.info.license }))],
  ["pypi", "requests", () => json("https://pypi.org/pypi/requests/json").then((d) => ({ version: d.info.version, license: d.info.license }))],
  ["nuget", "newtonsoft-json", () => json("https://api.nuget.org/v3-flatcontainer/newtonsoft.json/index.json").then((d) => ({ version: d.versions.at(-1) }))],
  ["crates", "serde", () => json("https://crates.io/api/v1/crates/serde").then((d) => ({ version: d.crate.max_stable_version, license: d.versions[0]?.license }))],
  ["maven", "guava", () => json("https://search.maven.org/solrsearch/select?q=g:com.google.guava+AND+a:guava&rows=1&wt=json").then((d) => ({ version: d.response.docs[0]?.latestVersion }))],
  ["packagist", "monolog", () => json("https://repo.packagist.org/p2/monolog/monolog.json").then((d) => ({ version: d.packages["monolog/monolog"][0]?.version, license: d.packages["monolog/monolog"][0]?.license }))],
  ["go", "gin", () => fetch("https://proxy.golang.org/github.com/gin-gonic/gin/@latest", { headers }).then((r) => r.json()).then((d) => ({ version: d.Version }))],
  ["rubygems", "rails", () => json("https://rubygems.org/api/v1/gems/rails.json").then((d) => ({ version: d.version, license: d.licenses?.join(", ") }))],
  ["pub", "http", () => json("https://pub.dev/api/packages/http").then((d) => ({ version: d.latest.version }))],
  ["swift", "vapor", () => json("https://api.github.com/repos/vapor/vapor/releases/latest").then((d) => ({ version: d.tag_name }))],
];

const feeds = [
  ["github-blog", "https://github.blog/feed/"],
  ["webdev", "https://web.dev/feed.xml"],
  ["nextjs", "https://nextjs.org/feed.xml"],
  ["react", "https://react.dev/rss.xml"],
  ["rust", "https://blog.rust-lang.org/feed.xml"],
  ["go", "https://go.dev/blog/feed.atom"],
  ["node", "https://nodejs.org/en/feed/blog.xml"],
  ["deno", "https://deno.com/feed"],
  ["mdn", "https://developer.mozilla.org/en-US/blog/rss.xml"],
  ["cloudflare", "https://blog.cloudflare.com/rss/"],
  ["godot", "https://godotengine.org/rss.xml"],
  ["three", "https://github.com/mrdoob/three.js/releases.atom"],
];

function text(raw) {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function block(xml, tag) {
  const matches = [...xml.matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "gi"))];
  return matches.map((match) => match[1]);
}

function field(xml, tag) {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? text(match[1]) : "";
}

const packageRows = [];
for (const [ecosystem, id, read] of packages) {
  try {
    packageRows.push({ ecosystem, id, ...(await read()) });
  } catch (error) {
    packageRows.push({ ecosystem, id, error: String(error) });
  }
}

const feedRows = [];
for (const [id, url] of feeds) {
  try {
    const response = await fetch(url, { headers, signal: timeout(12000) });
    if (!response.ok) throw new Error(String(response.status));
    const xml = await response.text();
    const entries = (block(xml, "item").length ? block(xml, "item") : block(xml, "entry")).slice(0, 3).map((entry) => ({
      title: field(entry, "title"),
      link: field(entry, "link") || entry.match(/<link[^>]*href="([^"]+)"/i)?.[1] || "",
      published: field(entry, "pubDate") || field(entry, "published") || field(entry, "updated"),
      summary: (field(entry, "description") || field(entry, "summary") || field(entry, "content")).slice(0, 260),
    }));
    feedRows.push({ id, url, bytes: xml.length, entries });
  } catch (error) {
    feedRows.push({ id, url, error: String(error) });
  }
}

await mkdir("artifacts/036", { recursive: true });
await writeFile("artifacts/036/sources.json", JSON.stringify({ checkedAt: new Date().toISOString(), packages: packageRows, feeds: feedRows }, null, 2));
console.log(JSON.stringify({ packages: packageRows, feeds: feedRows }, null, 2));
