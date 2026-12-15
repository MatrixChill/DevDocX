"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, MessageSquare, Search } from "lucide-react";
import type { NexusEdge, NexusLens, NexusNode } from "@/lib/nexus";
import { useI18n } from "@/lib/i18n";

type LensData = NexusLens & { nodes: NexusNode[]; edges: NexusEdge[] };

const COPY = {
  pt: {
    title: "Explorador em texto",
    intro:
      "As mesmas ligações do mapa, em lista: trilhas em que a ferramenta aparece, prompts que a declaram como ferramenta e alternativas da mesma categoria.",
    searchLabel: "Procurar no Nexus",
    search: "Procurar ferramenta",
    allAreas: "Todas as áreas",
    entries: (visible: number, total: number, relations: number) =>
      `${visible} de ${total} entradas · ${relations} relações`,
    open: (name: string) => `Abrir ficha de ${name}`,
    trails: "trilhas",
    prompts: "prompts",
    alternatives: "alternativas",
    empty: (query: string) =>
      `Nada corresponde a “${query}” nesta lente. Limpa a procura ou muda de lente — o Nexus não inventa entradas para preencher a lista.`,
  },
  en: {
    title: "Text explorer",
    intro:
      "The same links as the map, in a list: trails the tool appears in, prompts that declare it as a tool and alternatives in the same category.",
    searchLabel: "Search Nexus",
    search: "Search tools",
    allAreas: "All areas",
    entries: (visible: number, total: number, relations: number) =>
      `${visible} of ${total} entries · ${relations} relations`,
    open: (name: string) => `Open the ${name} record`,
    trails: "trails",
    prompts: "prompts",
    alternatives: "alternatives",
    empty: (query: string) =>
      `Nothing matches “${query}” in this lens. Clear the search or change lens — Nexus does not invent entries to fill the list.`,
  },
} as const;

/**
 * Text access to the same relations the graph draws. Every entry is a real
 * catalogue row; trails and prompts come from the data, and alternatives are
 * the catalogue's own ranking. Nothing is inferred here.
 */
export function NexusExplorer({ lenses }: { lenses: LensData[] }) {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const [lensId, setLensId] = useState(lenses[0]?.id ?? "all");
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");

  const lens = lenses.find((item) => item.id === lensId) ?? lenses[0];
  const nodes = useMemo(() => lens?.nodes ?? [], [lens]);
  const groups = useMemo(() => [...new Set(nodes.map((node) => node.group))], [nodes]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return nodes.filter((node) => {
      if (group !== "all" && node.group !== group) return false;
      if (!term) return true;
      return `${node.name} ${node.summary} ${node.summaryEn} ${node.group} ${node.groupEn}`.toLowerCase().includes(term);
    });
  }, [nodes, query, group]);

  return (
    <section aria-labelledby="explorer-title" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="explorer-title" className="kicker">
            {copy.title}
          </h2>
          <p className="mt-1 max-w-[62ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
        </div>
        <label className="flex h-9 items-center gap-2 rounded-md border border-line bg-surface px-2.5">
          <Search size={13} className="text-fg-faint" />
          <span className="sr-only">{copy.searchLabel}</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.search}
            className="w-[190px] bg-transparent text-[calc(12px*var(--ts))] outline-none placeholder:text-fg-faint"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {lenses.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setLensId(item.id);
              setGroup("all");
            }}
            aria-pressed={item.id === lensId}
            className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
              item.id === lensId
                ? "border-accent/50 bg-accent/10 text-accent"
                : "border-line text-fg-muted hover:text-fg"
            }`}
          >
            {locale === "en" ? item.labelEn : item.label}
          </button>
        ))}
      </div>

      {groups.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setGroup("all")}
            aria-pressed={group === "all"}
            className={`rounded-full border px-2 py-0.5 text-[calc(12px*var(--ts))] ${
              group === "all" ? "border-line-strong text-fg" : "border-line text-fg-faint hover:text-fg"
            }`}
          >
            {copy.allAreas}
          </button>
          {groups.map((item) => {
            const node = nodes.find((entry) => entry.group === item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => setGroup(item)}
                aria-pressed={group === item}
                className={`rounded-full border px-2 py-0.5 text-[calc(12px*var(--ts))] ${
                  group === item ? "border-line-strong text-fg" : "border-line text-fg-faint hover:text-fg"
                }`}
              >
                {locale === "en" ? node?.groupEn ?? item : item}
              </button>
            );
          })}
        </div>
      )}

      <p className="font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
        {copy.entries(visible.length, nodes.length, lens?.edges.length ?? 0)}
      </p>

      <ul className="grid gap-2 sm:grid-cols-2">
        {visible.map((node) => (
          <li key={node.slug} className="surface-card rounded-lg p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link
                  href={node.href}
                  className="text-[calc(13px*var(--ts))] font-semibold underline-offset-2 hover:text-accent hover:underline"
                >
                  {node.name}
                </Link>
                <p className="mt-0.5 font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                  {locale === "en" ? node.groupEn : node.group}
                </p>
              </div>
              <Link href={node.href} aria-label={copy.open(node.name)} className="text-fg-faint hover:text-accent">
                <ArrowUpRight size={13} />
              </Link>
            </div>
            <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {locale === "en" ? node.summaryEn : node.summary}
            </p>

            {node.trails.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[calc(11.5px*var(--ts))] text-fg-faint">
                  <BookOpen size={10} /> {copy.trails}
                </span>
                {node.trails.map((trail) => (
                  <Link
                    key={trail.slug}
                    href={`/trails/${trail.slug}`}
                    className="rounded-full border border-line px-1.5 py-0.5 text-[calc(11.5px*var(--ts))] text-fg-muted hover:text-fg"
                  >
                    {locale === "en" ? trail.titleEn : trail.title}
                  </Link>
                ))}
              </div>
            )}

            {node.prompts.length > 0 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[calc(11.5px*var(--ts))] text-fg-faint">
                  <MessageSquare size={10} /> {copy.prompts}
                </span>
                {node.prompts.map((prompt) => (
                  <Link
                    key={prompt.slug}
                    href={`/prompts/${prompt.slug}`}
                    className="rounded-full border border-line px-1.5 py-0.5 text-[calc(11.5px*var(--ts))] text-fg-muted hover:text-fg"
                  >
                    {locale === "en" ? prompt.titleEn : prompt.title}
                  </Link>
                ))}
              </div>
            )}

            {node.alternatives.length > 0 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[calc(11.5px*var(--ts))] text-fg-faint">{copy.alternatives}</span>
                {node.alternatives.slice(0, 3).map((alternative) => (
                  <Link
                    key={alternative.slug}
                    href={`/resources/${alternative.slug}`}
                    className="text-[calc(12px*var(--ts))] text-fg-muted underline underline-offset-2 hover:text-fg"
                  >
                    {alternative.name}
                  </Link>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>

      {visible.length === 0 && (
        <p className="rounded-lg border border-dashed border-line p-4 text-[calc(12px*var(--ts))] text-fg-muted">
          {copy.empty(query)}
        </p>
      )}
    </section>
  );
}
