import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, GraduationCap, Info } from "lucide-react";
import { RESOURCES, CATALOG_STATS } from "@/lib/catalog";
import { categoryName } from "@/lib/taxonomy";
import { Badge, PricingBadge } from "@/components/ui";
import { getServerLocale } from "@/lib/locale-server";
import { summaryFor } from "@/lib/localized";

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === "en";
  return {
    title: en ? "DevDocX Free — zero-cost alternatives" : "DevDocX Free — alternativas sem custo",
    description: en
      ? "Free and open-source alternatives to paid tools, student benefits and services with a real free plan — without hiding the limits."
      : "Alternativas gratuitas e open source a ferramentas pagas, benefícios para estudantes e serviços com plano gratuito real — sem esconder limites.",
  };
}

export default async function FreePage() {
  const locale = await getServerLocale();
  const en = locale === "en";
  const free = RESOURCES.filter((r) => r.pricing === "free");
  const openWithOptionalCost = RESOURCES.filter((r) => r.licenseGroup === "open" && r.pricing === "freemium");
  const student = RESOURCES.filter((r) => r.pricing === "student");
  const freeTiers = RESOURCES.filter((r) => r.freeTierNotes).slice(0, 12);

  // Paid tool → free alternatives in the same category.
  const swaps = Array.from(
    new Set(RESOURCES.filter((r) => r.pricing === "paid" || r.pricing === "trial").map((r) => r.category)),
  )
    .map((category) => {
      const paid = RESOURCES.filter((r) => r.category === category && (r.pricing === "paid" || r.pricing === "trial"));
      const alternatives = RESOURCES.filter(
        (r) => r.category === category && (r.pricing === "free" || r.pricing === "student") && r.licenseGroup === "open",
      );
      return { category, paid, alternatives };
    })
    .filter((s) => s.paid.length > 0 && s.alternatives.length > 0)
    .slice(0, 8);

  return (
    <div>
      <div data-route="tools" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-10">
          <p className="kicker">DevDocX Free</p>
          <h1 className="display mt-3 max-w-[26ch] text-[calc(38px*var(--ts))] leading-[1.02] sm:text-[calc(52px*var(--ts))]">
            {en ? "Free, with the " : "Gratuito, com os "}<span className="text-accent">{en ? "limits" : "limites"}</span>{en ? " written down." : " escritos."}
          </h1>
          <p className="mt-4 max-w-[68ch] text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">
            {en
              ? `${CATALOG_STATS.freeToUse} resources are usable without paying and ${CATALOG_STATS.openSource} are open source. But “open source” and “free” are not synonyms: an open-source CLI may require a paid API. Every entry separates the two axes.`
              : `${CATALOG_STATS.freeToUse} recursos são utilizáveis sem pagar e ${CATALOG_STATS.openSource} têm código aberto. Mas “open source” e “gratuito” não são sinónimos: uma CLI open source pode exigir uma API paga. Cada entrada separa os dois eixos.`}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/explore?pricing=free" className="inline-flex h-8 items-center rounded-md bg-accent px-3 text-[calc(12px*var(--ts))] font-semibold text-accent-ink">
              {en ? `See ${free.length} free` : `Ver ${free.length} gratuitos`}
            </Link>
            <Link href="/explore?license=open" className="inline-flex h-8 items-center rounded-md border border-line px-3 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg">
              {en ? "Open source only" : "Apenas open source"}
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] space-y-10 px-5 py-8">
        <section>
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="display text-2xl">{en ? "Alternatives to paid tools" : "Alternativas a ferramentas pagas"}</h2>
              <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">
                {en ? "Matched by category, not by perfect functional equivalence." : "Correspondência por categoria, não por equivalência funcional perfeita."}
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {swaps.map((swap) => (
              <div key={swap.category} className="rounded-lg border border-line bg-surface p-4">
                <p className="kicker">{categoryName(swap.category, locale)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[calc(12px*var(--ts))]">
                  <span className="text-fg-faint">{en ? "instead of" : "em vez de"}</span>
                  {swap.paid.map((p) => (
                    <Link key={p.slug} href={`/resources/${p.slug}`} className="text-fg-muted line-through decoration-danger/50 hover:text-fg">
                      {p.name}
                    </Link>
                  ))}
                </div>
                <ul className="mt-2.5 space-y-1.5">
                  {swap.alternatives.slice(0, 4).map((a) => (
                    <li key={a.slug} className="flex items-center gap-2 text-[calc(12px*var(--ts))]">
                      <span className="text-accent">→</span>
                      <Link href={`/resources/${a.slug}`} className="hover:text-accent">{a.name}</Link>
                      <Badge tone="ok">{a.license}</Badge>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="display text-2xl">{en ? "For students" : "Para estudantes"}</h2>
          <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">
            {en ? "Real programmes, almost always requiring institutional verification." : "Programas reais, quase sempre com verificação institucional obrigatória."}
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {student.map((r) => (
              <Link
                key={r.slug}
                href={`/resources/${r.slug}`}
                className="flex items-start gap-3 rounded-lg border border-line bg-surface p-3 transition hover:border-line-strong"
              >
                <GraduationCap size={15} className="mt-0.5 shrink-0 text-accent" />
                <div>
                  <p className="text-[calc(12.5px*var(--ts))] font-medium">{r.name}</p>
                  <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{r.freeTierNotes ?? summaryFor(r, locale)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="display text-2xl">{en ? "Free plans with stated limits" : "Planos gratuitos com limites declarados"}</h2>
          <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">
            {en ? "No invented “unlimited”: these are the limits the official sources document." : "Sem “ilimitado” inventado: estes são os limites que as fontes oficiais documentam."}
          </p>
          <ul className="mt-4 divide-y divide-line rounded-lg border border-line">
            {freeTiers.map((r) => (
              <li key={r.slug} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5">
                <Link href={`/resources/${r.slug}`} className="text-[calc(12.5px*var(--ts))] font-medium hover:text-accent">
                  {r.name}
                </Link>
                <PricingBadge pricing={r.pricing} locale={locale} />
                <span className="min-w-0 flex-1 text-[calc(12px*var(--ts))] text-fg-muted">{r.freeTierNotes}</span>
                <a href={r.url} target="_blank" rel="noreferrer noopener" className="text-fg-faint hover:text-fg" aria-label={`${en ? "Open" : "Abrir"} ${r.name}`}>
                  <ArrowUpRight size={12} />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-line bg-surface p-5">
          <div className="flex items-start gap-2">
            <Info size={14} className="mt-0.5 shrink-0 text-fg-faint" />
            <div>
              <h2 className="text-[calc(13px*var(--ts))] font-semibold">{en ? "Open source with an optional cost" : "Open source com custo opcional"}</h2>
              <p className="mt-1 max-w-[70ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                {en
                  ? `${openWithOptionalCost.length} projects are open source and offer a paid hosted service. You can run the community version without paying; the managed convenience is the commercial product.`
                  : `${openWithOptionalCost.length} projetos têm código aberto e um serviço alojado pago. Podes correr a versão comunitária sem pagar; a conveniência gerida é o produto comercial.`}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {openWithOptionalCost.slice(0, 14).map((r) => (
                  <Link
                    key={r.slug}
                    href={`/resources/${r.slug}`}
                    className="rounded-full border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:border-line-strong hover:text-fg"
                  >
                    {r.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
