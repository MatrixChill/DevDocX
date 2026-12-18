"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Info, Search, ShieldAlert, Sparkles, TriangleAlert } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Badge } from "@/components/ui";
import { FavoriteButton } from "@/components/favorite-button";
import { AiDemo } from "@/components/ai/ai-demo";
import { SaveToWorkspaceButton } from "@/components/ai/save-to-workspace-button";
import { AI_CARD_LABELS, type AiProfile } from "@/lib/ai-expansion";
import { AI_DEMO_META, type ApiRadarItem } from "@/lib/ai-demos";
import type { WorkspaceItemKind } from "@/lib/workspace";

function bi(value: { pt: string; en: string }, en: boolean) {
  return en ? value.en : value.pt;
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * Curated AI panel embedded in a resource page: beginner explanation, examples,
 * requirements, price and limits, card requirement, an interactive demo, related
 * alternatives and links to search, assistant, favourites and Workspace.
 */
export function AiProfilePanel({
  profile,
  slug,
  name,
  url,
  kind,
  alternatives,
  apiItems,
}: {
  profile: AiProfile;
  slug: string;
  name: string;
  url: string;
  kind: WorkspaceItemKind;
  alternatives: { slug: string; name: string }[];
  apiItems: ApiRadarItem[];
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const cardLabel = bi(AI_CARD_LABELS[profile.card], en);
  const cardTone =
    profile.card === "no" ? "ok" : profile.card === "unknown" || profile.card === "varies" ? "warn" : "neutral";
  const demoTitle = bi(AI_DEMO_META[profile.demo].title, en);
  const searchQuery = en ? `${name} free plan and alternatives` : `${name} plano gratuito e alternativas`;
  const assistantQuery = en
    ? `What is ${name}, how much does it cost and what are the free-tier limits?`
    : `O que é ${name}, quanto custa e quais são os limites gratuitos?`;

  return (
    <section
      id="ia-profile"
      aria-labelledby="ia-profile-title"
      className="scroll-mt-24 rounded-xl border border-accent/25 bg-surface/40 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="kicker text-accent/90">
            {en ? "AI profile · verified" : "Perfil IA · verificado"} {profile.verifiedAt}
          </p>
          <h2 id="ia-profile-title" className="display mt-1 text-[calc(20px*var(--ts))]">
            {en ? "Beginner guide and local demo" : "Guia para principiantes e demonstração local"}
          </h2>
        </div>
        <Badge tone={cardTone}>{cardLabel}</Badge>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-surface p-3 sm:col-span-2">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "In plain language" : "Em linguagem simples"}
          </p>
          <p className="mt-1.5 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg">{bi(profile.beginner, en)}</p>
        </div>

        <div className="rounded-lg border border-line bg-surface p-3">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Usage examples" : "Exemplos de utilização"}
          </p>
          <ol className="mt-2 space-y-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
            {profile.examples.map((example, index) => (
              <li key={example.pt} className="flex gap-2">
                <span className="mt-[2px] font-mono text-[calc(10.5px*var(--ts))] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{bi(example, en)}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-lg border border-line bg-surface p-3">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Compatibility and requirements" : "Compatibilidade e requisitos"}
          </p>
          <p className="mt-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{bi(profile.requirements, en)}</p>
        </div>
      </div>

      <dl className="mt-3 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-line bg-surface p-3">
          <dt className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Price" : "Preço"}
          </dt>
          <dd className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{bi(profile.pricing, en)}</dd>
        </div>
        <div className="rounded-lg border border-line bg-surface p-3">
          <dt className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Free tier and limits" : "Limites gratuitos"}
          </dt>
          <dd className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{bi(profile.freeTier, en)}</dd>
        </div>
        <div className="rounded-lg border border-line bg-surface p-3">
          <dt className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Card requirement" : "Necessidade de cartão"}
          </dt>
          <dd className="mt-1.5">
            <Badge tone={cardTone}>{cardLabel}</Badge>
            <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{bi(profile.cardNote, en)}</p>
          </dd>
        </div>
      </dl>

      {(profile.logoNote || profile.safetyNote) && (
        <div className="mt-3 space-y-2">
          {profile.logoNote && (
            <p className="flex items-start gap-2 rounded-lg border border-line bg-surface/60 p-2.5 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">
              <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-fg-muted">{en ? "Logo and identity." : "Logótipo e identidade."}</strong>{" "}
                {bi(profile.logoNote, en)}
              </span>
            </p>
          )}
          {profile.safetyNote && (
            <p className="flex items-start gap-2 rounded-lg border border-warn/35 bg-warn/[0.06] p-2.5 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
              <ShieldAlert size={13} className="mt-0.5 shrink-0 text-warn" aria-hidden="true" />
              <span>
                <strong className="text-fg">{en ? "Safety boundary." : "Limite de segurança."}</strong>{" "}
                {bi(profile.safetyNote, en)}
              </span>
            </p>
          )}
        </div>
      )}

      <div id="ia-demo" className="mt-4 scroll-mt-24 rounded-xl border border-line bg-surface/50 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Interactive demonstration" : "Demonstração interativa"}
            </p>
            <h3 className="mt-1 flex items-center gap-1.5 text-[calc(14px*var(--ts))] font-semibold text-fg">
              <Sparkles size={13} className="text-accent" aria-hidden="true" /> {demoTitle}
            </h3>
            <p className="mt-1 max-w-[72ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {bi(profile.demoHint, en)}
            </p>
          </div>
          <Badge tone="outline">{en ? "local · no network" : "local · sem rede"}</Badge>
        </div>
        <AiDemo id={profile.demo} apiItems={apiItems} compact />
      </div>

      {alternatives.length > 0 && (
        <div className="mt-4">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Alternatives and related recommendations" : "Alternativas e recomendações relacionadas"}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {alternatives.map((alternative) => (
              <Link
                key={alternative.slug}
                href={`/resources/${alternative.slug}`}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[calc(11.5px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-accent"
              >
                {alternative.name} <ArrowRight size={10} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <span className="inline-flex items-center gap-1.5 text-[calc(11.5px*var(--ts))] text-fg-muted">
          <FavoriteButton slug={slug} name={name} />
          {en ? "Favourite" : "Favorito"}
        </span>
        <Link
          href={`/explore?q=${encodeURIComponent(searchQuery)}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
        >
          <Search size={12} aria-hidden="true" /> {en ? "Search catalogue" : "Pesquisar no catálogo"}
        </Link>
        <Link
          href={`/assistant?q=${encodeURIComponent(assistantQuery)}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
        >
          <Sparkles size={12} aria-hidden="true" /> {en ? "Ask the assistant" : "Perguntar ao assistente"}
        </Link>
        <SaveToWorkspaceButton
          title={name}
          slug={slug}
          kind={kind}
          url={url}
          note={bi(profile.beginner, en).slice(0, 280)}
        />
        <Link href="/ia" className="text-[calc(12px*var(--ts))] text-accent underline underline-offset-2">
          {en ? "AI Hub" : "IA Hub"}
        </Link>
      </div>

      <div className="mt-3 flex items-start gap-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
        <TriangleAlert size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          {en
            ? "Facts checked on the official sites on 17/12/2026; prices, limits and plans change, so confirm at the source before subscribing."
            : "Dados verificados nos sites oficiais em 17/12/2026; preços, limites e planos mudam, por isso confirma na fonte antes de subscrever."}{" "}
          {profile.sources.map((source) => (
            <a
              key={source}
              href={source}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-fg-muted underline underline-offset-2 hover:text-accent"
            >
              {hostOf(source)} <ArrowUpRight size={9} aria-hidden="true" />
            </a>
          ))}
        </span>
      </div>
    </section>
  );
}
