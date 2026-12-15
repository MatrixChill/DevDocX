import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Cloud, Server, ShieldCheck } from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import {
  SERVICES,
  SERVICE_CATEGORIES,
  SERVICE_CATEGORY_LABEL,
  SERVICE_STATS,
  type ServiceCategory,
} from "@/lib/data/services";

const COPY = {
  pt: {
    kicker: "Serviços para programadores",
    title: "Tudo o que precisas para pôr a aplicação a funcionar.",
    intro:
      "Alojamento, bases de dados, autenticação, observabilidade e alternativas auto-alojáveis. Os limites e os preços não são copiados para aqui: cada ficha aponta para a página oficial que os declara.",
    all: "Todas",
    free: "Com plano gratuito",
    selfHost: "Auto-alojável",
    openSource: "Open source",
    freeLabel: { yes: "Plano gratuito", limited: "Plano gratuito limitado", no: "Sem plano gratuito", unknown: "Plano desconhecido" },
    docs: "Documentação",
    pricing: "Preços e limites",
    alternatives: "Alternativas",
    empty: "Nenhum serviço corresponde a estes filtros.",
    emptyHint: "Remove um filtro ou volta à lista completa. Os filtros continuam visíveis.",
    clear: "Limpar filtros",
    warning: "Um plano gratuito não significa uso comercial permitido. Confirma sempre os termos antes de publicar.",
  },
  en: {
    kicker: "Developer services",
    title: "Everything needed to put the application online.",
    intro:
      "Hosting, databases, authentication, observability and self-hostable alternatives. Limits and prices are not copied here: each entry points to the official page that states them.",
    all: "All",
    free: "Has a free plan",
    selfHost: "Self-hostable",
    openSource: "Open source",
    freeLabel: { yes: "Free plan", limited: "Limited free plan", no: "No free plan", unknown: "Plan unknown" },
    docs: "Documentation",
    pricing: "Pricing and limits",
    alternatives: "Alternatives",
    empty: "No service matches these filters.",
    emptyHint: "Remove a filter or return to the full list. The filters stay visible.",
    clear: "Clear filters",
    warning: "A free plan does not mean commercial use is allowed. Always check the terms before publishing.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  return {
    title: en ? "Developer services" : "Serviços para programadores",
    description: en
      ? "Hosting, databases, auth, storage, monitoring and CI/CD with official pricing links and self-hostable options."
      : "Alojamento, bases de dados, autenticação, armazenamento, monitorização e CI/CD com ligações oficiais e opções auto-alojáveis.",
    alternates: { canonical: "/services" },
  };
}

type Params = { category?: string; free?: string; self?: string };

function hrefFor(params: Params, patch: Partial<Params>) {
  const merged = { ...params, ...patch };
  const search = new URLSearchParams();
  if (merged.category && merged.category !== "all") search.set("category", merged.category);
  if (merged.free) search.set("free", merged.free);
  if (merged.self) search.set("self", merged.self);
  const query = search.toString();
  return query ? `/services?${query}` : "/services";
}

export default async function ServicesPage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale];
  const params = await searchParams;

  const freeOnly = params.free === "1";
  const selfOnly = params.self === "1";
  const visible = SERVICES.filter((service) => {
    if (params.category && params.category !== "all" && service.category !== params.category) return false;
    if (freeOnly && service.freeTier !== "yes" && service.freeTier !== "limited") return false;
    if (selfOnly && !service.selfHostable) return false;
    return true;
  });

  return (
    <main className="mx-auto max-w-[1120px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><Server size={10} /> {copy.kicker}</span>
        <span className="badge">{SERVICE_STATS.total} {en ? "services" : "serviços"}</span>
        <span className="badge">{SERVICE_STATS.categories} {en ? "categories" : "categorias"}</span>
        <span className="badge">{SERVICE_STATS.selfHostable} {en ? "self-hostable" : "auto-alojáveis"}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[26ch] text-[clamp(2rem,4.4vw,3.1rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[70ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>

      <div className="mt-6 flex flex-wrap gap-1.5">
        <Link href={hrefFor(params, { category: "all" })} className={`badge ${!params.category || params.category === "all" ? "badge--accent" : ""}`}>
          {copy.all}
        </Link>
        {SERVICE_CATEGORIES.map((category: ServiceCategory) => (
          <Link key={category} href={hrefFor(params, { category })} className={`badge ${params.category === category ? "badge--accent" : ""}`}>
            {SERVICE_CATEGORY_LABEL[category][locale]}
          </Link>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-[12px]">
        <Link href={hrefFor(params, { free: freeOnly ? undefined : "1" })} className={`inline-flex items-center gap-1 ${freeOnly ? "text-accent" : "text-fg-muted hover:text-fg"}`}>
          <Cloud size={12} /> {copy.free}
        </Link>
        <Link href={hrefFor(params, { self: selfOnly ? undefined : "1" })} className={`inline-flex items-center gap-1 ${selfOnly ? "text-accent" : "text-fg-muted hover:text-fg"}`}>
          <ShieldCheck size={12} /> {copy.selfHost}
        </Link>
      </div>

      {visible.length === 0 ? (
        <section className="mt-8 rounded-xl border border-line bg-surface p-8">
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{copy.empty}</h2>
          <p className="mt-2 text-[13px] text-fg-muted">{copy.emptyHint}</p>
          <Link href="/services" className="library-cta mt-4 inline-flex">{copy.clear}</Link>
        </section>
      ) : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {visible.map((service) => (
            <li key={service.id} className="flex flex-col rounded-xl border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[calc(15px*var(--ts))] font-semibold">{service.name}</h2>
                  <p className="text-[11px] text-fg-faint">{SERVICE_CATEGORY_LABEL[service.category][locale]}</p>
                </div>
                <span className={`badge shrink-0 ${service.freeTier === "yes" || service.freeTier === "limited" ? "badge--accent" : ""}`}>
                  {copy.freeLabel[service.freeTier]}
                </span>
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">{en ? service.summaryEn : service.summaryPt}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {service.openSource && <span className="badge">{copy.openSource}</span>}
                {service.selfHostable && <span className="badge">{copy.selfHost}</span>}
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-fg-faint">{en ? service.noteEn : service.notePt}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-[12px]">
                <a href={service.pricingUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                  {copy.pricing} <ArrowUpRight size={12} />
                </a>
                <a href={service.docsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                  {copy.docs} <ArrowUpRight size={12} />
                </a>
              </div>
              {service.alternatives.length > 0 && (
                <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[11.5px] text-fg-faint">
                  {copy.alternatives}:
                  {service.alternatives.map((id) => {
                    const other = SERVICES.find((candidate) => candidate.id === id);
                    return other ? (
                      <Link key={id} href={`/services?category=${other.category}`} className="badge">{other.name}</Link>
                    ) : (
                      <span key={id} className="badge">{id}</span>
                    );
                  })}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-8 max-w-[80ch] text-[12px] text-fg-faint">{copy.warning}</p>
    </main>
  );
}
