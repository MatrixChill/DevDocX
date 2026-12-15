"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Check, History, Rss, Sparkles } from "lucide-react";
import { SavedButton } from "@/components/saved-button";
import { useI18n } from "@/lib/i18n";
import { feedDomainLabel, feedFreshness } from "@/lib/ecosystem-036";
import type { FeedDomain, FeedItem, FeedSource } from "@/lib/data/ecosystem-036";

const FOLLOW_KEY = "ddx-feed-follow-v1";

export function FeedExplorer({ items, sources }: { items: FeedItem[]; sources: FeedSource[] }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const [domain, setDomain] = useState<FeedDomain | "all">("all");
  const [onlyFollowed, setOnlyFollowed] = useState(false);
  const [followed, setFollowed] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Read after the first paint so the server HTML and the hydrated markup
    // start from the same empty list.
    const frame = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(FOLLOW_KEY);
        const parsed = raw ? (JSON.parse(raw) as unknown) : [];
        if (Array.isArray(parsed)) setFollowed(parsed.filter((value): value is string => typeof value === "string").slice(0, 40));
      } catch {
        /* storage unavailable */
      }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function toggleFollow(id: string) {
    const next = followed.includes(id) ? followed.filter((entry) => entry !== id) : [...followed, id];
    setFollowed(next);
    try {
      localStorage.setItem(FOLLOW_KEY, JSON.stringify(next));
    } catch {
      /* private mode */
    }
  }

  const domains = useMemo(() => {
    const present = new Set(items.map((item) => item.domain));
    return [...present].sort();
  }, [items]);

  const visible = useMemo(() => {
    return items
      .filter((item) => domain === "all" || item.domain === domain)
      .filter((item) => !onlyFollowed || followed.includes(item.sourceId))
      .slice()
      .sort((a, b) => b.published.localeCompare(a.published));
  }, [domain, followed, items, onlyFollowed]);

  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={en ? "Filter by domain" : "Filtrar por domínio"}>
          <button type="button" onClick={() => setDomain("all")} className={`badge ${domain === "all" ? "badge--accent" : ""}`} aria-pressed={domain === "all"}>
            {en ? "All domains" : "Todos os domínios"}
          </button>
          {domains.map((entry) => (
            <button key={entry} type="button" onClick={() => setDomain(entry)} className={`badge ${domain === entry ? "badge--accent" : ""}`} aria-pressed={domain === entry}>
              {feedDomainLabel(entry, locale)}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2">
          <label className="flex items-center gap-2 text-[calc(12px*var(--ts))] text-fg-muted">
            <input type="checkbox" checked={onlyFollowed} onChange={(event) => setOnlyFollowed(event.target.checked)} disabled={!ready} />
            {en ? "Only followed sources" : "Apenas fontes seguidas"}
          </label>
          <span className="text-[calc(11px*var(--ts))] text-fg-faint">
            {followed.length} {en ? "followed" : "seguidas"} · {visible.length} {en ? "items" : "itens"}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 text-[calc(11px*var(--ts))] text-fg-faint">
            <History size={12} /> {en ? "Snapshot 2026-12-10" : "Instantâneo de 2026-12-10"}
          </span>
        </div>

        {visible.length === 0 ? (
          <section className="mt-4 rounded-xl border border-dashed border-line-strong p-8">
            <h2 className="text-[calc(17px*var(--ts))] font-semibold">{en ? "No item matches these filters." : "Nenhum item corresponde a estes filtros."}</h2>
            <p className="mt-2 max-w-[52ch] text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
              {onlyFollowed && followed.length === 0
                ? en ? "Follow a source on the right; nothing is followed by default." : "Segue uma fonte à direita; nada é seguido por predefinição."
                : en ? "Clear the domain or follow another approved source. No item was invented to fill the list." : "Limpa o domínio ou segue outra fonte aprovada. Nenhum item foi inventado para preencher a lista."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="library-cta" onClick={() => { setDomain("all"); setOnlyFollowed(false); }}>{en ? "Clear filters" : "Limpar filtros"}</button>
              <Link href="/explore" className="library-cta library-cta--ghost">{en ? "Search the catalogue" : "Pesquisar no catálogo"}</Link>
            </div>
          </section>
        ) : (
          <ul className="mt-4 space-y-3">
            {visible.map((item) => {
              const source = sources.find((entry) => entry.id === item.sourceId);
              const fresh = feedFreshness(item.published);
              return (
                <li key={item.id} id={item.id} className="scroll-mt-24 rounded-xl border border-line bg-surface p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`badge ${fresh === "recent" ? "badge--accent" : ""}`}>
                      {fresh === "recent" ? <Sparkles size={10} /> : <History size={10} />}
                      {fresh === "recent" ? (en ? "Recent" : "Recente") : (en ? "Historical" : "Histórico")}
                    </span>
                    <span className="badge">{feedDomainLabel(item.domain, locale)}</span>
                    <span className="font-mono text-[calc(11px*var(--ts))] text-fg-faint">{item.published}</span>
                    <SavedButton itemRef={`feed:${item.id}`} name={item.title} compact className="ml-auto" />
                  </div>
                  <h2 className="mt-2 text-[calc(16px*var(--ts))] font-semibold leading-snug">
                    <a href={item.url} target="_blank" rel="noreferrer noopener" className="hover:text-accent">
                      {item.title} <ArrowUpRight size={12} className="inline" />
                    </a>
                  </h2>
                  <p className="mt-1 text-[calc(11.5px*var(--ts))] text-fg-faint">
                    {source?.name ?? item.sourceId} · <a href={item.url} target="_blank" rel="noreferrer noopener" className="underline decoration-dotted hover:text-fg">{en ? "original link" : "ligação original"}</a>
                  </p>
                  <p className="mt-2 text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{en ? item.summaryEn : item.summaryPt}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <Link key={tag} href={`/explore?q=${encodeURIComponent(tag)}`} className="badge">
                        #{tag}
                      </Link>
                    ))}
                    <Link href={`/packages?q=${encodeURIComponent(item.tags[0] ?? "")}`} className="badge">{en ? "Find a package" : "Encontrar pacote"}</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <aside className="space-y-3">
        <section className="rounded-xl border border-line bg-surface p-4">
          <h2 className="kicker flex items-center gap-1.5"><Rss size={12} /> {en ? "Approved sources" : "Fontes aprovadas"}</h2>
          <p className="mt-1 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
            {en ? "A fixed allow-list. Following is local and never changes the server." : "Uma lista fixa. Seguir é local e nunca altera o servidor."}
          </p>
          <ul className="mt-3 space-y-2">
            {sources.map((source) => {
              const isFollowed = followed.includes(source.id);
              return (
                <li key={source.id} className="rounded-lg border border-line bg-bg p-2.5">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <a href={source.siteUrl} target="_blank" rel="noreferrer noopener" className="block truncate text-[calc(12px*var(--ts))] font-medium hover:text-accent">
                        {source.name}
                      </a>
                      <p className="mt-0.5 text-[calc(10.5px*var(--ts))] leading-snug text-fg-faint">{en ? source.summaryEn : source.summaryPt}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFollow(source.id)}
                      aria-pressed={isFollowed}
                      className={`shrink-0 rounded-md border px-2 py-1 text-[calc(10px*var(--ts))] ${isFollowed ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:border-line-strong"}`}
                    >
                      {isFollowed ? <Check size={10} /> : "+"} {isFollowed ? (en ? "following" : "segue") : (en ? "follow" : "seguir")}
                    </button>
                  </div>
                  <a href={source.feedUrl} target="_blank" rel="noreferrer noopener" className="mt-1 inline-flex items-center gap-1 text-[calc(10px*var(--ts))] text-fg-faint hover:text-fg">
                    RSS <ArrowUpRight size={9} />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="rounded-xl border border-line bg-surface p-4 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
          <h2 className="kicker">{en ? "How this page works" : "Como esta página funciona"}</h2>
          <p className="mt-2">
            {en
              ? "Items come from approved RSS and Atom feeds, read once on 2026-12-10. The summary is written by DevDocX. An old item is labelled historical, never presented as current news."
              : "Os itens vêm de feeds RSS e Atom aprovados, lidos uma vez em 2026-12-10. O resumo é escrito pelo DevDocX. Um item antigo é marcado como histórico, nunca apresentado como notícia atual."}
          </p>
          <p className="mt-2">
            {en ? "The app does not fetch an arbitrary URL. To refresh the snapshot, a maintainer runs the source check." : "A app não descarrega um URL arbitrário. Para atualizar o instantâneo, um maintainer corre a verificação de fontes."}
          </p>
        </section>
      </aside>
    </div>
  );
}
