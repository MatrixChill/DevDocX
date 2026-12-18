/**
 * Rendered internationalisation audit.
 *
 * The source audit (`scripts/i18n-audit.mjs`) checks dictionaries. This one
 * renders the real pages in English and reports Portuguese left in the visible
 * text. It is a report, not a translator: every hit is printed with a snippet so
 * a person can decide whether it is a proper name, a technical term or a real
 * missing translation.
 *
 * Run: BASE_URL=http://127.0.0.1:3101 node scripts/i18n-render-audit.mjs
 * Writes docs/i18n-render.json. Exits 1 when STRICT_I18N=1 and any page
 * has hits, so it can gate a release.
 */
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";

const PAGES = [
  ["home", "/"],
  ["explore", "/explore"],
  ["library", "/library"],
  ["library-3d", "/library/3d"],
  ["design", "/design"],
  ["design-platforms", "/design/platforms"],
  ["design-platform", "/design/platforms/shadcn-ui"],
  ["design-reference", "/design/reference"],
  ["security-ai", "/security/ai"],
  ["effects", "/effects"],
  ["vision", "/vision"],
  ["build", "/build"],
  ["assistant", "/assistant"],
  ["tutorials", "/tutorials"],
  ["workspace", "/workspace"],
  ["settings", "/settings"],
  ["favorites", "/favorites"],
  ["skills", "/skills"],
  ["glossary", "/glossary"],
  ["item-detail", "/library/item/effect-orbs"],
  ["resource", "/resources/find-skills-vercel"],
];

/**
 * Portuguese words that are not also English words. Proper names, commands and
 * code have no entry here, so they never count as a finding.
 */
const PT_WORDS = [
  "que",
  "para",
  "com",
  "sem",
  "não",
  "página",
  "conteúdo",
  "podes",
  "também",
  "quando",
  "primeiro",
  "melhor",
  "sobre",
  "entre",
  "desde",
  "apenas",
  "cada",
  "mais",
  "como",
  "estás",
  "vais",
  "recebes",
  "obrigatório",
  "gratuito",
  "biblioteca",
  "guardados",
  "definições",
  "preço",
  "licença",
  "recurso",
  "recursos",
  "ferramenta",
  "ferramentas",
  "exemplo",
  "escolhe",
  "abre",
  "fecha",
  "guarda",
  "procura",
  "desempenho",
  "semana",
  "ainda",
  "só",
  "tudo",
  "nada",
  "depois",
  "antes",
  "agora",
  "aqui",
  "nesta",
  "neste",
  "desta",
  "deste",
  "à",
  "às",
];

const MARKER = new RegExp(`(?:^|[^\\p{L}])(?:${PT_WORDS.join("|")})(?=$|[^\\p{L}])`, "giu");

/** Text that is a proper name, a URL, a command or an identifier is not prose. */
const IGNORE = [/^(?:https?:|<|--|\/|\.{1,2}\/)/i, /^[A-Z0-9 ._-]{2,}$/];

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.addCookies([
  { name: "ddx-locale", value: "en", url: BASE },
  { name: "ddx-onboarding-skip", value: "yes", url: BASE },
]);
const page = await context.newPage();
await page.addInitScript(() => {
  try {
    localStorage.setItem("ddx-onboarding-skip", "yes");
    localStorage.setItem("ddx-tour-v1", JSON.stringify({ version: 1, status: "dismissed", step: 0, seen: [] }));
  } catch {
    /* storage may be blocked */
  }
});

const results = [];
for (const [name, path] of PAGES) {
  const response = await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(400);
  const samples = await page.evaluate(() => {
    const nodes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!parent) continue;
      const tag = parent.tagName;
      if (["SCRIPT", "STYLE", "CODE", "PRE", "KBD", "SVG"].includes(tag)) continue;
      const text = (node.textContent ?? "").replace(/\s+/g, " ").trim();
      if (text.length < 3) continue;
      nodes.push(text);
    }
    return nodes;
  });

  const hits = [];
  for (const text of samples) {
    if (IGNORE.some((pattern) => pattern.test(text))) continue;
    const matches = [...text.matchAll(MARKER)];
    if (matches.length === 0) continue;
    hits.push({ text: text.slice(0, 180), words: [...new Set(matches.map((match) => match[0].toLowerCase()))].slice(0, 6) });
  }

  results.push({ page: name, path, status: response?.status() ?? 0, hits: hits.length, samples: hits.slice(0, 12) });
  console.log(`${name}: ${hits.length} hit(s)${hits.length ? ` — e.g. “${hits[0].text}”` : ""}`);
}

await browser.close();
const total = results.reduce((sum, entry) => sum + entry.hits, 0);
const report = {
  generatedAt: new Date().toISOString(),
  base: BASE,
  locale: "en",
  pages: results,
  total,
  note:
    "Hits are candidate Portuguese in English-rendered pages. Proper names and technical terms are filtered, not proven; the samples are the honest list.",
};
writeFileSync("docs/i18n-render.json", `${JSON.stringify(report, null, 2)}\n`);
console.log(`total candidate strings: ${total}`);
if (process.env.STRICT_I18N === "1" && total > 0) process.exit(1);
