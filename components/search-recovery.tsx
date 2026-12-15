import Link from "next/link";
import { ArrowRight, Compass, Search, Sparkles, Wand2 } from "lucide-react";
import type { SearchRecovery } from "@/lib/search-recovery";
import { assistantHref } from "@/lib/search-recovery";
import type { Locale } from "@/lib/i18n";

const KIND_ICON: Record<string, string> = {
  resource: "layers",
  library: "grid",
  category: "folder",
  trail: "compass",
  effect: "sparkles",
  prompt: "wand",
  goal: "target",
  style: "palette",
  query: "search",
};

function ItemIcon({ kind }: { kind: string }) {
  switch (KIND_ICON[kind]) {
    case "compass":
      return <Compass size={13} />;
    case "sparkles":
      return <Sparkles size={13} />;
    case "wand":
      return <Wand2 size={13} />;
    case "search":
      return <Search size={13} />;
    default:
      return <ArrowRight size={13} />;
  }
}

export function SearchRecoveryPanel({
  query,
  recovery,
  locale,
  relaxations = [],
}: {
  query: string;
  recovery: SearchRecovery;
  locale: Locale;
  relaxations?: { label: string; href: string; count: number }[];
}) {
  const en = locale === "en";

  return (
    <section className="py-6" aria-labelledby="search-recovery-title">
      <div className="rounded-2xl border border-line bg-surface/50 p-5 sm:p-6">
        <p className="kicker">{en ? "No exact match" : "Sem correspondência exata"}</p>
        <h2 id="search-recovery-title" className="display mt-2 text-[calc(24px*var(--ts))]">
          {recovery.honest
            ? en
              ? "We do not have a useful match for that yet."
              : "Ainda não temos uma correspondência útil para isso."
            : en
              ? "Here is the closest honest path."
              : "Aqui está o caminho mais próximo, sem inventar resultados."}
        </h2>
        <p className="mt-2 max-w-[72ch] text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
          {recovery.honest
            ? en
              ? "We would rather say so than show unrelated cards. Try a category below, remove a filter, or ask the local assistant to reformulate the question."
              : "Preferimos dizê-lo a mostrar cartões irrelevantes. Experimenta uma categoria abaixo, remove um filtro ou pede ao assistente local para reformular a pergunta."
            : en
              ? "None of these is presented as an exact result. Each group explains why it appears, and every item exists in the catalogue or in a verified local module."
              : "Nenhum destes é apresentado como resultado exato. Cada grupo explica porque aparece, e cada item existe no catálogo ou num módulo local verificado."}
        </p>

        {recovery.corrected && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-accent/25 bg-accent/5 p-3">
            <span className="text-[calc(12px*var(--ts))] text-fg-muted">
              {en ? "Did you mean" : "Querias dizer"}
            </span>
            <Link
              href={`/explore?q=${encodeURIComponent(recovery.corrected)}`}
              className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 font-mono text-[calc(12px*var(--ts))] text-accent hover:bg-accent/20"
            >
              {recovery.corrected}
            </Link>
            {recovery.correctedCount > 0 && (
              <span className="font-mono text-[calc(11px*var(--ts))] text-fg-faint">
                {en
                  ? `${recovery.correctedCount} entries contain it`
                  : `${recovery.correctedCount} entradas contêm o termo`}
              </span>
            )}
          </div>
        )}

        {recovery.reformulations.length > 0 && (
          <div className="mt-4">
            <p className="text-[calc(11px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Try a different wording" : "Experimenta outra formulação"}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {recovery.reformulations.map((reformulation) => (
                <Link
                  key={reformulation[locale]}
                  href={`/explore?q=${encodeURIComponent(reformulation[locale])}`}
                  className="rounded-full border border-line bg-surface px-2.5 py-1 text-[calc(11.5px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
                >
                  {reformulation[locale]}
                </Link>
              ))}
            </div>
          </div>
        )}

        {relaxations.length > 0 && (
          <div className="mt-4">
            <p className="text-[calc(11px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Filters that are narrowing the result" : "Filtros que estão a reduzir o resultado"}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {relaxations.map((relaxation) => (
                <Link
                  key={relaxation.label}
                  href={relaxation.href}
                  className="rounded-full border border-copper/30 bg-copper/10 px-2.5 py-1 text-[calc(11.5px*var(--ts))] text-copper transition hover:bg-copper/20"
                >
                  {en ? "Remove" : "Remover"} {relaxation.label}
                  {relaxation.count > 0 ? ` · +${relaxation.count}` : ""}
                </Link>
              ))}
            </div>
            <p className="mt-1.5 text-[calc(10.5px*var(--ts))] text-fg-faint">
              {en
                ? "Nothing changes until you choose one; your current selection stays in the URL."
                : "Nada muda até escolheres uma opção; a tua seleção atual fica no URL."}
            </p>
          </div>
        )}
      </div>

      {recovery.groups.length > 0 && (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {recovery.groups.map((group) => (
            <section key={group.id} className="rounded-xl border border-line bg-surface/40 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[calc(14px*var(--ts))] font-semibold">{group.title[locale]}</h3>
                  <p className="mt-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">{group.note[locale]}</p>
                </div>
                <span className="shrink-0 font-mono text-[calc(10px*var(--ts))] text-fg-faint">{group.items.length}</span>
              </div>
              <ul className="mt-3 space-y-1.5">
                {group.items.map((item) => (
                  <li key={`${group.id}-${item.href}`}>
                    <Link
                      href={item.href}
                      className="group flex items-start gap-2 rounded-md border border-transparent px-1.5 py-1.5 transition hover:border-line hover:bg-surface-2/60"
                    >
                      <span className="mt-0.5 shrink-0 text-fg-faint transition group-hover:text-accent">
                        <ItemIcon kind={item.kind} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[calc(12.5px*var(--ts))] font-medium leading-snug text-fg transition group-hover:text-accent">
                          {item.label}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-[calc(11px*var(--ts))] leading-snug text-fg-faint">
                          {item.hint}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link
          href={assistantHref(query)}
          className="inline-flex items-center gap-1.5 rounded-md border border-accent/35 bg-accent/10 px-3 py-1.5 text-[calc(12px*var(--ts))] font-medium text-accent transition hover:bg-accent/20"
        >
          <Wand2 size={13} /> {en ? "Ask the assistant to reformulate" : "Pedir ao assistente para reformular"}
        </Link>
        <Link
          href="/goals"
          className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg"
        >
          <Compass size={13} /> {en ? "Browse by goal" : "Explorar por objetivo"}
        </Link>
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-line-strong hover:text-fg"
        >
          {en ? "Full catalogue" : "Catálogo completo"}
        </Link>
      </div>
    </section>
  );
}
