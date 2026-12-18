/**
 * Universal preview contract.
 *
 * Every catalogue resource declares how it may be previewed. The important
 * distinction is between what DevDocX built locally (an illustrative
 * representation), an official command taken from the vendor's documentation
 * (a usage example) and a diagram that explains a concept. Nothing here claims
 * to be a screenshot of the original application: DevDocX does not capture or
 * embed third-party pages, and no external JavaScript runs to render a card.
 */
import type { Resource } from "@/lib/types";

export const PREVIEW_KINDS = [
  "website",
  "component",
  "effect",
  "framework",
  "app",
  "cli",
  "skill",
  "mcp",
  "prompt",
  "security",
  "video",
  "font",
  "palette",
  "book",
  "game",
  "asset",
] as const;

export type PreviewKind = (typeof PREVIEW_KINDS)[number];

export const PREVIEW_MODES = [
  "illustrative",
  "usage-example",
  "diagram",
  "reference",
] as const;

/**
 * `illustrative` is a DevDocX drawing, `usage-example` shows a real official
 * command, `diagram` explains a flow and `reference` points at the official
 * source without reproducing it. No mode implies a live capture.
 */
export type PreviewMode = (typeof PREVIEW_MODES)[number];

export type PreviewAspect = "16/9" | "4/3" | "1/1" | "9/16";

export type PreviewCost = "none" | "css" | "svg";

export type PreviewSpec = {
  kind: PreviewKind;
  mode: PreviewMode;
  aspect: PreviewAspect;
  /** Short label shown on the card, in the visitor's language. */
  label: string;
  /** Whether the representation reacts to the pointer. Never a third-party embed. */
  interactive: boolean;
  /** Rendering cost of the local representation, used to cap animated previews. */
  cost: PreviewCost;
  /** Every preview has a static fallback under prefers-reduced-motion. */
  fallback: "static";
  /** Where the representation comes from, in one sentence. */
  attribution: string;
  /** Date of the catalogue verification that backs the entry. */
  checkedAt: string;
  availability: "available" | "needs-review";
};

const KIND_LABELS: Record<PreviewKind, { pt: string; en: string }> = {
  website: { pt: "Website", en: "Website" },
  component: { pt: "Componente", en: "Component" },
  effect: { pt: "Efeito", en: "Effect" },
  framework: { pt: "Framework", en: "Framework" },
  app: { pt: "Aplicação", en: "Application" },
  cli: { pt: "Terminal", en: "Terminal" },
  skill: { pt: "Skill", en: "Skill" },
  mcp: { pt: "Servidor MCP", en: "MCP server" },
  prompt: { pt: "Prompt", en: "Prompt" },
  security: { pt: "Segurança", en: "Security" },
  video: { pt: "Vídeo", en: "Video" },
  font: { pt: "Tipografia", en: "Typography" },
  palette: { pt: "Paleta", en: "Palette" },
  book: { pt: "Leitura", en: "Reading" },
  game: { pt: "Jogo", en: "Game" },
  asset: { pt: "Asset 3D", en: "3D asset" },
};

const MODE_LABELS: Record<PreviewMode, { pt: string; en: string }> = {
  illustrative: { pt: "Representação própria", en: "DevDocX representation" },
  "usage-example": { pt: "Exemplo oficial", en: "Official example" },
  diagram: { pt: "Diagrama educativo", en: "Educational diagram" },
  reference: { pt: "Referência", en: "Reference" },
};

const CATEGORY_KIND: Record<string, PreviewKind> = {
  "development/ide": "app",
  "development/terminal": "cli",
  "development/cli": "cli",
  "development/languages": "framework",
  "development/frameworks": "framework",
  "development/runtimes": "framework",
  "development/packages": "app",
  "development/git": "app",
  "development/testing": "cli",
  "development/databases": "app",
  "development/api": "framework",
  "development/devops": "cli",
  "development/cloud": "app",
  "development/monitoring": "app",
  "development/desktop": "framework",
  "development/mobile": "framework",
  "development/gamedev": "game",
  "ai/chat": "app",
  "ai/agents": "cli",
  "ai/local": "app",
  "ai/providers": "framework",
  "ai/prompts": "prompt",
  "ai/generation": "video",
  "ai/research": "book",
  "ai/evaluation": "framework",
  "ai/security": "security",
  "design/components": "component",
  "design/inspiration": "website",
  "design/prototyping": "app",
  "design/animation": "effect",
  "design/effects": "effect",
  "design/design-systems": "component",
  "design/icons": "component",
  "design/typography": "font",
  "design/colors": "palette",
  "design/frontend": "framework",
  "integrations/vscode": "component",
  "integrations/jetbrains": "component",
  "integrations/browser": "component",
  "integrations/skills": "skill",
  "integrations/mcp": "mcp",
  "integrations/plugins": "skill",
  "tools/system": "app",
  "tools/files": "app",
  "tools/conversion": "cli",
  "tools/privacy": "security",
  "tools/productivity": "app",
  "tools/text": "app",
  "tools/media": "video",
  "tools/education": "book",
  "tools/collaboration": "app",
  "quality/performance": "app",
  "quality/accessibility": "app",
  "quality/docs": "book",
};

const TAG_KIND: [RegExp, PreviewKind][] = [
  [/shader|particles|3d|webgl|canvas|orb|fluid|physics/, "effect"],
  [/font|typography|serif|typeface/, "font"],
  [/palette|colour|color|gradient/, "palette"],
  [/mcp/, "mcp"],
  [/skill/, "skill"],
  [/prompt/, "prompt"],
  [/security|pentest|malware|forensic|privacy/, "security"],
  [/video|animation|motion|lottie/, "video"],
  [/game|gameplay/, "game"],
];

function kindFor(resource: Resource): PreviewKind {
  if (resource.useClass === "threat-analysis" || resource.category.startsWith("security/")) {
    return "security";
  }
  // A 3D/texture/audio pack is an asset before it is a game tool: its honest
  // preview is the material itself, not a mock game interface.
  if (resource.tags.some((tag) => ["asset", "assets", "hdri", "textures", "sprites", "3d-model"].includes(tag))) {
    return "asset";
  }
  if (resource.category.startsWith("research/") || resource.category.startsWith("knowledge/")) {
    return "book";
  }
  const byCategory = CATEGORY_KIND[resource.category];
  if (byCategory) return byCategory;
  for (const [pattern, kind] of TAG_KIND) {
    if (resource.tags.some((tag) => pattern.test(tag))) return kind;
  }
  if (resource.install && resource.install.length > 0) return "cli";
  if (resource.platforms.includes("web")) return "website";
  return "app";
}

function modeFor(kind: PreviewKind, resource: Resource): PreviewMode {
  if (kind === "security" || kind === "skill" || kind === "mcp") return "diagram";
  if (kind === "book") return "reference";
  if ((kind === "cli" || kind === "framework") && resource.install?.length) return "usage-example";
  return "illustrative";
}

function aspectFor(kind: PreviewKind): PreviewAspect {
  if (kind === "video" || kind === "website" || kind === "game") return "16/9";
  if (kind === "font" || kind === "palette" || kind === "component") return "4/3";
  if (kind === "app" || kind === "framework" || kind === "cli" || kind === "effect") return "16/9";
  return "4/3";
}

export function previewFor(resource: Resource, locale: "pt" | "en" = "pt"): PreviewSpec {
  const kind = kindFor(resource);
  const mode = modeFor(kind, resource);
  return {
    kind,
    mode,
    aspect: aspectFor(kind),
    label: `${KIND_LABELS[kind][locale]} · ${MODE_LABELS[mode][locale]}`,
    interactive: kind === "effect" || kind === "component",
    cost: kind === "effect" ? "css" : kind === "game" || kind === "asset" ? "svg" : "none",
    fallback: "static",
    attribution:
      mode === "usage-example"
        ? "The command shown comes from the vendor's official documentation. The frame is DevDocX's own."
        : mode === "diagram"
          ? "DevDocX diagram with synthetic data. It describes the concept; it is not the product's interface."
          : mode === "reference"
            ? "DevDocX cover and index. The work itself belongs to its author; the official link is the source."
            : "DevDocX drawing built from the entry's category and declared attributes. It is not a screenshot of the product.",
    checkedAt: resource.verifiedAt,
    availability: resource.verification === "needs-review" ? "needs-review" : "available",
  };
}

export function previewKindLabel(kind: PreviewKind, locale: "pt" | "en"): string {
  return KIND_LABELS[kind][locale];
}

export function previewModeLabel(mode: PreviewMode, locale: "pt" | "en"): string {
  return MODE_LABELS[mode][locale];
}

/** Used by the coverage page and tests: one row per kind. */
export function previewKindCounts(resources: Resource[]): Record<PreviewKind, number> {
  const counts = Object.fromEntries(PREVIEW_KINDS.map((kind) => [kind, 0])) as Record<PreviewKind, number>;
  for (const resource of resources) counts[kindFor(resource)] += 1;
  return counts;
}
