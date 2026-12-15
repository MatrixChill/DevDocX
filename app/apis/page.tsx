import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Braces, FlaskConical, KeyRound, Search, ShieldCheck, Sparkles } from "lucide-react";
import { ResourceMark } from "@/components/resource-mark";
import { getServerLocale } from "@/lib/locale-server";
import {
  APIS,
  API_CATEGORIES,
  API_CATEGORY_LABEL,
  API_STATS,
  type ApiCategory,
  type ApiEntry,
} from "@/lib/data/apis";

const PAGE_SIZE = 12;

const COPY = {
  pt: {
    kicker: "API Hub",
    title: "APIs reais, com as condições à vista.",
    intro:
      "Documentação oficial, autenticação, plano gratuito, CORS e licença dos dados por API. O que o fornecedor não documenta aparece como desconhecido — nunca inventado.",
    search: "Pesquisar API, categoria ou SDK",
    filter: "Filtrar",
    all: "Todas",
    free: "Totalmente gratuitas",
    limited: "Gratuitas com limites",
    freemium: "Freemium",
    paid: "Pagas",
    unknown: "Desconhecido",
    noKey: "Sem chave",
    key: "Com chave",
    cors: "CORS",
    commercial: "Uso comercial",
    playground: "Abrir API Playground",
    docs: "Documentação",
    verified: "verificado",
    empty: "Nenhuma API corresponde a estes filtros.",
    emptyHint: "Limpa um filtro ou explora uma categoria próxima. Nada foi alterado por ti.",
    clear: "Limpar filtros",
    previous: "Anterior",
    next: "Seguinte",
    results: "APIs",
    page: "página",
    conditions: "Condições confirmadas",
    conditionsHint:
      "Os limites numéricos só aparecem quando o fornecedor os publica; mudam com frequência e a data de verificação está em cada ficha.",
  },
  en: {
    kicker: "API Hub",
    title: "Real APIs, with the terms in plain sight.",
    intro:
      "Official documentation, authentication, free tier, CORS and data licence per API. Whatever the vendor does not document is shown as unknown — never invented.",
    search: "Search API, category or SDK",
    filter: "Filter",
    all: "All",
    free: "Fully free",
    limited: "Free with limits",
    freemium: "Freemium",
    paid: "Paid",
    unknown: "Unknown",
    noKey: "No key",
    key: "Key required",
    cors: "CORS",
    commercial: "Commercial use",
    playground: "Open API Playground",
    docs: "Documentation",
    verified: "verified",
    empty: "No API matches these filters.",
    emptyHint: "Clear one filter or explore a nearby category. Nothing was changed for you.",
    clear: "Clear filters",
    previous: "Previous",
    next: "Next",
    results: "APIs",
    page: "page",
    conditions: "Confirmed terms",
    conditionsHint:
      "Numeric limits appear only when the vendor publishes them; they change often and every entry states its verification date.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  return {
    title: en ? "API Hub" : "API Hub",
    description: en
      ? "Discover APIs with official documentation, authentication, free tier, CORS and licence stated per entry."
      : "Descobre APIs com documentação oficial, autenticação, plano gratuito, CORS e licença indicados por ficha.",
    alternates: { canonical: "/apis" },
  };
}

type Params = { q?: string; category?: string; pricing?: string; auth?: string; cors?: string; commercial?: string; card?: string; page?: string };

function hrefFor(params: Params, patch: Partial<Params>) {
  const merged = { ...params, ...patch };
  const search = new URLSearchParams();
  for (const key of ["q", "category", "pricing", "auth", "cors", "commercial", "card", "page"] as const) {
    const value = merged[key];
    if (value && value !== "all") search.set(key, value);
  }
  const query = search.toString();
  return query ? `/apis?${query}` : "/apis";
}

function matches(api: ApiEntry, params: Params) {
  const q = params.q?.trim().toLowerCase() ?? "";
  if (q) {
    const haystack = `${api.name} ${api.summaryPt} ${api.summaryEn} ${api.sdk.join(" ")} ${API_CATEGORY_LABEL[api.category].pt}`.toLowerCase();
    if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false;
  }
  if (params.category && params.category !== "all" && api.category !== params.category) return false;
  if (params.pricing && params.pricing !== "all") {
    if (params.pricing === "free" && api.pricing !== "free") return false;
    if (params.pricing === "limited" && !(api.pricing === "free" && api.freeTier !== "yes") && api.freeTier !== "limited") return false;
    if (params.pricing === "freemium" && api.pricing !== "freemium") return false;
    if (params.pricing === "paid" && api.pricing !== "paid") return false;
  }
  if (params.auth && params.auth !== "all" && api.auth !== params.auth) return false;
  if (params.cors && params.cors !== "all" && api.cors !== params.cors) return false;
  if (params.commercial === "yes" && api.commercial !== "yes") return false;
  // "No card" is a verified claim: an undocumented requirement does not pass.
  if (params.card === "none" && api.cardRequired !== "no") return false;
  return true;
}

function conditionLabel(value: string, en: boolean) {
  if (value === "yes") return en ? "yes" : "sim";
  if (value === "no") return en ? "no" : "não";
  if (value === "limited") return en ? "limited" : "limitado";
  if (value === "check") return en ? "check terms" : "ver termos";
  return en ? "unknown" : "desconhecido";
}

export default async function ApisPage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;

  const filtered = APIS.filter((api) => matches(api, params));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(pages, Math.max(1, Number(params.page ?? 1) || 1));
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const activeFilters = ["q", "category", "pricing", "auth", "cors", "commercial", "card"].filter(
    (key) => params[key as keyof Params] && params[key as keyof Params] !== "all",
  ).length;

  return (
    <main className="mx-auto max-w-[1180px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><Braces size={10} /> {copy.kicker}</span>
        <span className="badge">
          {activeFilters > 0
            ? `${filtered.length} ${en ? "of" : "de"} ${APIS.length} ${copy.results}`
            : `${APIS.length} ${copy.results}`}
        </span>
        <span className="badge"><ShieldCheck size={10} /> {copy.verified} {APIS[0]?.verifiedAt}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[24ch] text-[clamp(2rem,4.4vw,3.2rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[70ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/apis/playground" className="inline-flex items-center gap-2 rounded-lg border border-accent/50 bg-accent/10 px-3 py-2 text-[12px] font-medium text-accent">
          <FlaskConical size={14} /> {copy.playground}
        </Link>
        <Link href="/apis?pricing=free&auth=none" className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-[12px] text-fg-muted hover:border-line-strong hover:text-fg">
          <Sparkles size={14} /> {en ? "No key, no payment" : "Sem chave, sem pagamento"}
        </Link>
        <Link href="/apis?cors=yes" className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-[12px] text-fg-muted hover:border-line-strong hover:text-fg">
          <KeyRound size={14} /> CORS {en ? "friendly" : "disponível"}
        </Link>
      </div>

      <dl className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: copy.free, value: API_STATS.free, hint: en ? "no paid tier required" : "sem plano pago" },
          { label: copy.freemium, value: API_STATS.freemium, hint: en ? "free tier documented" : "nível gratuito documentado" },
          { label: copy.noKey, value: API_STATS.noKey, hint: en ? "usable without a key" : "utilizáveis sem chave" },
          { label: copy.playground, value: API_STATS.playground, hint: en ? "read-only endpoints" : "endpoints de leitura" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-line bg-surface p-4">
            <dt className="text-[11px] uppercase tracking-[0.14em] text-fg-faint">{stat.label}</dt>
            <dd className="mt-1 text-[calc(26px*var(--ts))] font-semibold text-fg">{stat.value}</dd>
            <dd className="text-[11px] text-fg-faint">{stat.hint}</dd>
          </div>
        ))}
      </dl>

      <form action="/apis" method="get" className="mt-8 rounded-xl border border-line bg-surface p-4">
        <div className="grid gap-3 lg:grid-cols-[1.6fr_repeat(3,1fr)_auto]">
          <label className="flex items-center gap-2 rounded-lg border border-line bg-bg px-3 py-2">
            <Search size={14} className="text-fg-faint" />
            <input
              name="q"
              defaultValue={params.q ?? ""}
              placeholder={copy.search}
              className="w-full bg-transparent text-[13px] text-fg outline-none placeholder:text-fg-faint"
              aria-label={copy.search}
            />
          </label>
          <select name="pricing" defaultValue={params.pricing ?? "all"} aria-label={copy.filter} className="rounded-lg border border-line bg-bg px-3 py-2 text-[13px]">
            <option value="all">{copy.all}</option>
            <option value="free">{copy.free}</option>
            <option value="limited">{copy.limited}</option>
            <option value="freemium">{copy.freemium}</option>
            <option value="paid">{copy.paid}</option>
          </select>
          <select name="auth" defaultValue={params.auth ?? "all"} aria-label="Auth" className="rounded-lg border border-line bg-bg px-3 py-2 text-[13px]">
            <option value="all">{en ? "Any auth" : "Qualquer autenticação"}</option>
            <option value="none">{copy.noKey}</option>
            <option value="key">{copy.key}</option>
            <option value="oauth">OAuth</option>
          </select>
          <select name="cors" defaultValue={params.cors ?? "all"} aria-label={copy.cors} className="rounded-lg border border-line bg-bg px-3 py-2 text-[13px]">
            <option value="all">{copy.cors}: {copy.all}</option>
            <option value="yes">{copy.cors}: {en ? "yes" : "sim"}</option>
            <option value="no">{copy.cors}: {en ? "no" : "não"}</option>
            <option value="unknown">{copy.cors}: {copy.unknown}</option>
          </select>
          <button type="submit" className="library-cta justify-center">{copy.filter} <ArrowRight size={14} /></button>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Link
            href={hrefFor(params, { category: "all", page: "1" })}
            className={`rounded-full border px-2.5 py-1 text-[11px] ${!params.category || params.category === "all" ? "border-accent bg-accent/10 text-accent" : "border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg"}`}
          >
            {copy.all}
          </Link>
          {API_CATEGORIES.filter((category) => APIS.some((api) => api.category === category)).map((category: ApiCategory) => (
            <Link
              key={category}
              href={hrefFor(params, { category, page: "1" })}
              className={`rounded-full border px-2.5 py-1 text-[11px] ${params.category === category ? "border-accent bg-accent/10 text-accent" : "border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg"}`}
            >
              {API_CATEGORY_LABEL[category][locale]}
            </Link>
          ))}
          <Link
            href={hrefFor(params, { card: params.card === "none" ? "all" : "none", page: "1" })}
            aria-current={params.card === "none" ? "true" : undefined}
            className={`rounded-full border px-2.5 py-1 text-[11px] ${params.card === "none" ? "border-accent bg-accent/10 text-accent" : "border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg"}`}
          >
            {en ? "No card required" : "Sem cartão obrigatório"}
          </Link>
        </div>
        {activeFilters > 0 && (
          <div className="mt-3 flex items-center gap-3 text-[12px] text-fg-muted">
            <span>{filtered.length} {copy.results}</span>
            <Link href="/apis" className="underline decoration-dotted">{copy.clear}</Link>
          </div>
        )}
      </form>

      {visible.length === 0 ? (
        <section className="mt-8 rounded-xl border border-line bg-surface p-8">
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{copy.empty}</h2>
          <p className="mt-2 text-[13px] text-fg-muted">{copy.emptyHint}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/apis" className="library-cta">{copy.clear}</Link>
            <Link href="/apis?category=weather" className="library-cta library-cta--ghost">{API_CATEGORY_LABEL.weather[locale]}</Link>
            <Link href="/apis?category=llm" className="library-cta library-cta--ghost">{API_CATEGORY_LABEL.llm[locale]}</Link>
          </div>
        </section>
      ) : (
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {visible.map((api) => (
            <li key={api.id}>
              <article className="flex h-full flex-col gap-3 rounded-xl border border-line bg-surface p-4">
                <div className="flex items-start gap-3">
                  <ResourceMark slug={`api-${api.id}`} name={api.name} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-[calc(15px*var(--ts))] font-semibold">
                        <Link href={`/apis/${api.id}`} className="hover:text-accent">{api.name}</Link>
                      </h2>
                      <span className="badge">{API_CATEGORY_LABEL[api.category][locale]}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-fg-muted">{en ? api.summaryEn : api.summaryPt}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  <span className="badge">{api.auth === "none" ? copy.noKey : api.auth === "key" ? copy.key : "OAuth"}</span>
                  <span className="badge">{api.pricing === "free" ? copy.free : api.pricing === "freemium" ? copy.freemium : api.pricing === "paid" ? copy.paid : copy.unknown}</span>
                  <span className="badge">{copy.cors}: {conditionLabel(api.cors, en)}</span>
                  <span className="badge">{copy.commercial}: {conditionLabel(api.commercial, en)}</span>
                </div>
                {api.freeNote && <p className="text-[11px] leading-relaxed text-fg-faint">{api.freeNote}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-3 text-[12px]">
                  <Link href={`/apis/${api.id}`} className="inline-flex items-center gap-1 text-accent">{en ? "Details" : "Ficha"} <ArrowRight size={12} /></Link>
                  <a href={api.docsUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                    {copy.docs} <ArrowUpRight size={11} />
                  </a>
                  {api.playground && (
                    <Link href={`/apis/playground?endpoint=${api.id}`} className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                      Playground <FlaskConical size={11} />
                    </Link>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="mt-8 flex flex-wrap items-center gap-1.5" aria-label={en ? "Pagination" : "Paginação"}>
          <Link
            href={hrefFor(params, { page: String(Math.max(1, current - 1)) })}
            aria-disabled={current === 1}
            className={`inline-flex min-h-9 items-center justify-center rounded-full border border-line px-3 text-[11px] ${current === 1 ? "pointer-events-none opacity-40" : "hover:border-line-strong"}`}
          >
            {copy.previous}
          </Link>
          {Array.from({ length: pages }, (_, index) => index + 1).map((page) => (
            <Link
              key={page}
              href={hrefFor(params, { page: String(page) })}
              className={`inline-flex min-h-9 min-w-9 items-center justify-center rounded-full border px-3 text-[11px] ${page === current ? "border-accent bg-accent/10 text-accent" : "border-line hover:border-line-strong"}`}
              aria-current={page === current ? "page" : undefined}
            >
              {page}
            </Link>
          ))}
          <Link
            href={hrefFor(params, { page: String(Math.min(pages, current + 1)) })}
            aria-disabled={current === pages}
            className={`inline-flex min-h-9 items-center justify-center rounded-full border border-line px-3 text-[11px] ${current === pages ? "pointer-events-none opacity-40" : "hover:border-line-strong"}`}
          >
            {copy.next}
          </Link>
          <span className="ml-2 text-[11px] text-fg-faint">
            {copy.page} {current} / {pages}
          </span>
        </nav>
      )}

      <p className="mt-8 max-w-[80ch] text-[11px] leading-relaxed text-fg-faint">
        <strong className="text-fg-muted">{copy.conditions}.</strong> {copy.conditionsHint}
      </p>
    </main>
  );
}
