import type { MetadataRoute } from "next";
import { RESOURCES } from "@/lib/catalog";
import { VISUAL_STYLES } from "@/lib/styles";
import { EFFECT_ENTRIES } from "@/lib/effect-atlas";
import { PACKS } from "@/lib/packs";
import { TRAILS } from "@/lib/trails";
import { CATEGORIES } from "@/lib/taxonomy";
import { PROMPTS } from "@/lib/prompts";
import { LIBRARY_ITEMS } from "@/lib/library";
import { LIBRARY_SOURCES } from "@/lib/library-sources";

const BASE = "https://devdocx-web.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/explore",
    "/design",
    "/design/components",
    "/design/recipes",
    "/nexus",
    "/effects",
    "/vision",
    "/workspace",
    "/tutorials",
    "/collections",
    "/library/inspiration",
    "/library/source",
    "/library/coverage",
    "/assistant",
    "/skills",
    "/prompts",
    "/prompts/studio",
    "/glossary",
    "/start",
    "/settings",
    "/packs",
    "/compare",
    "/free",
    "/lab",
    "/mixer",
    "/security",
    "/security/lab",
    "/security/research",
    "/security/knowledge",
    "/toolbox",
    "/stacks",
    "/environment",
    "/feed",
    "/packages",
    "/open-source",
    "/challenges",
    "/career",
    "/documentation",
    "/assistant",
    "/favorites",
    "/docs",
    "/docs/catalog",
    "/docs/sources",
    "/docs/architecture",
    "/docs/ai",
    "/docs/limitations",
  ].map((route) => ({
    url: `${BASE}${route}`,
    lastModified: new Date("2026-12-03"),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  const categories = CATEGORIES.map((c) => ({
    url: `${BASE}/explore?category=${encodeURIComponent(c.slug)}`,
    lastModified: new Date("2026-12-03"),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const resources = RESOURCES.map((r) => ({
    url: `${BASE}/resources/${r.slug}`,
    lastModified: new Date(r.verifiedAt !== "—" ? r.verifiedAt : "2026-12-03"),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const effects = EFFECT_ENTRIES.map((effect) => ({
    url: `${BASE}/effects/${effect.id}`,
    lastModified: new Date("2026-12-04"),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const styles = VISUAL_STYLES.map((s) => ({
    url: `${BASE}/design/${s.id}`,
    lastModified: new Date("2026-12-03"),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const packs = PACKS.map((p) => ({
    url: `${BASE}/packs/${p.slug}`,
    lastModified: new Date("2026-12-03"),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  const trails = TRAILS.map((t) => ({
    url: `${BASE}/tutorials/${t.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const prompts = PROMPTS.map((prompt) => ({
    url: `${BASE}/prompts/${prompt.slug}`,
    lastModified: new Date("2026-12-03"),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const librarySources = LIBRARY_SOURCES.map((source) => ({
    url: `${BASE}/library/source/${source.key}`,
    lastModified: new Date("2026-12-07"),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const libraryItems = LIBRARY_ITEMS.map((item) => ({
    url: `${BASE}/library/item/${item.id}`,
    lastModified: new Date("2026-12-07"),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [...staticRoutes, ...categories, ...styles, ...effects, ...packs, ...trails, ...prompts, ...librarySources, ...libraryItems, ...resources];
}
