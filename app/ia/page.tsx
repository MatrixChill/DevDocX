import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Braces,
  FlaskConical,
  Network,
  Search,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { categoriesInGroup, categoryLabel } from "@/lib/taxonomy";
import { summaryFor } from "@/lib/localized";
import { PricingBadge, LicenseBadge, Badge } from "@/components/ui";
import { ResourceMark } from "@/components/resource-mark";
import { FavoriteButton } from "@/components/favorite-button";
import { AiHubDemos } from "@/components/ai/ai-demo";
import { AI_DEMO_IDS, AI_DEMO_META, type AiDemoId } from "@/lib/ai-demos";
import { AI_PROFILE_SLUGS, aiProfileFor } from "@/lib/ai-expansion";
import { OWASP_LLM_TOP10_2026 } from "@/lib/ai-security";
import { AI_RADAR_ITEMS } from "@/lib/ai-radar";

export const dynamic = "force-dynamic";

const COPY = {
  pt: {
    kicker: "AI Hub",
    title: "Inteligência artificial para experimentar, avaliar e proteger.",
    lede:
      "Perfis verificados de plataformas de IA, demonstrações locais que não chamam nenhum modelo e um diretório que liga prompt engineering, modelos locais, APIs, agentes, MCPs, skills, avaliação e segurança.",
    local: "demos locais · sem rede",
    verified: "dados verificados em 17/12/2026",
    search: "Pesquisar na área de IA",
    searchPlaceholder: "ex.: ollama, promptfoo, openrouter, prompt injection…",
    area: "Área",
    allAreas: "Todas as áreas de IA",
    profileOnly: "Só perfis com demo",
    filter: "Filtrar",
    stats: ["perfis IA verificados", "recursos na área de IA", "demos locais", "riscos OWASP 2026"],
    areasKicker: "mapa de competências",
    areasTitle: "Oito frentes, uma arquitetura reutilizada.",
    areasBody:
      "Cada frente liga a uma ferramenta que já existe no DevDocX e aos recursos do catálogo. Sem duplicar listas nem prometer resultados de modelos que não foram medidos.",
    demosKicker: "laboratório local",
    demosTitle: "Seis demonstrações que funcionam no teu browser.",
    demosBody:
      "Composição de prompts, estimativa de memória, radar de APIs, planeador de avaliação, arena sintética e simulador de prompt injection. Nenhuma chamada a modelos ou serviços externos; os resultados são determinísticos e identificados como tal.",
    directoryKicker: "diretório",
    directoryTitle: "Recursos de IA no catálogo.",
    directoryBody:
      "Perfis curados aparecem primeiro. Cada ficha liga a preview local, preço, licença, alternativas, favoritos e Workspace.",
    results: "recursos",
    of: "de",
    empty: "Nenhum recurso corresponde a estes filtros.",
    emptyHint: "Limpa a pesquisa ou escolhe outra área. Nada foi alterado.",
    clear: "Limpar filtros",
    openProfile: "Abrir perfil e demo",
    openResource: "Ver ficha",
    profileBadge: "perfil IA",
    demoBadge: "demo local",
    footerTitle: "Como ler esta página",
    footer:
      "Preços, limites gratuitos e necessidade de cartão foram confirmados nos sites oficiais em 17/12/2026 e mudam com frequência: confirma na fonte antes de subscrever. Preço e licença são dimensões separadas. As demonstrações são implementações originais do DevDocX com dados sintéticos; não são capturas nem cópias de terceiros e não enviam dados para servidores. O catálogo não reproduz prompts operacionais de jailbreak.",
    verifiedLabel: "Verificado",
    areas: [
      { title: "Prompt Engineering", body: "Técnicas, rubricas e prompts fundamentados, com composição local e checklist.", href: "/prompts/studio", cta: "Abrir Prompt Studio", extra: "/explore?category=ai%2Fprompts" },
      { title: "Modelos locais", body: "Ollama, LM Studio, runners e estimativa de VRAM/RAM antes de descarregar.", href: "/explore?category=ai%2Flocal", cta: "Ver modelos locais", extra: "/resources/ollama" },
      { title: "APIs de IA", body: "OpenRouter, Groq, Hugging Face e mais, com chave, cartão e limites à vista.", href: "/apis?category=llm", cta: "Abrir API Hub", extra: "/resources/openrouter" },
      { title: "Agentes", body: "Configurador de agente com stack, skills, MCPs e ficheiros de configuração.", href: "/agents", cta: "Configurar agente", extra: "/explore?category=ai%2Fagents" },
      { title: "MCPs e skills", body: "Servidores MCP e skills reais com origem, compatibilidade e licença.", href: "/skills", cta: "Ver skills", extra: "/explore?category=integrations%2Fmcp" },
      { title: "Avaliação e red teaming", body: "Promptfoo, Ragas, DeepEval e um planeador de casos a partir da OWASP 2026.", href: "/explore?category=ai%2Fevaluation", cta: "Ver avaliação", extra: "/resources/promptfoo" },
      { title: "Segurança de IA", body: "Prompt injection, jailbreaks e defesas em camadas explicados com dados fictícios.", href: "/security/ai", cta: "Abrir laboratório", extra: "/resources/owasp-genai-security-project" },
      { title: "Investigação e modelos abertos", body: "Benchmarks, papers, Hugging Face e o guia aberto de prompt engineering.", href: "/explore?category=ai%2Fresearch", cta: "Ver investigação", extra: "/resources/hugging-face" },
    ],
  },
  en: {
    kicker: "AI Hub",
    title: "Artificial intelligence to experiment, evaluate and protect.",
    lede:
      "Verified profiles of AI platforms, local demonstrations that call no model and a directory linking prompt engineering, local models, APIs, agents, MCPs, skills, evaluation and security.",
    local: "local demos · no network",
    verified: "facts checked on 17/12/2026",
    search: "Search the AI area",
    searchPlaceholder: "e.g.: ollama, promptfoo, openrouter, prompt injection…",
    area: "Area",
    allAreas: "All AI areas",
    profileOnly: "Only profiles with a demo",
    filter: "Filter",
    stats: ["verified AI profiles", "resources in the AI area", "local demos", "OWASP 2026 risks"],
    areasKicker: "skills map",
    areasTitle: "Eight fronts, one reused architecture.",
    areasBody:
      "Every front links to a tool that already exists in DevDocX and to catalogue resources. No duplicated lists and no promised model results we did not measure.",
    demosKicker: "local lab",
    demosTitle: "Six demonstrations that run in your browser.",
    demosBody:
      "Prompt composition, memory estimate, API radar, evaluation planner, synthetic arena and a prompt injection simulator. No calls to external models or services; results are deterministic and labelled as such.",
    directoryKicker: "directory",
    directoryTitle: "AI resources in the catalogue.",
    directoryBody:
      "Curated profiles come first. Every entry links to a local preview, price, licence, alternatives, favourites and Workspace.",
    results: "resources",
    of: "of",
    empty: "No resource matches these filters.",
    emptyHint: "Clear the search or choose another area. Nothing was changed.",
    clear: "Clear filters",
    openProfile: "Open profile and demo",
    openResource: "View entry",
    profileBadge: "AI profile",
    demoBadge: "local demo",
    footerTitle: "How to read this page",
    footer:
      "Prices, free-tier limits and card requirements were checked on the official sites on 17/12/2026 and change often: confirm at the source before subscribing. Price and licence are separate dimensions. The demonstrations are original DevDocX implementations with synthetic data; they are not screenshots or copies of third parties and send no data to servers. The catalogue does not reproduce operational jailbreak prompts.",
    verifiedLabel: "Verified",
    areas: [
      { title: "Prompt Engineering", body: "Techniques, rubrics and grounded prompts, with local composition and a checklist.", href: "/prompts/studio", cta: "Open Prompt Studio", extra: "/explore?category=ai%2Fprompts" },
      { title: "Local models", body: "Ollama, LM Studio, runners and a VRAM/RAM estimate before downloading.", href: "/explore?category=ai%2Flocal", cta: "See local models", extra: "/resources/ollama" },
      { title: "AI APIs", body: "OpenRouter, Groq, Hugging Face and more, with key, card and limits in plain sight.", href: "/apis?category=llm", cta: "Open API Hub", extra: "/resources/openrouter" },
      { title: "Agents", body: "Agent configurator with stack, skills, MCPs and configuration files.", href: "/agents", cta: "Configure agent", extra: "/explore?category=ai%2Fagents" },
      { title: "MCPs and skills", body: "MCP servers and real skills with origin, compatibility and licence.", href: "/skills", cta: "See skills", extra: "/explore?category=integrations%2Fmcp" },
      { title: "Evaluation and red teaming", body: "Promptfoo, Ragas, DeepEval and a case planner based on OWASP 2026.", href: "/explore?category=ai%2Fevaluation", cta: "See evaluation", extra: "/resources/promptfoo" },
      { title: "AI security", body: "Prompt injection, jailbreaks and layered defences explained with fictional data.", href: "/security/ai", cta: "Open lab", extra: "/resources/owasp-genai-security-project" },
      { title: "Research and open models", body: "Benchmarks, papers, Hugging Face and the open prompt engineering guide.", href: "/explore?category=ai%2Fresearch", cta: "See research", extra: "/resources/hugging-face" },
    ],
  },
} as const;

const AREA_ICONS = [Wand2, FlaskConical, Braces, Network, BookOpen, ShieldCheck, Sparkles, Sparkles];

const AREA_FILTERS: { id: string; match: (category: string) => boolean }[] = [
  { id: "all", match: (category) => category.startsWith("ai/") },
  { id: "providers", match: (category) => category === "ai/providers" || category === "ai/chat" },
  { id: "local", match: (category) => category === "ai/local" },
  { id: "prompts", match: (category) => category === "ai/prompts" },
  { id: "agents", match: (category) => category === "ai/agents" || category === "ai/generation" },
  { id: "evaluation", match: (category) => category === "ai/evaluation" || category === "ai/research" },
  { id: "security", match: (category) => category === "ai/security" },
];

const AREA_LABELS: Record<string, { pt: string; en: string }> = {
  all: { pt: "Todas as áreas de IA", en: "All AI areas" },
  providers: { pt: "Fornecedores e chat", en: "Providers & chat" },
  local: { pt: "Modelos locais", en: "Local models" },
  prompts: { pt: "Prompts", en: "Prompts" },
  agents: { pt: "Agentes e geração", en: "Agents & generation" },
  evaluation: { pt: "Avaliação e investigação", en: "Evaluation & research" },
  security: { pt: "Segurança de IA", en: "AI security" },
};

type Params = { q?: string; area?: string; profile?: string; demo?: string };

function iaHref(patch: Partial<Params>) {
  const search = new URLSearchParams();
  for (const key of ["q", "area", "profile", "demo"] as const) {
    const value = patch[key];
    if (value && value !== "all") search.set(key, value);
  }
  const query = search.toString();
  return query ? `/ia?${query}` : "/ia";
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return {
    title: copy.kicker,
    description: copy.lede,
    alternates: { canonical: "/ia" },
    openGraph: { title: `${copy.kicker} · DevDocX`, description: copy.lede, type: "website" },
  };
}

export default async function IaPage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;

  const aiResources = RESOURCES.filter((resource) => resource.category.startsWith("ai/"));
  const aiCategories = categoriesInGroup("ai");
  const profileSlugs = new Set(AI_PROFILE_SLUGS);
  const areaId = AREA_FILTERS.some((entry) => entry.id === params.area) ? params.area! : "all";
  const areaFilter = AREA_FILTERS.find((entry) => entry.id === areaId) ?? AREA_FILTERS[0]!;
  const profileOnly = params.profile === "1";
  const query = params.q?.trim() ?? "";
  const queryWords = query.toLowerCase().split(/\s+/).filter(Boolean);

  const filtered = aiResources
    .filter((resource) => areaFilter.match(resource.category))
    .filter((resource) => !profileOnly || profileSlugs.has(resource.slug))
    .filter((resource) => {
      if (queryWords.length === 0) return true;
      const haystack = `${resource.name} ${resource.summary} ${resource.summaryEn} ${resource.tags.join(" ")}`.toLowerCase();
      return queryWords.every((word) => haystack.includes(word));
    })
    .sort((a, b) => {
      const profileDiff = Number(profileSlugs.has(b.slug)) - Number(profileSlugs.has(a.slug));
      if (profileDiff !== 0) return profileDiff;
      return a.name.localeCompare(b.name, en ? "en" : "pt");
    });

  const initialDemo =
    params.demo && (AI_DEMO_IDS as readonly string[]).includes(params.demo) ? (params.demo as AiDemoId) : undefined;
  const hasFilters = Boolean(query) || areaId !== "all" || profileOnly;

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent">
          <Sparkles size={10} aria-hidden="true" /> {copy.kicker}
        </span>
        <span className="badge">{copy.local}</span>
        <span className="badge">{copy.verified}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[24ch] text-[clamp(2rem,4.4vw,3.2rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[72ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.lede}</p>

      <div className="mt-6 flex flex-wrap gap-2">
        <a href="#demos" className="inline-flex items-center gap-2 rounded-lg border border-accent/50 bg-accent/10 px-3 py-2 text-[calc(12px*var(--ts))] font-medium text-accent">
          <FlaskConical size={14} aria-hidden="true" /> {copy.demosKicker}
        </a>
        <a href="#diretorio" className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-[calc(12px*var(--ts))] text-fg-muted hover:border-line-strong hover:text-fg">
          <Search size={14} aria-hidden="true" /> {copy.directoryTitle}
        </a>
        <Link href="/security/ai" className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-[calc(12px*var(--ts))] text-fg-muted hover:border-line-strong hover:text-fg">
          <ShieldCheck size={14} aria-hidden="true" /> {en ? "AI security lab" : "Laboratório de segurança de IA"}
        </Link>
      </div>

      <dl className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: copy.stats[0], value: AI_PROFILE_SLUGS.length, hint: en ? "with beginner guide and demo" : "com guia e demonstração" },
          { label: copy.stats[1], value: aiResources.length, hint: `${aiCategories.length} ${en ? "AI categories" : "categorias de IA"}` },
          { label: copy.stats[2], value: AI_DEMO_IDS.length, hint: en ? "deterministic, in this browser" : "determinísticas, neste browser" },
          { label: copy.stats[3], value: OWASP_LLM_TOP10_2026.length, hint: "LLM01–LLM10 · 2026" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-line bg-surface p-4">
            <dt className="text-[calc(10.5px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">{stat.label}</dt>
            <dd className="mt-1 text-[calc(26px*var(--ts))] font-semibold text-fg">{stat.value}</dd>
            <dd className="text-[calc(11px*var(--ts))] text-fg-faint">{stat.hint}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-10" aria-labelledby="ia-areas">
        <p className="kicker">{copy.areasKicker}</p>
        <h2 id="ia-areas" className="display mt-1 text-[calc(26px*var(--ts))]">{copy.areasTitle}</h2>
        <p className="mt-2 max-w-[72ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{copy.areasBody}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {copy.areas.map((area, index) => {
            const Icon = AREA_ICONS[index] ?? Sparkles;
            return (
              <article key={area.title} className="flex flex-col rounded-xl border border-line bg-surface p-4">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-2 text-accent">
                  <Icon size={15} aria-hidden="true" />
                </span>
                <h3 className="mt-2.5 text-[calc(14px*var(--ts))] font-semibold text-fg">{area.title}</h3>
                <p className="mt-1 flex-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{area.body}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[calc(11.5px*var(--ts))]">
                  <Link href={area.href} className="inline-flex items-center gap-1 font-medium text-accent hover:underline underline-offset-2">
                    {area.cta} <ArrowRight size={11} aria-hidden="true" />
                  </Link>
                  <Link href={area.extra} className="text-fg-faint underline underline-offset-2 hover:text-fg">
                    {en ? "related" : "relacionado"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="demos" className="mt-12 scroll-mt-24" aria-labelledby="ia-demos">
        <p className="kicker">{copy.demosKicker}</p>
        <h2 id="ia-demos" className="display mt-1 text-[calc(26px*var(--ts))]">{copy.demosTitle}</h2>
        <p className="mt-2 max-w-[72ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{copy.demosBody}</p>
        <div className="mt-4">
          <AiHubDemos initialDemo={initialDemo} apiItems={AI_RADAR_ITEMS} />
        </div>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {AI_DEMO_IDS.map((id) => (
            <li key={id}>
              <Link
                href={`/ia?demo=${id}#demos`}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[calc(10.5px*var(--ts))] text-fg-muted hover:border-accent/40 hover:text-accent"
              >
                {en ? AI_DEMO_META[id].title.en : AI_DEMO_META[id].title.pt}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="diretorio" className="mt-12 scroll-mt-24" aria-labelledby="ia-directory">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">{copy.directoryKicker}</p>
            <h2 id="ia-directory" className="display mt-1 text-[calc(26px*var(--ts))]">{copy.directoryTitle}</h2>
            <p className="mt-2 max-w-[72ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{copy.directoryBody}</p>
          </div>
          <span className="badge">
            {filtered.length} {hasFilters ? `${copy.of} ${aiResources.length} ` : ""}{copy.results}
          </span>
        </div>

        <form action="/ia" method="get" className="mt-4 grid gap-2 rounded-xl border border-line bg-surface p-3 sm:grid-cols-[1.5fr_1fr_auto_auto] sm:items-center">
          <label className="flex items-center gap-2 rounded-lg border border-line bg-bg px-3 py-2">
            <Search size={14} className="shrink-0 text-fg-faint" aria-hidden="true" />
            <input
              name="q"
              defaultValue={query}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.search}
              className="w-full bg-transparent text-[calc(12.5px*var(--ts))] text-fg outline-none placeholder:text-fg-faint"
            />
          </label>
          <select name="area" defaultValue={areaId} aria-label={copy.area} className="h-9 rounded-lg border border-line bg-bg px-2 text-[calc(12.5px*var(--ts))]">
            {AREA_FILTERS.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {en ? AREA_LABELS[entry.id]?.en ?? entry.id : AREA_LABELS[entry.id]?.pt ?? entry.id}
              </option>
            ))}
          </select>
          <label className="flex cursor-pointer items-center gap-2 text-[calc(12px*var(--ts))] text-fg-muted">
            <input type="checkbox" name="profile" value="1" defaultChecked={profileOnly} className="h-3.5 w-3.5 accent-[var(--accent)]" />
            {copy.profileOnly}
          </label>
          <button type="submit" className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-accent px-3.5 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink hover:brightness-105">
            {copy.filter} <ArrowRight size={13} aria-hidden="true" />
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {AREA_FILTERS.map((entry) => {
            const active = entry.id === areaId;
            return (
              <Link
                key={entry.id}
                href={iaHref({ q: query || undefined, area: entry.id === "all" ? undefined : entry.id, profile: profileOnly ? "1" : undefined })}
                aria-current={active ? "true" : undefined}
                className={`rounded-full border px-2.5 py-1 text-[calc(11px*var(--ts))] ${
                  active ? "border-accent bg-accent/10 text-accent" : "border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg"
                }`}
              >
                {en ? AREA_LABELS[entry.id]?.en ?? entry.id : AREA_LABELS[entry.id]?.pt ?? entry.id}
              </Link>
            );
          })}
          {hasFilters && (
            <Link href="/ia#diretorio" className="px-2 py-1 text-[calc(11px*var(--ts))] text-fg-faint underline underline-offset-2 hover:text-fg">
              {copy.clear}
            </Link>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-line p-8">
            <p className="text-[calc(14px*var(--ts))] font-semibold text-fg">{copy.empty}</p>
            <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">{copy.emptyHint}</p>
            <Link href="/ia#diretorio" className="mt-3 inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-accent underline underline-offset-2">
              {copy.clear} <ArrowRight size={11} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {filtered.map((resource) => {
              const profile = aiProfileFor(resource.slug);
              return (
                <li key={resource.slug}>
                  <article className="flex h-full flex-col gap-3 rounded-xl border border-line bg-surface p-4">
                    <div className="flex items-start gap-3">
                      <ResourceMark slug={resource.slug} name={resource.name} size={40} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-[calc(14.5px*var(--ts))] font-semibold text-fg">
                            <Link href={`/resources/${resource.slug}`} className="hover:text-accent">{resource.name}</Link>
                          </h3>
                          {profile && <Badge tone="accent">{copy.profileBadge}</Badge>}
                        </div>
                        <p className="mt-0.5 text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                          {categoryLabel(resource.category, locale)}
                        </p>
                      </div>
                      <FavoriteButton slug={resource.slug} name={resource.name} compact />
                    </div>
                    <p className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{summaryFor(resource, locale)}</p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <PricingBadge pricing={resource.pricing} freeTierNotes={resource.freeTierNotes} locale={locale} />
                      <LicenseBadge group={resource.licenseGroup} license={resource.license} locale={locale} />
                      {profile && (
                        <Badge tone="outline">
                          {copy.demoBadge}: {en ? AI_DEMO_META[profile.demo].title.en : AI_DEMO_META[profile.demo].title.pt}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-auto flex flex-wrap items-center gap-3 text-[calc(12px*var(--ts))]">
                      <Link href={`/resources/${resource.slug}`} className="inline-flex items-center gap-1 text-accent">
                        {profile ? copy.openProfile : copy.openResource} <ArrowRight size={11} aria-hidden="true" />
                      </Link>
                      {profile && (
                        <Link href={`/resources/${resource.slug}#ia-demo`} className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                          {en ? "Go to demo" : "Ir para a demo"} <ArrowUpRight size={11} aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-12 rounded-xl border border-line bg-surface/50 p-4 sm:p-5" aria-labelledby="ia-footer">
        <h2 id="ia-footer" className="text-[calc(13px*var(--ts))] font-semibold text-fg">{copy.footerTitle}</h2>
        <p className="mt-1.5 max-w-[86ch] text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">{copy.footer}</p>
        {RESOURCE_BY_SLUG.has("owasp-genai-security-project") && (
          <p className="mt-2 text-[calc(11px*var(--ts))] text-fg-faint">
            {copy.verifiedLabel}: 17/12/2026 · OWASP Top 10 for LLM Applications 2026 · {OWASP_LLM_TOP10_2026[0]?.code}
          </p>
        )}
      </section>
    </div>
  );
}
