import { RESOURCE_BY_SLUG, alternativesFor } from "./catalog";
import { TRAILS } from "./trails";
import { PROMPTS } from "./prompts";
import { TRAIL_EN } from "./trails-en";
import { PROMPT_EN } from "./prompts-en";
import type { BrandKey } from "./brand-icons";

export type NexusMark = BrandKey | "editor";

export type NexusNode = {
  slug: string;
  name: string;
  summary: string;
  summaryEn: string;
  href: string;
  mark: NexusMark;
  /** Human label for the taxonomy group, e.g. "Desenvolvimento". */
  group: string;
  groupEn: string;
  /** Trails in which this resource appears. Facts from lib/trails.ts. */
  trails: { slug: string; title: string; titleEn: string }[];
  /** Prompts whose declared tools include this resource, from lib/prompts.ts. */
  prompts: { slug: string; title: string; titleEn: string }[];
  /** Same-category entries, ranked by the catalogue, never invented. */
  alternatives: { slug: string; name: string }[];
};

export type NexusEdge = {
  a: number;
  b: number;
  label: string;
  labelEn: string;
  kind: "trilha" | "categoria";
};

export type NexusLensId = "all" | "frontend" | "dotnet" | "ai" | "beginner" | "design";

export type NexusLens = {
  id: NexusLensId;
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
};

type Pick = { slug: string; mark: NexusMark };

/**
 * The hero nodes are a fixed, small selection of catalogue entries. Every slug
 * must resolve: a missing entry is dropped rather than rendered as a guess.
 * Brands are used to identify the tool, never to imply a partnership.
 */
const PICKS: Record<NexusLensId, Pick[]> = {
  all: [
    { slug: "visual-studio-code", mark: "editor" },
    { slug: "react", mark: "react" },
    { slug: "github", mark: "github" },
    { slug: "python", mark: "python" },
    { slug: "claude-code", mark: "claude" },
    { slug: "unity", mark: "unity" },
    { slug: "figma", mark: "figma" },
    { slug: "three-js", mark: "threejs" },
  ],
  frontend: [
    { slug: "typescript", mark: "typescript" },
    { slug: "react", mark: "react" },
    { slug: "next-js", mark: "editor" },
    { slug: "vite", mark: "editor" },
    { slug: "tailwind-css", mark: "editor" },
    { slug: "motion", mark: "editor" },
    { slug: "github", mark: "github" },
  ],
  dotnet: [
    { slug: "net-sdk", mark: "editor" },
    { slug: "visual-studio", mark: "editor" },
    { slug: "asp-net-core", mark: "editor" },
    { slug: "sqlite", mark: "editor" },
    { slug: "visual-studio-code", mark: "editor" },
    { slug: "github", mark: "github" },
  ],
  ai: [
    { slug: "claude-code", mark: "claude" },
    { slug: "openai", mark: "editor" },
    { slug: "mcp-memory-server", mark: "editor" },
    { slug: "mcp-filesystem-server", mark: "editor" },
    { slug: "python", mark: "python" },
    { slug: "github", mark: "github" },
  ],
  beginner: [
    { slug: "visual-studio-code", mark: "editor" },
    { slug: "github", mark: "github" },
    { slug: "python", mark: "python" },
    { slug: "react", mark: "react" },
    { slug: "figma", mark: "figma" },
    { slug: "visual-studio", mark: "editor" },
  ],
  design: [
    { slug: "figma", mark: "figma" },
    { slug: "three-js", mark: "threejs" },
    { slug: "blender", mark: "editor" },
    { slug: "motion", mark: "editor" },
    { slug: "magic-ui", mark: "editor" },
    { slug: "aceternity-ui", mark: "editor" },
  ],
};

export const NEXUS_LENSES: NexusLens[] = [
  { id: "all", label: "Tudo", labelEn: "Everything", description: "Uma entrada por área do catálogo.", descriptionEn: "One entry per catalogue area." },
  { id: "frontend", label: "Frontend", labelEn: "Frontend", description: "React, TypeScript, build e movimento.", descriptionEn: "React, TypeScript, build tooling and motion." },
  { id: "dotnet", label: "C#", labelEn: "C#", description: "SDK, IDE, ASP.NET e dados.", descriptionEn: "SDK, IDE, ASP.NET and data." },
  { id: "ai", label: "IA", labelEn: "AI", description: "Agentes, modelos, MCP e contexto.", descriptionEn: "Agents, models, MCP and context." },
  { id: "beginner", label: "Iniciante", labelEn: "Beginner", description: "As primeiras ferramentas de quem começa.", descriptionEn: "The first tools for someone starting out." },
  { id: "design", label: "Design", labelEn: "Design", description: "Interfaces, 3D, motion e componentes.", descriptionEn: "Interfaces, 3D, motion and components." },
];

const GROUP_LABELS: Record<string, string> = {
  development: "Desenvolvimento",
  design: "Design",
  ai: "Inteligência artificial",
  productivity: "Produtividade",
  infrastructure: "Infraestrutura",
};

const GROUP_LABELS_EN: Record<string, string> = {
  development: "Development",
  design: "Design",
  ai: "Artificial intelligence",
  productivity: "Productivity",
  infrastructure: "Infrastructure",
};

function nodesFor(lens: NexusLensId): NexusNode[] {
  const nodes: NexusNode[] = [];
  for (const pick of PICKS[lens]) {
    const resource = RESOURCE_BY_SLUG.get(pick.slug);
    if (!resource) continue;
    nodes.push({
      slug: resource.slug,
      name: resource.name,
      summary: resource.summary,
      summaryEn: resource.summaryEn,
      href: `/resources/${resource.slug}`,
      mark: pick.mark,
      group: GROUP_LABELS[resource.category.split("/")[0] ?? ""] ?? "Catálogo",
      groupEn: GROUP_LABELS_EN[resource.category.split("/")[0] ?? ""] ?? "Catalogue",
      trails: TRAILS.filter((trail) => trail.steps.some((step) => step.resources.includes(resource.slug))).map(
        (trail) => ({ slug: trail.slug, title: trail.title, titleEn: TRAIL_EN[trail.slug]?.title ?? trail.title }),
      ),
      prompts: PROMPTS.filter((prompt) => prompt.tools.some((tool) => tool.slug === resource.slug))
        .slice(0, 3)
        .map((prompt) => ({ slug: prompt.slug, title: prompt.title, titleEn: PROMPT_EN[prompt.slug]?.title ?? prompt.title })),
      alternatives: alternativesFor(resource.slug, 3).map((alternative) => ({
        slug: alternative.slug,
        name: alternative.name,
      })),
    });
  }
  return nodes;
}

function edgesFor(nodes: NexusNode[]): NexusEdge[] {
  const edges: NexusEdge[] = [];
  const seen = new Set<string>();
  const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

  // Edges only where the curated data already links the two entries: they share
  // an ordered trail. No "compatible" claim is invented for the picture.
  for (const trail of TRAILS) {
    const order: number[] = [];
    for (const step of trail.steps) {
      for (const slug of step.resources) {
        const index = nodes.findIndex((node) => node.slug === slug);
        if (index >= 0 && !order.includes(index)) order.push(index);
      }
    }
    for (let i = 0; i < order.length - 1; i++) {
      const a = order[i];
      const b = order[i + 1];
      if (a === undefined || b === undefined) continue;
      const id = key(a, b);
      if (seen.has(id)) continue;
      seen.add(id);
      edges.push({ a, b, label: trail.title, labelEn: TRAIL_EN[trail.slug]?.title ?? trail.title, kind: "trilha" });
    }
  }

  // A weaker, still factual relation: same catalogue category.
  for (let a = 0; a < nodes.length; a++) {
    for (let b = a + 1; b < nodes.length && edges.length < 12; b++) {
      const nodeA = nodes[a];
      const nodeB = nodes[b];
      if (!nodeA || !nodeB) continue;
      const id = key(a, b);
      if (seen.has(id)) continue;
      const categoryA = RESOURCE_BY_SLUG.get(nodeA.slug)?.category.split("/")[0];
      const categoryB = RESOURCE_BY_SLUG.get(nodeB.slug)?.category.split("/")[0];
      if (categoryA && categoryA === categoryB) {
        seen.add(id);
        edges.push({ a, b, label: "Mesma área do catálogo", labelEn: "Same catalogue area", kind: "categoria" });
      }
    }
  }

  return edges;
}

export function buildNexus(lens: NexusLensId = "all"): { nodes: NexusNode[]; edges: NexusEdge[] } {
  const nodes = nodesFor(lens);
  return { nodes, edges: edgesFor(nodes) };
}

/** Every lens, precomputed on the server for the client switcher. */
export function buildNexusLenses(): (NexusLens & { nodes: NexusNode[]; edges: NexusEdge[] })[] {
  return NEXUS_LENSES.map((lens) => ({ ...lens, ...buildNexus(lens.id) }));
}
