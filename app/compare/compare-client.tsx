"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Link2, Plus, X } from "lucide-react";
import type { PublicResource } from "@/lib/public";
import { categoryName } from "@/lib/taxonomy";
import { PRICING_LABELS, PRICING_LABELS_EN, LICENSE_LABELS, LICENSE_LABELS_EN } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { ResourceMark } from "@/components/resource-mark";

const MAX = 4;

export function CompareClient() {
  const { locale } = useI18n();
  const en = locale === "en";
  const params = useSearchParams();
  const initial = useMemo(() => (params.get("items") ?? "").split(",").filter(Boolean).slice(0, MAX), [params]);
  const [slugs, setSlugs] = useState<string[]>(initial);
  const [items, setItems] = useState<PublicResource[]>([]);
  const [q, setQ] = useState("");
  const [suggestions, setSuggestions] = useState<PublicResource[]>([]);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (slugs.length === 0) return;
    const controller = new AbortController();
    const query = slugs.map((s) => `slug=${encodeURIComponent(s)}`).join("&");
    fetch(`/api/resources?${query}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((data: { items: PublicResource[] }) => setItems(data.items))
      .catch(() => {});
    return () => controller.abort();
  }, [slugs]);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}&limit=6`, { signal: controller.signal })
        .then((r) => r.json())
        .then((data: { items: PublicResource[] }) => setSuggestions(data.items))
        .catch(() => {});
    }, 140);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  function add(slug: string) {
    if (slugs.includes(slug) || slugs.length >= MAX) return;
    setSlugs([...slugs, slug]);
    setQ("");
    setSuggestions([]);
    inputRef.current?.focus();
  }

  function remove(slug: string) {
    setSlugs(slugs.filter((s) => s !== slug));
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/compare?items=${slugs.join(",")}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  const shownItems = slugs.length > 0 ? items : [];
  const shownSuggestions = q.trim().length >= 2 ? suggestions : [];

  const rows: { label: string; render: (r: PublicResource) => React.ReactNode }[] = [
    { label: en ? "Category" : "Categoria", render: (r) => categoryName(r.category, en ? "en" : "pt") },
    {
      label: en ? "Price" : "Preço",
      render: (r) => (en ? PRICING_LABELS_EN : PRICING_LABELS)[r.pricing as never] ?? r.pricing,
    },
    { label: en ? "Licence" : "Licença", render: (r) => (r.licenseGroup === "open" ? r.license.toUpperCase() : r.license) },
    {
      label: en ? "Model" : "Modelo",
      render: (r) => (en ? LICENSE_LABELS_EN : LICENSE_LABELS)[r.licenseGroup as never] ?? r.licenseGroup,
    },
    { label: en ? "Platforms" : "Plataformas", render: (r) => r.platforms.join(", ") },
    {
      label: en ? "Verification" : "Verificação",
      render: (r) => (
        <span className={r.verification === "link-verified" ? "text-ok" : "text-fg-faint"}>
          {r.verification === "link-verified" ? (en ? "link checked" : "link verificado") : r.verification === "needs-review" ? (en ? "under review" : "em revisão") : (en ? "discovered" : "descoberto")}
        </span>
      ),
    },
    {
      label: en ? "Official" : "Oficial",
      render: (r) => (
        <a href={r.url} target="_blank" rel="noreferrer noopener" className="text-accent hover:underline">
          {en ? "open site" : "abrir site"}
        </a>
      ),
    },
  ];

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        {shownItems.map((item) => (
          <span key={item.slug} className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1 text-[calc(12px*var(--ts))]">
            {item.name}
            <button onClick={() => remove(item.slug)} aria-label={`Remover ${item.name}`} className="text-fg-faint hover:text-danger">
              <X size={11} />
            </button>
          </span>
        ))}
        {slugs.length < MAX && (
          <div className="relative">
            <div className="flex items-center gap-1.5 rounded-md border border-line bg-surface px-2">
              <Plus size={12} className="text-fg-faint" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Adicionar recurso…"
                aria-label="Adicionar recurso à comparação"
                className="h-8 w-[180px] bg-transparent text-[calc(12px*var(--ts))] outline-none placeholder:text-fg-faint"
              />
            </div>
            {shownSuggestions.length > 0 && (
              <div className="absolute left-0 top-9 z-20 w-[300px] rounded-md border border-line bg-surface p-1 shadow-xl">
                {shownSuggestions.map((s) => (
                  <button
                    key={s.slug}
                    onClick={() => add(s.slug)}
                    className="flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-[calc(12px*var(--ts))] text-fg-muted hover:bg-surface-2 hover:text-fg"
                  >
                    <span className="flex min-w-0 items-center gap-1.5 truncate">
                      <ResourceMark slug={`compare-${s.slug}`} name={s.name} size={20} />
                      <span className="truncate">{s.name}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[calc(11px*var(--ts))] uppercase text-fg-faint">{s.pricing}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {slugs.length > 1 && (
          <button
            onClick={share}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted hover:border-line-strong hover:text-fg"
          >
            {copied ? <Check size={12} className="text-ok" /> : <Link2 size={12} />}
            {copied ? "link copiado" : "partilhar"}
          </button>
        )}
      </div>

      {shownItems.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-line-strong px-5 py-12 text-center">
          <p className="text-[calc(13px*var(--ts))] text-fg-muted">
            {en ? "Add the first resource above, or open an entry and use “compare”." : "Adiciona o primeiro recurso acima, ou abre uma ficha e usa “comparar”."}
          </p>
          <Link href="/explore" className="mt-3 inline-block text-[calc(12px*var(--ts))] text-accent hover:underline">
            {en ? "Explore the catalogue" : "Explorar o catálogo"} →
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[620px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-2/60">
                <th className="w-[140px] px-3 py-2.5 text-[calc(12px*var(--ts))] font-medium uppercase tracking-[0.12em] text-fg-faint">
                  {en ? "Attribute" : "Atributo"}
                </th>
                {shownItems.map((item) => (
                  <th key={item.slug} className="px-3 py-2.5 align-top">
                    <Link href={`/resources/${item.slug}`} className="inline-flex items-center gap-1.5 text-[calc(13px*var(--ts))] font-semibold hover:text-accent">
                      <ResourceMark slug={`compare-${item.slug}`} name={item.name} size={22} />
                      <span>{item.name}</span>
                    </Link>
                    <p className="mt-1 line-clamp-2 text-[calc(12px*var(--ts))] font-normal leading-relaxed text-fg-faint">{en ? item.summaryEn : item.summary}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-line last:border-0">
                  <th className="px-3 py-2.5 align-top text-[calc(12px*var(--ts))] font-normal text-fg-faint">{row.label}</th>
                  {shownItems.map((item) => (
                    <td key={item.slug} className="px-3 py-2.5 align-top text-[calc(12px*var(--ts))] text-fg">
                      {row.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-3 text-[calc(12px*var(--ts))] text-fg-faint">
        {en
          ? "Unknown fields are left blank rather than inferred. Price and licence are independent axes."
          : "Campos desconhecidos não são preenchidos por inferência. Preço e licença são eixos independentes."}
      </p>
    </div>
  );
}
