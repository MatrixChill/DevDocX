"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, GitCompare, Trash2, X } from "lucide-react";
import { useFavorites } from "@/components/favorite-button";
import type { PublicResource } from "@/lib/public";
import { categoryName } from "@/lib/taxonomy";
import { PRICING_LABELS, PRICING_LABELS_EN } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

export function FavoritesClient() {
  const { locale } = useI18n();
  const en = locale === "en";
  const { favorites, ready, toggle } = useFavorites();
  const [items, setItems] = useState<PublicResource[]>([]);

  useEffect(() => {
    if (!ready || favorites.length === 0) return;
    const controller = new AbortController();
    const query = favorites.map((s) => `slug=${encodeURIComponent(s)}`).join("&");
    fetch(`/api/resources?${query}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((data: { items: PublicResource[] }) => setItems(data.items))
      .catch(() => {});
    return () => controller.abort();
  }, [favorites, ready]);

  function exportJson() {
    const blob = new Blob(
      [JSON.stringify({ generatedBy: "DevDocX", items: shown.map((i) => ({ name: i.name, url: i.url, category: i.category })) }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "devdocx-favorites.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function clearAll() {
    for (const slug of favorites) toggle(slug);
  }

  if (!ready) {
    return <div className="mt-6 h-32 rounded-lg border border-dashed border-line-strong" aria-busy="true" />;
  }

  const shown = favorites.length > 0 ? items : [];

  if (favorites.length === 0) {
    return (
      <div className="mt-6 rounded-lg border border-dashed border-line-strong px-5 py-14 text-center">
        <p className="text-[calc(13px*var(--ts))] text-fg-muted">{en ? "You have not saved any resource yet." : "Ainda não guardaste nenhum recurso."}</p>
        <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-faint">
          {en ? "Use the bookmark icon on any entry or list to start." : "Usa o ícone de marcador em qualquer ficha ou lista para começar."}
        </p>
        <Link href="/explore" className="mt-4 inline-block rounded-md border border-line px-3 py-1.5 text-[calc(12px*var(--ts))] hover:border-line-strong">
          {en ? "Explore" : "Explorar"}
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[calc(12px*var(--ts))] text-fg-faint">{en ? `${shown.length} saved` : `${shown.length} guardados`}</span>
        <button onClick={exportJson} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg">
          <Download size={12} /> {en ? "export JSON" : "exportar JSON"}
        </button>
        <Link
          href={`/compare?items=${favorites.slice(0, 4).join(",")}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
        >
          <GitCompare size={12} /> {en ? "compare first 4" : "comparar primeiros 4"}
        </Link>
        <button onClick={clearAll} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-danger">
          <Trash2 size={12} /> {en ? "clear all" : "limpar tudo"}
        </button>
      </div>

      <ul className="mt-4 divide-y divide-line rounded-lg border border-line">
        {shown.map((item) => (
          <li key={item.slug} className="flex items-start gap-3 px-3 py-3">
            <div className="min-w-0 flex-1">
              <Link href={`/resources/${item.slug}`} className="text-[calc(13px*var(--ts))] font-medium hover:text-accent">
                {item.name}
              </Link>
              <p className="mt-0.5 line-clamp-2 text-[calc(12px*var(--ts))] text-fg-muted">{en ? item.summaryEn : item.summary}</p>
              <p className="mt-1 font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-wide text-fg-faint">
                {categoryName(item.category, en ? "en" : "pt")} · {(en ? PRICING_LABELS_EN : PRICING_LABELS)[item.pricing as never] ?? item.pricing}
              </p>
            </div>
            <button
              onClick={() => toggle(item.slug)}
              aria-label={`${en ? "Remove" : "Remover"} ${item.name}`}
              className="mt-1 text-fg-faint hover:text-danger"
            >
              <X size={13} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
