import type { Platform, PricingModel, Resource } from "@/lib/types";

/**
 * Controlled vocabulary for filterable tags. Free-form tags remain visible on
 * resource pages but only these groups drive the filter UI, so filters never
 * explode into hundreds of one-off values.
 */
export const STYLE_TAGS = [
  "liquid-glass",
  "glassmorphism",
  "neumorphism",
  "claymorphism",
  "bento",
  "minimal",
  "brutalism",
  "cyberpunk",
  "retro",
  "aurora",
  "terminal-ui",
  "material",
  "fluent",
  "spatial",
  "3d",
  "editorial",
  "dark-ui",
  "scroll-animation",
  "microinteractions",
  "cursor",
  "particles",
  "shaders",
  "canvas",
  "svg",
  "motion",
  "text-animation",
  "transitions",
] as const;

export const TECH_TAGS = [
  "react",
  "nextjs",
  "vue",
  "nuxt",
  "svelte",
  "astro",
  "angular",
  "solid",
  "typescript",
  "javascript",
  "css",
  "tailwind",
  "python",
  "csharp",
  "dotnet",
  "java",
  "kotlin",
  "rust",
  "go",
  "php",
  "ruby",
  "dart",
  "swift",
  "lua",
  "node",
  "webgl",
  "wasm",
] as const;

export const FEATURE_TAGS = [
  "offline",
  "local",
  "self-hosted",
  "no-account",
  "api",
  "cli",
  "plugins",
  "mcp",
  "skills",
  "privacy",
  "accessibility",
  "encryption",
  "sync",
  "extensions",
] as const;

export type StyleTag = (typeof STYLE_TAGS)[number];
export type TechTag = (typeof TECH_TAGS)[number];
export type FeatureTag = (typeof FEATURE_TAGS)[number];

const styleSet = new Set<string>(STYLE_TAGS);
const techSet = new Set<string>(TECH_TAGS);
const featureSet = new Set<string>(FEATURE_TAGS);

export function stylesOf(tags: string[]): string[] {
  return tags.filter((t) => styleSet.has(t));
}
export function techOf(tags: string[]): string[] {
  return tags.filter((t) => techSet.has(t));
}
export function featuresOf(tags: string[]): string[] {
  return tags.filter((t) => featureSet.has(t));
}

export const FEATURE_LABELS: Record<string, string> = {
  offline: "Funciona offline",
  local: "Execução local",
  "self-hosted": "Self-hosted",
  "no-account": "Sem conta obrigatória",
  api: "API disponível",
  cli: "Instalação por CLI",
  plugins: "Suporte a plugins",
  mcp: "Suporte a MCP",
  skills: "Suporte a skills",
  privacy: "Foco em privacidade",
  accessibility: "Acessibilidade",
  encryption: "Cifra",
  sync: "Sincronização",
  extensions: "Extensões",
};

export const FEATURE_LABELS_EN: Record<string, string> = {
  offline: "Works offline",
  local: "Local execution",
  "self-hosted": "Self-hosted",
  "no-account": "No account required",
  api: "API available",
  cli: "CLI install",
  plugins: "Plugin support",
  mcp: "MCP support",
  skills: "Skills support",
  privacy: "Privacy-focused",
  accessibility: "Accessibility",
  encryption: "Encryption",
  sync: "Sync",
  extensions: "Extensions",
};

export const STYLE_LABELS: Record<string, string> = {
  "liquid-glass": "Liquid Glass",
  glassmorphism: "Glassmorphism",
  neumorphism: "Neumorphism",
  claymorphism: "Claymorphism",
  bento: "Bento Grid",
  minimal: "Minimalismo",
  brutalism: "Brutalismo",
  cyberpunk: "Cyberpunk",
  retro: "Retro",
  aurora: "Aurora UI",
  "terminal-ui": "Terminal UI",
  material: "Material Design",
  fluent: "Fluent Design",
  spatial: "Spatial UI",
  "3d": "3D",
  editorial: "Editorial",
  "dark-ui": "Dark UI",
  "scroll-animation": "Scroll animations",
  microinteractions: "Microinterações",
  cursor: "Reage ao cursor",
  particles: "Partículas",
  shaders: "Shaders",
  canvas: "Canvas",
  svg: "SVG",
  motion: "Motion Design",
  "text-animation": "Animações de texto",
  transitions: "Transições",
};

export const STYLE_LABELS_EN: Record<string, string> = {
  "liquid-glass": "Liquid Glass",
  glassmorphism: "Glassmorphism",
  neumorphism: "Neumorphism",
  claymorphism: "Claymorphism",
  bento: "Bento Grid",
  minimal: "Minimalism",
  brutalism: "Brutalism",
  cyberpunk: "Cyberpunk",
  retro: "Retro",
  aurora: "Aurora UI",
  "terminal-ui": "Terminal UI",
  material: "Material Design",
  fluent: "Fluent Design",
  spatial: "Spatial UI",
  "3d": "3D",
  editorial: "Editorial",
  "dark-ui": "Dark UI",
  "scroll-animation": "Scroll animations",
  microinteractions: "Microinteractions",
  cursor: "Cursor-reactive",
  particles: "Particles",
  shaders: "Shaders",
  canvas: "Canvas",
  svg: "SVG",
  motion: "Motion Design",
  "text-animation": "Text animations",
  transitions: "Transitions",
};

/** Platform needs at least one value; anything else falls back to web. */
export function normalisePlatforms(input: Platform[]): Platform[] {
  return input.length > 0 ? input : ["web"];
}

/**
 * Derived pros/cons are factual restatements of catalog attributes, clearly
 * labelled as such in the UI. Editorial pros live in the seed instead.
 */
export function derivedPros(
  r: Pick<Resource, "licenseGroup" | "pricing" | "platforms" | "tags" | "compatibility" | "install">,
  locale: "pt" | "en" = "pt",
): string[] {
  const en = locale === "en";
  const out: string[] = [];
  if (r.licenseGroup === "open") out.push(en ? "Source code available, with no vendor lock-in" : "Código-fonte disponível, sem lock-in de fornecedor");
  if (r.pricing === "free") out.push(en ? "Usable at no cost, according to the official source" : "Utilizável sem custo, segundo a fonte oficial");
  if (r.platforms.length >= 4) out.push(en ? `Present on ${r.platforms.length} platforms` : `Presença em ${r.platforms.length} plataformas`);
  if (r.tags.includes("offline") || r.tags.includes("local")) out.push(en ? "Can run locally, without depending on the cloud" : "Pode funcionar localmente, sem depender da cloud");
  if (r.tags.includes("self-hosted")) out.push(en ? "Installable on your own server" : "Instalável no teu próprio servidor");
  if (r.compatibility.length > 0) out.push(en ? `Works with ${r.compatibility.join(", ")}` : `Integra-se com ${r.compatibility.join(", ")}`);
  if (r.install && r.install.length > 0) out.push(en ? "Documented command-line install" : "Instalação por linha de comandos documentada");
  return out.slice(0, 4);
}

export function derivedCons(
  r: Pick<Resource, "licenseGroup" | "pricing" | "platforms" | "platforms" | "freeTierNotes">,
  locale: "pt" | "en" = "pt",
): string[] {
  const en = locale === "en";
  const out: string[] = [];
  if (r.licenseGroup === "proprietary") out.push(en ? "Proprietary software: cannot be audited or forked" : "Software proprietário: não é possível auditar ou bifurcar");
  if (r.licenseGroup === "source-available") out.push(en ? "Code visible but with usage restrictions" : "Código visível mas com restrições de utilização");
  if (r.pricing === "freemium") out.push(en ? "Advanced features need a paid plan" : "Funcionalidades avançadas exigem plano pago");
  if (r.pricing === "trial") out.push(en ? "Continued use needs a paid licence" : "Uso continuado requer licença paga");
  if (r.pricing === "usage") out.push(en ? "Variable cost: depends on usage or on the model provider" : "Custo variável: depende do consumo ou do fornecedor de modelo");
  if (!r.platforms.includes("linux")) out.push(en ? "No declared Linux support" : "Sem suporte Linux declarado");
  if (!r.platforms.includes("web") && !r.platforms.includes("cli") && r.platforms.length === 1) out.push(en ? "Limited to a single platform" : "Limitado a uma única plataforma");
  return out.slice(0, 4);
}

export const PRICING_ORDER: PricingModel[] = [
  "free",
  "freemium",
  "student",
  "trial",
  "usage",
  "paid",
  "unknown",
];
