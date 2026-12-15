#!/usr/bin/env node
/**
 * Build the local brand registry from the catalogue itself.
 *
 * For every resource name in lib/data/*.ts we look for an official-colour mark
 * in SVG Logos (CC0-1.0, served by Iconify), then Devicon's original variant
 * (MIT repository; marks remain trademarks), then Simple Icons (CC0-1.0).
 * The SVGs are copied to public/brands; the app never requests a third-party
 * logo at runtime.
 *
 * Brand names and logos remain trademarks of their owners, used only to
 * identify the product, without implying endorsement. Marks that a vendor has
 * withdrawn from the public icon sets stay unavailable and use a monogram.
 *
 * Run: node scripts/fetch-brands.mjs
 */
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const SIMPLE_VERSION = "16.40.0";
const DEVICON_VERSION = "v2.18.0";
const DEVICON_INDEX = `https://cdn.jsdelivr.net/gh/devicons/devicon@${DEVICON_VERSION}/devicon.json`;
const DEVICON_ICON = `https://cdn.jsdelivr.net/gh/devicons/devicon@${DEVICON_VERSION}/icons`;
const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "public", "brands");
await mkdir(outDir, { recursive: true });
// Hand-added marks live in lib/brand-extra.ts and are not in any icon set. The
// generator must not delete them: a missing file would leave a broken image in
// the catalogue the next time this script runs.
const extraSource = await readFile(path.join(root, "lib", "brand-extra.ts"), "utf8");
const keepKeys = new Set([...extraSource.matchAll(/key:\s*"([^"]+)"/g)].map((match) => match[1]));
for (const file of await readdir(outDir)) {
  if (!file.endsWith(".svg")) continue;
  if (keepKeys.has(file.replace(/\.svg$/, ""))) continue;
  await unlink(path.join(outDir, file));
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * One download of the SVG Logos collection instead of one request per icon:
 * the public API rate-limits bulk traffic, and 300 requests would be abusive.
 */
const logosPath = path.join(root, "artifacts", "logos-icons.json");
let logosCollection;
try {
  logosCollection = JSON.parse(await readFile(logosPath, "utf8"));
} catch {
  const response = await fetch("https://cdn.jsdelivr.net/npm/@iconify-json/logos@1/icons.json");
  if (!response.ok) throw new Error(`SVG Logos index unavailable: ${response.status}`);
  logosCollection = await response.json();
  await writeFile(logosPath, JSON.stringify(logosCollection), "utf8");
}

function logoBody(icon) {
  const entry = logosCollection.icons?.[icon] ?? logosCollection.aliases?.[icon];
  if (!entry || !entry.body) return null;
  const width = entry.width ?? logosCollection.width ?? 24;
  const height = entry.height ?? logosCollection.height ?? 24;
  return { body: entry.body, width, height };
}

/** Devicon index is cached once; individual SVGs are fetched only when chosen. */
const deviconPath = path.join(root, "artifacts", "devicon.json");
let deviconIndex = [];
try {
  deviconIndex = JSON.parse(await readFile(deviconPath, "utf8"));
} catch {
  const response = await fetch(DEVICON_INDEX);
  if (!response.ok) throw new Error(`Devicon index unavailable: ${response.status}`);
  deviconIndex = await response.json();
  await writeFile(deviconPath, JSON.stringify(deviconIndex), "utf8");
}

let deviconByNormal;
function deviconFor(candidate) {
  if (!deviconByNormal) {
    deviconByNormal = new Map();
    for (const entry of deviconIndex) {
      if (!entry?.name || !Array.isArray(entry.versions?.svg)) continue;
      // Only the original variant carries the official colours. A plain
      // variant is already handled better by Simple Icons.
      if (!entry.versions.svg.includes("original")) continue;
      for (const value of [entry.name, ...(entry.altnames ?? [])]) {
        const key = normalise(value);
        if (!key || deviconByNormal.has(key)) continue;
        deviconByNormal.set(key, entry);
      }
    }
  }
  const entry = deviconByNormal.get(normalise(candidate));
  if (!entry) return null;
  return { icon: entry.name, variant: "original", hex: entry.color ? `#${entry.color.replace(/^#/, "")}` : "" };
}

/** Reject anything that is not a self-contained SVG we are willing to serve. */
function isSafeSvg(svg) {
  if (!svg.startsWith("<svg")) return false;
  if (/<script|onload=|onclick=|javascript:/i.test(svg)) return false;
  if (/<image[^>]+href=["']https?:/i.test(svg)) return false;
  return true;
}

/** Names whose official mark is not the icon of the same normalised name. */
const ALIASES = {
  "vs code": "visual-studio-code",
  "visual studio code": "visual-studio-code",
  "vscodium": "vscodium",
  "chatgpt": "openai",
  "openai api": "openai",
  "claude code": "claude",
  "anthropic claude": "claude",
  "google gemini": "google-gemini",
  "github copilot": "github-copilot",
  "next.js": "nextjs",
  "nuxt": "nuxt",
  "node.js": "nodejs",
  "vue.js": "vue",
  "three.js": "threejs",
  "tailwind css": "tailwindcss",
  ".net": "dotnet",
  "c#": "csharp",
  "f#": "fsharp",
  "aws": "amazon-web-services",
  "amazon web services": "amazon-web-services",
  "google cloud": "google-cloud",
  "microsoft azure": "microsoft-azure",
  "davinci resolve": "davinci-resolve",
  "after effects": "adobe-after-effects",
  "adobe after effects": "adobe-after-effects",
  "premiere pro": "adobe-premiere",
  "adobe premiere pro": "adobe-premiere",
  "photoshop": "adobe-photoshop",
  "adobe photoshop": "adobe-photoshop",
  "illustrator": "adobe-illustrator",
  "adobe illustrator": "adobe-illustrator",
  "xd": "adobe-xd",
  "adobe xd": "adobe-xd",
  "unreal engine": "unreal-engine-icon",
  "godot": "godot-icon",
  "itch.io": "itch-io",
  "visual studio": "visual-studio",
  "windows": "microsoft-windows",
  "microsoft windows": "microsoft-windows",
  "edge": "microsoft-edge",
  "chrome": "google-chrome",
  "google chrome": "google-chrome",
  "tor": "tor-browser",
  "tor browser": "tor-browser",
  "proton vpn": "proton-vpn",
  "protonvpn": "proton-vpn",
  "1password": "1password-icon",
  "signal": "signal-icon",
  "kali": "kali-linux",
  "kali linux": "kali-linux",
  "burp": "burp-suite",
  "burp suite": "burp-suite",
  "hugging face": "hugging-face-icon",
  "huggingface": "hugging-face-icon",
  "stable diffusion": "stable-diffusion",
  "midjourney": "midjourney",
  "ollama": "ollama",
  "lm studio": "lm-studio",
  "open webui": "open-webui",
  "obsidian": "obsidian-icon",
  "notion": "notion-icon",
  "linear": "linear-icon",
  "asana": "asana-icon",
  "discord": "discord-icon",
  "zoom": "zoom-icon",
  "slack": "slack-icon",
  "vercel": "vercel-icon",
  "supabase": "supabase-icon",
  "mongodb": "mongodb-icon",
  "mysql": "mysql-icon",
  "docker": "docker-icon",
  "terraform": "terraform-icon",
  "gitlab": "gitlab-icon",
  "npm": "npm-icon",
  "vite": "vitejs",
  "cypress": "cypress-icon",
  "storybook": "storybook-icon",
  "kotlin": "kotlin-icon",
  "android": "android-icon",
  "linux": "linux-tux",
  "arch linux": "arch-linux",
  "raspberry pi": "raspberry-pi",
  "home assistant": "home-assistant",
  "udemy": "udemy-icon",
  "khan academy": "khan-academy",
  "mantine": "mantine-icon",
  "daisyui": "daisyui-icon",
  "headless ui": "headlessui-icon",
  "mdn": "mdn-web-docs",
  "mdn web docs": "mdn-web-docs",
  "internet archive": "internet-archive",
  "mistral": "mistral-ai",
  "mistral api": "mistral-ai",
  "perplexity": "perplexity-icon",
  "langchain": "langchain-icon",
  "zapier": "zapier-icon",
  "cursor": "cursor-icon",
  "pinecone": "pinecone-icon",
  "kafka": "apache-kafka",
  "apache kafka": "apache-kafka",
  "rabbitmq": "rabbitmq-icon",
  "datadog": "datadog-icon",
  "sentry": "sentry-icon",
  "letsencrypt": "lets-encrypt",
  "bitwarden": "bitwarden-icon",
  "ffmpeg": "ffmpeg-icon",
  "obs studio": "obs-studio",
  "vlc": "vlc",
  "gsap": "greensock-icon",
  "product hunt": "product-hunt",
  "font awesome": "font-awesome",
  "google fonts": "google-fonts-icon",
  "material design": "material-design",
  "sublime text": "sublime-text",
  "eclipse": "eclipse",
  "eclipse temurin (jdk)": "eclipse",
  "apache netbeans": "Apache NetBeans IDE",
  "pubmed central": "PubMed",
  "hetzner cloud": "Hetzner",
  "traefik": "Traefik Proxy",
  "nix": "NixOS",
  "bootstrap icons": "Bootstrap",
  "radix icons": "Radix UI",
  "material symbols": "Material Design",
  "openapi specification": "openapi",
  "asp.net core": "dotnet",
  ".net maui": "dotnet",
  ".net sdk": "dotnet",
  "kotlin multiplatform": "kotlin",
  "cpython": "python",
  "docker compose": "docker",
  "mcp filesystem server": "Model Context Protocol",
  "mcp git server": "Model Context Protocol",
  "mcp memory server": "Model Context Protocol",
  "mcp sequential thinking": "Model Context Protocol",
  "mcp fetch server": "Model Context Protocol",
  "mcp time server": "Model Context Protocol",
  "mcp sqlite server": "Model Context Protocol",
  "zed": "zed-industries",
  "intellij": "intellij-idea",
  "android studio": "android-studio",
  "neovim": "neovim",
  "emacs": "gnu-emacs",
  "openai": "openai",
  "claude": "claude",
  "figma": "figma",
  "framer": "framer",
  "webflow": "webflow",
  "blender": "blender",
  "rive": "rive",
  "unity": "unity",
  "bevy": "bevy",
  "phaser": "phaser",
  "pixijs": "pixi",
  "libgdx": "libgdx",
  "gamemaker": "gamemaker",
  "epic games": "epic-games",
  "steam": "steam",
  "aseprite": "aseprite",
  "tiled": "tiled",
  "remotion": "remotion",
  "lottiefiles": "lottiefiles",
  "dribbble": "dribbble",
  "behance": "behance",
  "awwwards": "awwwards",
  "codepen": "codepen",
  "codesandbox": "codesandbox",
  "stackblitz": "stackblitz",
  "penpot": "penpot",
  "inkscape": "inkscape",
  "gimp": "gimp",
  "krita": "krita",
  "canva": "canva",
  "sketch": "sketch",
  "procreate": "procreate",
  "alacritty": "alacritty",
  "wezterm": "wezterm",
  "warp": "warp",
  "iterm2": "iterm2",
  "tmux": "tmux",
  "starship": "starship",
  "homebrew": "homebrew",
  "wireshark": "wireshark",
  "metasploit": "metasploit",
  "owasp": "owasp",
  "splunk": "splunk",
  "elastic": "elastic",
  "virustotal": "virustotal",
  "tails": "tails",
  "wazuh": "wazuh",
  "zotero": "zotero",
  "anki": "anki",
  "wikipedia": "wikipedia",
  "freecodecamp": "freecodecamp",
  "coursera": "coursera",
  "edx": "edx",
  "codecademy": "codecademy",
  "exercism": "exercism",
  "n8n": "n8n",
  "vercel": "vercel-icon",
  "netlify": "netlify",
  "cloudflare": "cloudflare",
  "firebase": "firebase",
  "postgresql": "postgresql",
  "sqlite": "sqlite",
  "redis": "redis",
  "prisma": "prisma",
  "kubernetes": "kubernetes",
  "ansible": "ansible",
  "github actions": "github-actions",
  "git": "git",
  "github": "github",
  "react": "react",
  "python": "python",
  "typescript": "typescript",
  "javascript": "javascript",
  "rust": "rust",
  "go": "go",
  "java": "java",
  "swift": "swift",
  "dart": "dart",
  "flutter": "flutter",
  "php": "php",
  "laravel": "laravel",
  "ruby": "ruby",
  "rails": "rails",
  "elixir": "elixir",
  "haskell": "haskell",
  "lua": "lua",
  "zig": "zig",
  "apple": "apple",
  "ubuntu": "ubuntu",
  "debian": "debian",
  "fedora": "fedora",
  "nvidia": "nvidia",
  "amd": "amd",
  "intel": "intel",
  "arduino": "arduino",
  "stripe": "stripe",
  "paypal": "paypal",
  "shopify": "shopify",
  "woocommerce": "woocommerce",
  "firefox": "firefox",
  "safari": "safari",
  "brave": "brave",
  "duckduckgo": "duckduckgo",
  "playwright": "playwright",
  "vitest": "vitest",
  "jest": "jest",
  "webpack": "webpack",
  "esbuild": "esbuild",
  "eslint": "eslint",
  "prettier": "prettier",
  "svelte": "svelte",
  "astro": "astro",
  "angular": "angular",
  "solid": "solid",
  "deno": "deno",
  "bun": "bun",
  "graphql": "graphql",
  "postman": "postman",
  "insomnia": "insomnia",
  "swagger": "swagger",
  "mysql": "mysql-icon",
  "dbeaver": "dbeaver",
  "unity": "unity",
  "gemini": "google-gemini",
  "google gemini": "google-gemini",
  "gemini cli": "google-gemini",
  "microsoft copilot": "microsoft-copilot",
  "qwen chat": "qwen",
  "le chat": "mistral-ai",
  "huggingchat": "hugging-face-icon",
  "open webui": "open-webui",
  "llama.cpp": "meta",
  "comfyui": "comfyui",
  "stable diffusion webui": "stable-diffusion",
  "black forest labs": "flux",
  "krea": "krea",
  "leonardo ai": "leonardo-ai",
  "ideogram": "ideogram",
  "luma ai": "luma",
  "whisper": "openai",
  "figma community": "figma",
  "radix primitives": "radix-ui",
  "flowbite": "flowbite",
  "draw.io": "diagrams-dot-net",
  "spline": "spline",
  "remotion": "remotion",
  "theatre.js": "theatre-js",
  "mdn backdrop-filter": "mdn-web-docs",
  "apple hig — materials": "apple",
  "react three fiber": "react-three-fiber",
  // 0.37 reviewed batch: exact product or owner marks available in the
  // authorised sets. Names without a mark stay as monograms.
  "vlc": "vlcmediaplayer",
  "shotcut": "shotcut",
  "radix colors": "radixui",
  "windows terminal": "windowsterminal",
  "powershell": "powershell",
  "jetbrains mono": "jetbrains",
  "ibm plex": "ibm",
  "mcp inspector": "modelcontextprotocol",
  "atlassian mcp": "atlassian",
  "aws mcp servers": "amazonwebservices",
  "microsoft mcp catalog": "microsoft",
  "elasticsearch mcp": "elasticsearch",
  "apify mcp": "apify",
  "firecrawl mcp": "firecrawl",
  "exa mcp": "exa",
  "tavily mcp": "tavily",
  "mem0 mcp": "mem0",
  "playwright mcp": "playwright",
  "chrome devtools mcp": "googlechrome",
  "docker hub mcp": "docker",
  "redis mcp": "redis",
  "stripe agent toolkit": "stripe",
  "browserbase mcp": "browserbase",
  "blender mcp": "blender",
  "three.js examples": "threejs",
};

/**
 * Reviewed owner aliases: a product row may show the mark of the company that
 * publishes it (a skill by Anthropic, an MCP server by GitHub). The pairs are
 * listed by `artifacts/brand-aliases.mjs` and were checked by hand; a word that
 * merely resembles another project's name is never accepted.
 */
const OWNER_ALIASES = {
  "adguard home": "AdGuard",
  "agent browser vercel": "Vercel",
  "agents sdk cloudflare": "Cloudflare",
  "algorithmic art anthropic": "Anthropic",
  "angular developer angular": "Angular",
  "answers brave": "Brave",
  "anthropic api": "Anthropic",
  "anthropic prompt library": "Anthropic",
  "anthropic skills": "Anthropic",
  "atlas stream processing mongodb": "MongoDB",
  "auth0 android auth0": "Auth0",
  "auth0 angular auth0": "Auth0",
  "auth0 aspnetcore api auth0": "Auth0",
  "auth0 express auth0": "Auth0",
  "auth0 fastify auth0": "Auth0",
  "azure verified modules hashicorp": "HashiCorp",
  "best practices better auth": "Better Auth",
  "bitwarden app": "Bitwarden",
  "brand guidelines anthropic": "Anthropic",
  "brave search mcp": "Brave",
  "building native ui expo": "Expo",
  "burp suite community edition": "Burp Suite",
  "bx brave": "Brave",
  "canvas design anthropic": "Anthropic",
  "chdb datastore clickhouse": "ClickHouse",
  "chdb sql clickhouse": "ClickHouse",
  "claimable postgres neon": "Neon",
  "claude code agents": "Claude Code",
  "claude code hooks mastery": "Claude Code",
  "claude code plugins": "Claude Code",
  "claude code subagents": "Claude Code",
  "claude code templates": "Claude Code",
  "clickhouse best practices clickhouse": "ClickHouse",
  "cloud agent platform skill registry google cloud": "Google Cloud",
  "cloud alloydb basics google cloud": "Google Cloud",
  "cloud bigquery basics google cloud": "Google Cloud",
  "cloud cloud run basics google cloud": "Google Cloud",
  "cloud cloud sql basics google cloud": "Google Cloud",
  "cloudflare email service cloudflare": "Cloudflare",
  "cloudflare mcp server": "Cloudflare",
  "composition patterns vercel": "Vercel",
  "content modeling best practices sanity": "Sanity",
  "create auth better auth": "Better Auth",
  "deploy to vercel vercel": "Vercel",
  "developing genkit dart firebase": "Firebase",
  "developing genkit go firebase": "Firebase",
  "developing genkit js firebase": "Firebase",
  "doc coauthoring anthropic": "Anthropic",
  "docker mcp": "Docker",
  "docx anthropic": "Anthropic",
  "durable objects cloudflare": "Cloudflare",
  "email best practices resend": "Resend",
  "emailandpassword better auth": "Better Auth",
  "ente auth": "Ente",
  "exercism cli": "Exercism",
  "explain error better auth": "Better Auth",
  "expo api routes expo": "Expo",
  "expo cicd workflows expo": "Expo",
  "expo deployment expo": "Expo",
  "expo dev client expo": "Expo",
  "figma code connect components figma": "Figma",
  "figma context mcp": "Figma",
  "figma create design system rules figma": "Figma",
  "figma create new file figma": "Figma",
  "figma for education": "Figma",
  "figma generate design figma": "Figma",
  "figma generate library figma": "Figma",
  "figma implement design figma": "Figma",
  "find skills vercel": "Vercel",
  "firebase ai logic basics firebase": "Firebase",
  "firebase app hosting basics firebase": "Firebase",
  "flutter adding home screen widgets flutter": "Flutter",
  "flutter animating apps flutter": "Flutter",
  "flutter architecting apps flutter": "Flutter",
  "flutter building forms flutter": "Flutter",
  "flutter building layouts flutter": "Flutter",
  "flutter building plugins flutter": "Flutter",
  "flutter caching data flutter": "Flutter",
  "frontend design anthropic": "Anthropic",
  "github copilot chat": "GitHub Copilot",
  "github mcp server": "GitHub",
  "github student developer pack": "GitHub",
  "gsap core gsap": "GSAP",
  "gsap performance gsap": "GSAP",
  "gsap plugins gsap": "GSAP",
  "gsap react gsap": "GSAP",
  "gsap scrolltrigger gsap": "GSAP",
  "gsap timeline gsap": "GSAP",
  "gsap utils gsap": "GSAP",
  "iconify intellisense": "Iconify",
  "images search brave": "Brave",
  "internal comms anthropic": "Anthropic",
  "jetbrains ai assistant": "JetBrains",
  "jetbrains student pack": "JetBrains",
  "kagi assistant": "Kagi",
  "knowledge capture notion": "Notion",
  "llm context brave": "Brave",
  "local descriptions brave": "Brave",
  "mcp builder anthropic": "Anthropic",
  "meeting intelligence notion": "Notion",
  "mongodb connection mongodb": "MongoDB",
  "mongodb mcp server": "MongoDB",
  "mongodb mcp setup mongodb": "MongoDB",
  "mongodb natural language querying mongodb": "MongoDB",
  "mongodb schema design mongodb": "MongoDB",
  "mullvad browser": "Mullvad",
  "mullvad vpn": "Mullvad",
  "neon mcp server": "Neon",
  "neon postgres neon": "Neon",
  "netlify blobs netlify": "Netlify",
  "netlify db netlify": "Netlify",
  "netlify edge functions netlify": "Netlify",
  "netlify functions netlify": "Netlify",
  "netlify image cdn netlify": "Netlify",
  "new terraform provider hashicorp": "HashiCorp",
  "next best practices vercel": "Vercel",
  "next cache components vercel": "Vercel",
  "next upgrade vercel": "Vercel",
  "notion mcp server": "Notion",
  "opencode plugins": "OpenCode",
  "pdf anthropic": "Anthropic",
  "postgres best practices supabase": "Supabase",
  "pptx anthropic": "Anthropic",
  "provider actions hashicorp": "HashiCorp",
  "provider resources hashicorp": "HashiCorp",
  "provider test patterns hashicorp": "HashiCorp",
  "providers better auth": "Better Auth",
  "react best practices vercel": "Vercel",
  "react email resend": "Resend",
  "react native skills vercel": "Vercel",
  "react view transitions vercel": "Vercel",
  "research documentation notion": "Notion",
  "run acceptance tests hashicorp": "HashiCorp",
  "sandbox sdk cloudflare": "Cloudflare",
  "sanity best practices sanity": "Sanity",
  "sentry code review sentry": "Sentry",
  "sentry create alert sentry": "Sentry",
  "sentry fix issues sentry": "Sentry",
  "sentry mcp": "Sentry",
  "sentry pr code review sentry": "Sentry",
  "sentry sdk setup sentry": "Sentry",
  "sentry workflow sentry": "Sentry",
  "simplex chat": "SimpleX",
  "skill creator anthropic": "Anthropic",
  "slack gif creator anthropic": "Anthropic",
  "spec to implementation notion": "Notion",
  "stripe best practices stripe": "Stripe",
  "supabase mcp": "Supabase",
  "tailwind css intellisense": "Tailwind CSS",
  "tanstack query": "TanStack",
  "tanstack table": "TanStack",
  "template anthropic": "Anthropic",
  "theme factory anthropic": "Anthropic",
  "upgrade stripe stripe": "Stripe",
  "web artifacts builder anthropic": "Anthropic",
  "web design guidelines vercel": "Vercel",
  "web perf cloudflare": "Cloudflare",
  "webapp testing anthropic": "Anthropic",
  "wordpress router wordpress": "WordPress",
  "workers best practices cloudflare": "Cloudflare",
  "wp block development wordpress": "WordPress",
  "wp block themes wordpress": "WordPress",
  "wp plugin development wordpress": "WordPress",
  "wp project triage wordpress": "WordPress",
  "xlsx anthropic": "Anthropic",
  "project gutenberg": "Gutenberg",
  "react developer tools": "React",
  "vue js devtools": "Vue.js",
};
Object.assign(ALIASES, OWNER_ALIASES);

const normalise = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]/g, "");

const prettyTitle = (value) =>
  value
    .split(/[-_.]/)
    .filter(Boolean)
    .map((part) =>
      /^(ai|api|ui|ux|ide|ios|npm|php|sql|css|html|http|https|aws|gpu|cpu|cli|sdk|wsl|svg|3d|2d|vr|ar|os)$/i.test(part)
        ? part.toUpperCase()
        : /^[a-z]/.test(part)
          ? part[0].toUpperCase() + part.slice(1)
          : part,
    )
    .join(" ");

// ---------------------------------------------------------------- catalogue names
const dataDir = path.join(root, "lib", "data");
const dataFiles = (await readdir(dataDir)).filter((file) => file.endsWith(".ts"));
const names = new Set();
for (const file of dataFiles) {
  const text = await readFile(path.join(dataDir, file), "utf8");
  for (const match of text.matchAll(/^\s*\["((?:[^"\\]|\\.)*)"/gm)) {
    names.add(JSON.parse(`"${match[1]}"`));
  }
}
console.log(`catalogue names: ${names.size}`);

// ---------------------------------------------------------------- icon indexes
const logosNames = Object.keys(logosCollection.icons ?? {});
const logosByNormal = new Map();
for (const icon of logosNames) {
  const key = normalise(icon.replace(/-icon$/, ""));
  if (!logosByNormal.has(key)) logosByNormal.set(key, icon);
  // Prefer the compact variant when both exist.
  if (icon.endsWith("-icon")) logosByNormal.set(normalise(icon), icon);
}

/** Generic icon names would match almost any product name; never use them loosely. */
const GENERIC = new Set([
  "code", "app", "apps", "design", "terminal", "editor", "cloud", "data", "database",
  "windows", "linux", "git", "open", "source", "studio", "tools", "tool", "web", "api",
  "ai", "ui", "ux", "os", "system", "game", "games", "video", "image", "font", "icon",
  "icons", "theme", "themes", "search", "docs", "doc", "blog", "home", "server", "client",
]);
const longNames = logosNames
  .map((icon) => ({ icon, key: normalise(icon.replace(/-icon$/, "")) }))
  .filter((entry) => !GENERIC.has(entry.key) && !entry.key.endsWith("icon"))
  .sort((a, b) => b.key.length - a.key.length);

/** Products whose own mark is not in the set must not borrow a related tech's mark. */
const NO_FUZZY = new Set([
  "react bits", "magic ui", "aceternity ui", "uiverse", "animata", "hover dev",
  "21st dev", "rare ui", "motion primitives", "shadcn ui", "godly", "mobbin",
]);
const GENERIC_SUFFIX = new Set([
  "desktop", "terminal", "studio", "pro", "cli", "app", "apps", "ide", "editor",
  "preview", "beta", "insiders", "web", "online", "cloud", "platform", "server",
]);

const simpleText = await (
  await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@${SIMPLE_VERSION}/data/simple-icons.json`)
).text();
let simple = [];
try {
  simple = JSON.parse(simpleText);
} catch {
  console.warn("simple-icons index unavailable; only SVG Logos will be used");
}
const simpleByNormal = new Map(
  simple.map((entry) => [normalise(entry.title), entry]),
);

// ---------------------------------------------------------------- resolve
const chosen = new Map(); // brand key -> { source, icon, title }
const nameToBrand = new Map();
const unresolved = [];

for (const name of names) {
  const key = normalise(name);
  const alias = ALIASES[normalise(name)] ?? ALIASES[name.toLowerCase()];
  const candidates = alias ? [alias] : [];
  candidates.push(key);

  let resolved;
  for (const candidate of candidates) {
    const logo = logosByNormal.get(normalise(candidate));
    if (logo) {
      resolved = {
        key: normalise(candidate.replace(/-icon$/, "")),
        source: "logos",
        icon: logo,
        title: name,
      };
      break;
    }
  }
  if (!resolved) {
    for (const candidate of candidates) {
      const devicon = deviconFor(candidate);
      if (!devicon) continue;
      resolved = {
        key: normalise(candidate),
        source: "devicon",
        icon: devicon.icon,
        variant: devicon.variant,
        hex: devicon.hex,
        title: name,
      };
      break;
    }
  }
  if (!resolved) {
    // "Raycast Pro", "Cursor IDE" and "Warp Terminal" still belong to the
    // documented brand. Require a long, non-generic icon name so a phrase does
    // not borrow an unrelated mark.
    const parenthetical = name.split(/\s*[(:—–]\s*/)[0];
    const cleaned = normalise(
      (parenthetical ?? name)
        .replace(/\b(ide|cli|terminal|editor|studio|app|desktop|pro|plus|insiders?|preview|beta|web|online)\b/gi, " "),
    );
    const exact = logosByNormal.get(cleaned);
    if (exact && !NO_FUZZY.has(normalise(name))) {
      resolved = { key: normalise(cleaned), source: "logos", icon: exact, title: name };
    } else {
      const devicon = !NO_FUZZY.has(normalise(name)) ? deviconFor(cleaned) : null;
      if (devicon) {
        // Devicon's original variant is preferred over a monochrome Simple
        // Icons mark when both exist. This is an exact candidate, not a fuzzy
        // match: "React Bits" still never becomes "React".
        resolved = {
          key: normalise(cleaned),
          source: "devicon",
          icon: devicon.icon,
          variant: devicon.variant,
          hex: devicon.hex,
          title: name,
        };
      } else if (!NO_FUZZY.has(normalise(name))) {
        // Only accept a prefix when what remains is a generic product suffix:
        // "Docker Desktop" is Docker, "React Bits" is not React.
        const found = longNames.find((entry) => {
          if (!cleaned.startsWith(`${entry.key} `)) return false;
          return GENERIC_SUFFIX.has(cleaned.slice(entry.key.length).trim());
        });
        if (found) resolved = { key: found.key, source: "logos", icon: found.icon, title: name };
      }
    }
  }
  if (!resolved) {
    for (const candidate of candidates) {
      const entry = simpleByNormal.get(normalise(candidate)) ?? simple.find((e) => normalise(e.slug) === normalise(candidate));
      if (entry) {
        resolved = { key: normalise(candidate), source: "simple-icons", icon: entry.slug, hex: `#${entry.hex}`, title: name };
        break;
      }
    }
  }
  if (!resolved) {
    unresolved.push(name);
    continue;
  }
  nameToBrand.set(name, resolved.key);
  if (!chosen.has(resolved.key)) chosen.set(resolved.key, resolved);
}

console.log(`resolved ${nameToBrand.size}/${names.size}; ${chosen.size} unique marks; ${unresolved.length} fall back to monograms`);

// ---------------------------------------------------------------- download
const luminance = (hex) => {
  const n = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

// Monochrome marks whose one colour is too light to count as "dark" by
// luminance but still disappears on the dark plate.
const TONE_OVERRIDES = { matterjs: "dark" };

const toneOfSvg = (svg) => {
  // `currentColor` and a missing fill both render as black, so they belong to
  // the dark monochrome family, not to the colour family. Only explicit
  // colours can be judged by luminance.
  const values = [...svg.matchAll(/(?:fill|stop-color|color)\s*[:=]\s*["']?(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|currentColor)/g)].map(
    (m) => m[1],
  );
  if (values.length === 0) return "dark";
  const colours = values
    .map((value) => {
      if (value === "currentColor") return "#000000";
      if (value.startsWith("#")) {
        if (value.length === 4) return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
        if (value.length === 7) return value;
        return null;
      }
      const rgb = value.match(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/);
      if (!rgb) return null;
      return `#${[rgb[1], rgb[2], rgb[3]].map((part) => Number(part).toString(16).padStart(2, "0")).join("")}`;
    })
    .filter(Boolean);
  if (colours.length === 0) return "dark";
  const levels = colours.map(luminance);
  if (levels.every((l) => l < 0.2)) return "dark";
  if (levels.every((l) => l > 0.9)) return "light";
  return "color";
};

const records = [];
const unavailable = [];
const writtenKeys = new Set();
for (const [key, entry] of chosen) {
  let svg;
  let hex;
  if (entry.source === "logos") {
    const logo = logoBody(entry.icon);
    if (!logo) {
      unavailable.push(`${entry.title} (${entry.icon}, missing body)`);
      continue;
    }
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${logo.width} ${logo.height}">${logo.body}</svg>`;
    hex = svg.match(/fill="#([0-9a-fA-F]{6})"/)?.[0] ?? "";
  } else if (entry.source === "devicon") {
    const response = await fetch(`${DEVICON_ICON}/${entry.icon}/${entry.icon}-${entry.variant}.svg`);
    if (!response.ok) {
      unavailable.push(`${entry.title} (devicon ${entry.icon}, ${response.status})`);
      continue;
    }
    svg = await response.text();
    svg = svg.replace(/^\uFEFF?\s*<\?xml[^>]*\?>\s*/i, "").trim();
    hex = entry.hex;
  } else {
    const response = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@${SIMPLE_VERSION}/icons/${entry.icon}.svg`);
    if (!response.ok) {
      unavailable.push(`${entry.title} (${entry.icon}, ${response.status})`);
      continue;
    }
    const raw = await response.text();
    const d = raw.match(/<path d="([^"]+)"/)?.[1];
    if (!d) {
      unavailable.push(`${entry.title} (${entry.icon}, unparsed)`);
      continue;
    }
    hex = entry.hex;
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${hex}" d="${d}"/></svg>`;
  }
  // Normalise the root: intrinsic size can be tiny in the source set.
  svg = svg
    .replace(/\s(?:width|height)="[^"]*"/g, "")
    .replace(/<svg /, `<svg width="48" height="48" `)
    .replace(/<title>.*?<\/title>/, "");
  if (!isSafeSvg(svg)) {
    unavailable.push(`${entry.title} (${entry.icon}, unsafe or malformed SVG)`);
    continue;
  }
  await writeFile(path.join(outDir, `${key}.svg`), svg, "utf8");
  writtenKeys.add(key);
  records.push({ key, title: entry.title, source: entry.source, tone: TONE_OVERRIDES[key] ?? toneOfSvg(svg), hex });
}

// ---------------------------------------------------------------- code
const metaLines = records
  .sort((a, b) => a.key.localeCompare(b.key))
  .map(
    (r) =>
      `  ${JSON.stringify(r.key)}: { title: ${JSON.stringify(r.title)}, source: ${JSON.stringify(r.source)}, tone: ${JSON.stringify(r.tone)} },`,
  );

const usableNames = [...nameToBrand.entries()].filter(([, brand]) => writtenKeys.has(brand));
const nameLines = usableNames
  .sort((a, b) => a[0].localeCompare(b[0]))
  .map(([name, brand]) => `  ${JSON.stringify(name)}: ${JSON.stringify(brand)},`);

const file = `/**
 * Generated by scripts/fetch-brands.mjs — do not edit by hand.
 *
 * Marks are stored locally in public/brands/<key>.svg. Colour marks come from
 * SVG Logos (CC0-1.0, https://github.com/gilbarbara/logos) and Devicon's
 * original variants (MIT repository), monochrome marks from Simple Icons
 * ${SIMPLE_VERSION} (CC0-1.0, https://simpleicons.org).
 * Brand names and logos remain trademarks of their owners, used only to
 * identify the product, without implying endorsement.
 *
 * Regenerate with: node scripts/fetch-brands.mjs
 */
export type BrandTone = "color" | "dark" | "light";

export type BrandRecord = {
  /** The catalogue name that resolved to this mark. */
  title: string;
  source: "logos" | "devicon" | "simple-icons";
  /** Only "dark" and "light" marks are ever recoloured, one inversion per theme. */
  tone: BrandTone;
};

export const BRAND_SOURCES = {
  logos: { name: "SVG Logos", license: "CC0-1.0", url: "https://github.com/gilbarbara/logos" },
  devicon: { name: "Devicon", version: ${JSON.stringify(DEVICON_VERSION)}, license: "MIT (repository); marks are trademarks", url: "https://devicon.dev" },
  "simple-icons": { name: "Simple Icons", version: ${JSON.stringify(SIMPLE_VERSION)}, license: "CC0-1.0", url: "https://simpleicons.org" },
} as const;

export const BRAND_FETCHED_AT = ${JSON.stringify(new Date().toISOString().slice(0, 10))};

/** Marks available locally, keyed by a stable ASCII brand key. */
export const BRANDS: Record<string, BrandRecord> = {
${metaLines.join("\n")}
};

/** Catalogue display name → brand key. Names without an entry use a monogram. */
export const BRAND_BY_NAME: Record<string, string> = {
${nameLines.join("\n")}
};

export const BRANDED_RESOURCES = ${usableNames.length};
export const BRAND_COUNT = ${records.length};
`;

await writeFile(path.join(root, "lib", "brand-data.ts"), file, "utf8");
await writeFile(
  path.join(root, "docs", "brand-source-register.md"),
  `# Brand source register\n\nGenerated ${new Date().toISOString().slice(0, 10)} from the catalogue names.\n\n` +
    `- Locally stored marks: **${records.length}**\n` +
    `- Catalogue names resolving to a stored mark: **${usableNames.length}** of **${names.size}**\n` +
    `- Catalogue names using a monogram fallback: **${names.size - usableNames.length}**\n` +
    `- Unavailable after selection (removed by the vendor or 404): **${unavailable.length}**\n\n` +
    `Colour marks: SVG Logos (CC0-1.0) and Devicon original variants (MIT repository). Monochrome marks: Simple Icons ${SIMPLE_VERSION} (CC0-1.0).\n` +
    `These sets collect trademarks of their owners; DevDocX uses them only to identify each product.\n` +
    `The generated copy lives in \`public/brands/\` and is served locally. No runtime request leaves the app.\n\n` +
    (unavailable.length ? `## Unavailable\n\n${unavailable.map((item) => `- ${item}`).join("\n")}\n` : ""),
  "utf8",
);

console.log(`written ${records.length} marks to public/brands; ${unavailable.length} unavailable`);
if (unavailable.length) console.log(unavailable.slice(0, 20).join("\n"));
await writeFile(
  path.join(root, "artifacts", "brand-unresolved.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), total: names.size, unresolved }, null, 2),
  "utf8",
);
