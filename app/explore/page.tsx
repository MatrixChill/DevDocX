import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { searchResources } from "@/lib/search";
import { readApiQuestion, searchApis } from "@/lib/api-search";
import { API_CATEGORY_LABEL } from "@/lib/data/apis";
import { parseQuery, parseView, buildSearchString } from "@/lib/query";
import { CATEGORY_BY_SLUG, groupById } from "@/lib/taxonomy";
import { CATALOG_STATS, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { EDITORIAL_AREA_LABELS, EDITORIAL_AREA_LABELS_EN, EDITORIAL_PICKS } from "@/lib/curation";
import { ResourceGrid } from "@/components/resource-item";
import { FilterBar } from "@/components/filter-bar";
import { EmptyState } from "@/components/ui";
import { getServerLocale } from "@/lib/locale-server";
import { SearchRecoveryPanel } from "@/components/search-recovery";
import { recoverSearch } from "@/lib/search-recovery";
import { FEATURE_LABELS, FEATURE_LABELS_EN } from "@/lib/facets";
import { LICENSE_LABELS, LICENSE_LABELS_EN, PLATFORM_LABELS, PRICING_LABELS, PRICING_LABELS_EN } from "@/lib/types";
import type { Query } from "@/lib/search";
import type { Platform, PricingModel, LicenseGroup } from "@/lib/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const params = await searchParams;
  const category = typeof params.category === "string" ? CATEGORY_BY_SLUG.get(params.category) : undefined;
  const group = typeof params.group === "string" ? groupById(params.group) : undefined;
  const q = typeof params.q === "string" ? params.q : "";
  const locale = await getServerLocale();
  const en = locale === "en";
  const title = category?.name ?? group?.name ?? (q ? `${en ? "Search" : "Pesquisa"}: ${q}` : en ? "Resource catalogue" : "Catálogo de recursos");
  return {
    title,
    description:
      category?.blurb ??
      group?.blurb ??
      (en
        ? "Explore hundreds of development, AI, design and productivity tools with filters by price, licence, platform and style."
        : "Explora centenas de ferramentas de desenvolvimento, IA, design e produtividade com filtros por preço, licença, plataforma e estilo."),
  };
}

export default async function ExplorePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = parseQuery(params);
  const view = parseView(params);
  const locale = await getServerLocale();
  const en = locale === "en";
  // "APIs without a card" is a request for callable APIs, not for API
  // clients. The API Hub records the price and the card requirement; the
  // catalogue cannot, so the two are shown as separate, labelled groups.
  const apiIntent = query.q.trim().length > 0 ? readApiQuestion(query.q) : null;
  const apiMatches = apiIntent?.wantsApi ? searchApis(query.q, 6) : [];
  // A bare "free APIs, no card" has no catalogue subject: the generic word
  // "API" appears in almost every record. Keep the grid on API tooling (the
  // label below says exactly that) instead of reporting 1101 loose matches.
  const bareApiQuestion = Boolean(apiIntent?.wantsApi && apiIntent.terms.length === 0 && !query.category);
  const catalogQuery = bareApiQuestion ? { ...query, category: "development/api" } : query;
  const result = searchResources(catalogQuery);

  const category = query.category ? CATEGORY_BY_SLUG.get(query.category) : undefined;
  const group = !category && query.group ? groupById(query.group) : undefined;

  const baseRaw = params;
  const pageHref = (page: number) => `/explore${buildSearchString(baseRaw, { page: String(page) })}`;

  const heading = category?.name ?? group?.name ?? (en ? "All resources" : "Todos os recursos");
  const isInitial = Object.keys(params).length === 0;
  const editorialPicks = EDITORIAL_PICKS.flatMap((pick) => {
    const resource = RESOURCE_BY_SLUG.get(pick.slug);
    return resource ? [{ ...pick, resource }] : [];
  });
  const blurb =
    category?.blurb ??
    group?.blurb ??
    (en
      ? "The full catalogue with verification states in plain sight. Combine filters freely — the URL keeps your selection and can be shared."
      : "Catálogo completo com estados de verificação à vista. Combina filtros livremente — o URL guarda a tua seleção e pode ser partilhado.");

  // Recovery is only computed when there is nothing to show. It never replaces
  // a real result and it never changes the active filters on its own.
  const recovery = result.items.length === 0 && query.q.trim() ? recoverSearch(query.q, locale) : null;
  const totalWithout = (patch: Partial<Query>) => searchResources({ ...query, ...patch, page: 1 }).total;
  const relaxations: { label: string; href: string; count: number }[] = [];
  if (result.items.length === 0) {
    const addRelaxation = (key: "pricing" | "license" | "platform" | "tag" | "feature" | "compat", value: string, label: string) => {
      const current = query[key];
      const next = current.filter((entry) => entry !== value);
      const count = totalWithout({ [key]: next } as Partial<Query>);
      if (count === 0) return;
      relaxations.push({
        label,
        count,
        href: `/explore${buildSearchString(baseRaw, { [key]: next, page: null })}`,
      });
    };
    for (const value of query.pricing) {
      addRelaxation("pricing", value, (en ? PRICING_LABELS_EN : PRICING_LABELS)[value as PricingModel] ?? value);
    }
    for (const value of query.license) {
      addRelaxation("license", value, (en ? LICENSE_LABELS_EN : LICENSE_LABELS)[value as LicenseGroup] ?? value);
    }
    for (const value of query.platform) {
      addRelaxation("platform", value, PLATFORM_LABELS[value as Platform] ?? value);
    }
    for (const value of query.feature) {
      addRelaxation("feature", value, (en ? FEATURE_LABELS_EN : FEATURE_LABELS)[value] ?? value);
    }
    for (const value of query.tag) addRelaxation("tag", value, `#${value}`);
    for (const value of query.compat) addRelaxation("compat", value, value);
    if (query.category) {
      const count = totalWithout({ category: undefined, page: 1 });
      if (count > 0) {
        relaxations.push({
          label: category?.name ?? query.category,
          count,
          href: `/explore${buildSearchString(baseRaw, { category: null, page: null })}`,
        });
      }
    }
    if (query.group) {
      const count = totalWithout({ group: undefined, page: 1 });
      if (count > 0) {
        relaxations.push({
          label: group?.name ?? query.group,
          count,
          href: `/explore${buildSearchString(baseRaw, { group: null, page: null })}`,
        });
      }
    }
    if (query.q.trim()) {
      const count = totalWithout({ q: "" });
      if (count > 0) {
        relaxations.push({
          label: en ? `search “${query.q}”` : `pesquisa “${query.q}”`,
          count,
          href: `/explore${buildSearchString(baseRaw, { q: null, page: null })}`,
        });
      }
    }
    relaxations.sort((a, b) => b.count - a.count);
  }
  const topRelaxations = relaxations.slice(0, 4);

  return (
    <div>
      <div data-route="catalogue" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-7">
          <nav className="mb-2 flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint" aria-label="Breadcrumb">
            <Link href="/explore" className="hover:text-fg">
              {en ? "Catalogue" : "Catálogo"}
            </Link>
            {category && (
              <>
                <span>/</span>
                <Link href={`/explore?group=${category.group}`} className="hover:text-fg">
                  {groupById(category.group)?.name}
                </Link>
                <span>/</span>
                <span className="text-fg-muted">{category.name}</span>
              </>
            )}
            {group && (
              <>
                <span>/</span>
                <span className="text-fg-muted">{group.name}</span>
              </>
            )}
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="page-title display text-[calc(30px*var(--ts))] leading-tight sm:text-[calc(38px*var(--ts))]">{heading}</h1>
              <p className="mt-2 max-w-[68ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{blurb}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[calc(26px*var(--ts))] leading-none tabular-nums">{result.total}</p>
              <p className="mt-1 text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                {en ? `of ${CATALOG_STATS.total} resources` : `de ${CATALOG_STATS.total} recursos`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-5">
        {isInitial && (
          <nav
            className="border-b border-line py-4"
            aria-label={en ? "Explore by domain" : "Explorar por domínio"}
          >
            <p className="kicker">{en ? "Seven domains, one catalogue" : "Sete domínios, um catálogo"}</p>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {[
                { href: "/explore?group=development", pt: "Desenvolvimento", en: "Development", hint: "editor, frameworks e deploy", hintEn: "editor, frameworks and deploy" },
                { href: "/explore?group=ai", pt: "Inteligência artificial", en: "Artificial intelligence", hint: "agentes, modelos e prompts", hintEn: "agents, models and prompts" },
                { href: "/design", pt: "Design", en: "Design", hint: "componentes, estilos e receitas", hintEn: "components, styles and recipes" },
                { href: "/effects", pt: "Creative coding", en: "Creative coding", hint: "Efeitos com demonstração real", hintEn: "Effects with a real demo" },
                { href: "/video", pt: "Vídeo", en: "Video", hint: "presets e exportação local", hintEn: "presets and local export" },
                { href: "/security", pt: "Cibersegurança", en: "Cybersecurity", hint: "20 áreas, 13 labs e 12 percursos", hintEn: "20 areas, 13 labs and 12 trails" },
                { href: "/security/research", pt: "Investigação digital", en: "Digital research", hint: "arquivos, formatos e direitos", hintEn: "archives, formats and rights" },
                { href: "/security/knowledge", pt: "Conhecimento aberto", en: "Open knowledge", hint: "livros, cursos e acesso aberto", hintEn: "books, courses and open access" },
                { href: "/systems", pt: "Sistemas e alvos", en: "Systems and targets", hint: "compatibilidade declarada por ficha", hintEn: "compatibility declared per record" },
              ].map((domain) => (
                <Link
                  key={domain.href}
                  href={domain.href}
                  className="flex min-w-[168px] flex-col gap-0.5 rounded-md border border-line bg-surface/60 px-3 py-2 hover:border-line-strong"
                >
                  <span className="text-[calc(12px*var(--ts))] font-semibold text-fg">
                    {en ? domain.en : domain.pt}
                  </span>
                  <span className="text-[calc(10.5px*var(--ts))] leading-snug text-fg-faint">{en ? domain.hintEn : domain.hint}</span>
                </Link>
              ))}
            </div>
          </nav>
        )}

        {isInitial && editorialPicks.length > 0 && (
          <section className="border-b border-line py-6" aria-labelledby="selecao-editorial">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="kicker">{en ? "DevDocX selection" : "Seleção DevDocX"}</p>
                <h2 id="selecao-editorial" className="display mt-1.5 text-[calc(22px*var(--ts))]">
                  {en ? "Few resources, each with a reason" : "Poucos recursos, cada um com uma razão"}
                </h2>
                <p className="mt-1.5 max-w-[70ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {en
                    ? "One editorial choice per concrete need, not a popularity list. “Maintained by the vendor” separates what the team itself publishes from what we merely recommend."
                    : "Uma escolha editorial por necessidade concreta, não uma lista de popularidade. “Mantido pelo fornecedor” distingue o que a própria equipa publica do que apenas recomendamos."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[calc(12px*var(--ts))]">
                <Link href="/collections" className="text-accent hover:underline">
                  {en ? "see the editorial selections →" : "ver as seleções editoriais →"}
                </Link>
                <Link href="/explore?sort=verified" className="text-fg-muted hover:underline">
                  {en ? "full catalogue" : "catálogo completo"}
                </Link>
              </div>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {editorialPicks.slice(0, 9).map(({ resource, area, basis, reason, reasonEn }) => (
                <article key={resource.slug} className="rounded-lg border border-line bg-surface/60 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/resources/${resource.slug}`} className="text-[calc(12.5px*var(--ts))] font-semibold leading-snug hover:text-accent">
                      {resource.name}
                    </Link>
                    <span className="shrink-0 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                      {(en ? EDITORIAL_AREA_LABELS_EN : EDITORIAL_AREA_LABELS)[area]}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{en ? reasonEn : reason}</p>
                  <p className="mt-2 text-[calc(11.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                    {en ? (basis === "editorial" ? "editorial" : "maintained by the vendor") : basis}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        <div data-tour="catalog-filters">
          <FilterBar query={query} view={view} total={result.total} />
        </div>

        {apiMatches.length > 0 && (
          <section className="border-b border-line py-5" aria-labelledby="api-results">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="kicker">API Hub</p>
                <h2 id="api-results" className="display mt-1 text-[calc(20px*var(--ts))]">
                  {en ? "APIs that meet the condition" : "APIs que cumprem a condição"}
                </h2>
                <p className="mt-1 max-w-[70ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {en
                    ? "Each row records the price and whether the vendor asks for a card. Entries without that documented check are not listed."
                    : "Cada ficha regista o preço e se o fornecedor exige cartão. As fichas sem essa verificação documentada não entram aqui."}
                </p>
              </div>
              <Link
                href={`/apis?${apiIntent?.noCard ? "card=none" : ""}${apiIntent?.noCard && apiIntent.free ? "&pricing=free" : ""}`}
                className="text-[calc(12px*var(--ts))] text-accent hover:underline"
              >
                {en ? "See all in the API Hub →" : "Ver todas no API Hub →"}
              </Link>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {apiMatches.map((api) => (
                <Link
                  key={api.id}
                  href={`/apis/${api.id}`}
                  className="rounded-lg border border-line bg-surface/60 p-3 transition hover:border-accent/40"
                >
                  <span className="text-[calc(12.5px*var(--ts))] font-semibold text-fg">{api.name}</span>
                  <span className="mt-1 block text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                    {en ? api.summaryEn : api.summaryPt}
                  </span>
                  <span className="mt-1.5 block font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">
                    {API_CATEGORY_LABEL[api.category][locale]} · {api.pricing}
                    {" · "}
                    {api.cardRequired === "no"
                      ? en ? "no card" : "sem cartão"
                      : en ? "card: " + api.cardRequired : "cartão: " + api.cardRequired}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {apiMatches.length > 0 && (
          <p className="pt-5 font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Catalogue: tools for building APIs" : "Catálogo: ferramentas para desenvolver APIs"}
          </p>
        )}

        <div className="py-5">
          {result.items.length === 0 ? (
            recovery ? (
              <SearchRecoveryPanel
                query={query.q}
                recovery={recovery}
                locale={locale}
                relaxations={topRelaxations}
              />
            ) : (
              <EmptyState
                title={en ? "No resource matches these filters." : "Nenhum recurso corresponde a estes filtros."}
                description={en ? "Filters combine and may be too restrictive. Remove one of them below, or return to the full catalogue. Nothing changes until you choose." : "Os filtros são combináveis e podem ser demasiado restritivos. Remove um deles abaixo ou volta ao catálogo completo. Nada muda até escolheres."}
                action={
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {topRelaxations.map((relaxation) => (
                      <Link
                        key={relaxation.label}
                        href={relaxation.href}
                        className="inline-flex items-center rounded-md border border-copper/30 bg-copper/10 px-3 py-1.5 text-[calc(12px*var(--ts))] text-copper hover:bg-copper/20"
                      >
                        {en ? "Remove" : "Remover"} {relaxation.label} · +{relaxation.count}
                      </Link>
                    ))}
                    <Link href="/explore" className="inline-flex items-center rounded-md border border-line px-3 py-1.5 text-[calc(12px*var(--ts))] hover:border-line-strong">
                      {en ? "Clear all" : "Limpar tudo"}
                    </Link>
                  </div>
                }
              />
            )
          ) : (
            <ResourceGrid resources={result.items} view={view} locale={locale} />
          )}
        </div>

        {result.pages > 1 && (
          <nav className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-5" aria-label={en ? "Pagination" : "Paginação"}>
            {result.page > 1 ? (
              <Link href={pageHref(result.page - 1)} className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-[calc(12px*var(--ts))] hover:border-line-strong">
                <ChevronLeft size={13} /> {en ? "Previous" : "Anterior"}
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-[calc(12px*var(--ts))] text-fg-faint">
                <ChevronLeft size={13} /> {en ? "Previous" : "Anterior"}
              </span>
            )}

            <span className="font-mono text-[calc(12px*var(--ts))] text-fg-faint sm:hidden">
              {en ? `page ${result.page} of ${result.pages}` : `página ${result.page} de ${result.pages}`}
            </span>
            <div className="hidden items-center gap-1 sm:flex">
              {Array.from({ length: Math.min(result.pages, 7) }, (_, i) => {
                const page = pageWindow(result.page, result.pages, i);
                if (!page) return null;
                return (
                  <Link
                    key={page}
                    href={pageHref(page)}
                    aria-current={page === result.page ? "page" : undefined}
                    className={`inline-flex h-7 min-w-7 items-center justify-center rounded border px-1.5 font-mono text-[calc(12px*var(--ts))] ${
                      page === result.page
                        ? "border-accent/40 bg-accent/10 text-accent"
                        : "border-line text-fg-muted hover:border-line-strong"
                    }`}
                  >
                    {page}
                  </Link>
                );
              })}
            </div>

            {result.page < result.pages ? (
              <Link href={pageHref(result.page + 1)} className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-[calc(12px*var(--ts))] hover:border-line-strong">
                {en ? "Next" : "Seguinte"} <ChevronRight size={13} />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-[calc(12px*var(--ts))] text-fg-faint">
                {en ? "Next" : "Seguinte"} <ChevronRight size={13} />
              </span>
            )}
          </nav>
        )}

        <p className="border-t border-line py-4 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
          {en
            ? "Price and licence are independent fields: an open-source project may require a paid API. The only popularity metrics in the catalogue live in skills, with source and date; for every other resource we do not present numbers we did not measure."
            : "Preço e licença são campos independentes: um projeto open source pode exigir uma API paga. As únicas métricas de popularidade do catálogo estão nas skills, com fonte e data; nos restantes recursos não apresentamos números que não medimos."}
        </p>
      </div>
    </div>
  );
}

function pageWindow(current: number, pages: number, index: number): number | null {
  if (pages <= 7) return index + 1;
  const start = Math.max(1, Math.min(current - 3, pages - 6));
  const page = start + index;
  return page >= 1 && page <= pages ? page : null;
}
