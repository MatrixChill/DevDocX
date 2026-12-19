import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ImageOff, Palette, ShieldCheck } from "lucide-react";
import { RESOURCES } from "@/lib/catalog";
import { brandAuditStatus, brandCoverage } from "@/lib/brand";
import { BRANDS, BRAND_SOURCES } from "@/lib/brand-data";
import { EXTRA_BRANDS } from "@/lib/brand-extra";
import { categoryName } from "@/lib/taxonomy";
import { getServerLocale } from "@/lib/locale-server";
import { Badge } from "@/components/ui";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  return {
    title: en ? "Brand coverage" : "Cobertura de logótipos",
    description: en
      ? "Which resources have a locally stored official mark, which are monochrome variants, and which use an explicit category fallback."
      : "Que recursos têm um logótipo oficial guardado localmente, quais são variantes monocromáticas e quais usam um fallback de categoria explícito.",
  };
}

export default async function BrandsPage() {
  const locale = await getServerLocale();
  const en = locale === "en";
  const coverage = brandCoverage(RESOURCES);

  const byCategory = new Map<
    string,
    { total: number; branded: number; noMark: string[]; unresolved: string[] }
  >();
  for (const resource of RESOURCES) {
    const entry = byCategory.get(resource.category) ?? { total: 0, branded: 0, noMark: [], unresolved: [] };
    entry.total += 1;
    const status = brandAuditStatus(resource);
    if (status === "official") entry.branded += 1;
    else if (status === "no-mark") entry.noMark.push(resource.name);
    else entry.unresolved.push(resource.name);
    byCategory.set(resource.category, entry);
  }
  const categories = [...byCategory.entries()]
    .map(([slug, value]) => ({
      slug,
      name: categoryName(slug, en ? "en" : "pt"),
      ...value,
    }))
    .sort((a, b) => b.total - a.total);

  const markEntries: { key: string; title: string; tone: string; sourceLabel: string }[] = [
    ...Object.entries(BRANDS).map(([key, record]) => ({
      key,
      title: record.title,
      tone: record.tone,
      sourceLabel: record.source === "logos" ? "SVG Logos" : record.source === "devicon" ? "Devicon" : "Simple Icons",
    })),
    ...EXTRA_BRANDS.map((entry) => ({
      key: entry.key,
      title: entry.title,
      tone: entry.tone,
      sourceLabel: entry.sourceName,
    })),
  ].sort((a, b) => a.title.localeCompare(b.title));

  return (
    <div>
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1120px] px-5 py-10 sm:py-14">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">
              <ShieldCheck size={10} /> {en ? "local marks only" : "apenas marcas locais"}
            </Badge>
            <Badge tone="outline">{coverage.fetchedAt}</Badge>
          </div>
          <h1 className="hero-type mt-4 max-w-[26ch] text-[clamp(2.1rem,4.6vw,3.4rem)]">
            {en ? "Official marks, never invented." : "Logótipos oficiais, nunca inventados."}
          </h1>
          <p className="mt-4 max-w-[64ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
            {en
              ? "Every mark is copied from an open icon set into a local copy and served by the app; it makes no third-party logo request at runtime. Colour marks keep their original colours. A name with no official mark gets a monogram, not a borrowed logo."
              : "Cada marca é copiada de um conjunto aberto para uma cópia local e servida pela aplicação; não são feitos pedidos de logótipos a terceiros em runtime. As marcas a cores mantêm as cores originais. Um nome sem marca oficial recebe um monograma, não um logótipo emprestado."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 py-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: en ? "with an official mark" : "com marca oficial",
              value: `${coverage.branded}`,
              hint: en ? `of ${coverage.total} resources` : `de ${coverage.total} recursos`,
              tone: "accent" as const,
            },
            {
              label: en ? "reviewed: no brand" : "revistos: sem marca",
              value: `${coverage.reviewedNoMark}`,
              hint: en ? "guides, techniques, concepts" : "guias, técnicas, conceitos",
              tone: "ok" as const,
            },
            {
              label: en ? "still unresolved" : "ainda por investigar",
              value: `${coverage.unresolved}`,
              hint: en ? "official mark not found yet" : "marca oficial ainda não encontrada",
              tone: "warn" as const,
            },
            {
              label: en ? "local SVG marks" : "SVG locais",
              value: `${coverage.marks}`,
              hint: en ? `${coverage.inverted} monochrome variants` : `${coverage.inverted} variantes monocromáticas`,
              tone: "neutral" as const,
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-line bg-surface/50 p-4">
              <p className="font-mono text-[calc(28px*var(--ts))] leading-none tabular-nums">{stat.value}</p>
              <p className="mt-2 text-[calc(12px*var(--ts))] font-medium">{stat.label}</p>
              <p className="mt-0.5 text-[calc(10.5px*var(--ts))] text-fg-faint">{stat.hint}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-3 lg:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface/40 p-4">
            <p className="flex items-center gap-1.5 text-[calc(13px*var(--ts))] font-semibold">
              <Palette size={14} className="text-accent" /> {en ? "Colour" : "Cor"}
            </p>
            <p className="mt-1 font-mono text-[calc(22px*var(--ts))] tabular-nums">{coverage.colourTone}</p>
            <p className="text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
              {en ? "Original brand colours are never tinted green." : "As cores originais das marcas nunca são tingidas de verde."}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface/40 p-4">
            <p className="flex items-center gap-1.5 text-[calc(13px*var(--ts))] font-semibold">
              <CheckCircle2 size={14} className="text-accent" /> {en ? "Dark / light" : "Escuro / claro"}
            </p>
            <p className="mt-1 font-mono text-[calc(22px*var(--ts))] tabular-nums">
              {coverage.darkTone} / {coverage.lightTone}
            </p>
            <p className="text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
              {en ? "Only a single-colour mark is inverted for contrast." : "Apenas uma marca de uma cor é invertida para contraste."}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface/40 p-4">
            <p className="flex items-center gap-1.5 text-[calc(13px*var(--ts))] font-semibold">
              <ImageOff size={14} className="text-copper" /> {en ? "Sources" : "Fontes"}
            </p>
            <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {coverage.logos} {en ? "from SVG Logos" : "do SVG Logos"} · {coverage.devicon}{" "}
              {en ? "from Devicon" : "do Devicon"} · {coverage.simpleIcons} {en ? "from Simple Icons" : "do Simple Icons"}
              {coverage.vendor > 0 ? (
                <> · {coverage.vendor} {en ? "from the vendor repository" : "do repositório do fornecedor"}</>
              ) : null}
            </p>
            <p className="mt-1 text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-faint">
              {en
                ? "Icon-set licences cover the files, not the trademarks; the licence texts are in licenses/brands/. Brand names and logos remain their owners' marks, used only to identify each product."
                : "As licenças dos conjuntos cobrem os ficheiros, não as marcas; os textos estão em licenses/brands/. Nomes e logótipos continuam a pertencer aos respetivos proprietários, usados apenas para identificar cada produto."}
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-[1120px] px-5 py-8">
          <h2 className="display text-[calc(22px*var(--ts))]">{en ? "Coverage by category" : "Cobertura por categoria"}</h2>
          <p className="mt-1 max-w-[70ch] text-[calc(12px*var(--ts))] text-fg-muted">
            {en
              ? "A high count of fallbacks is not a failure: many entries are guides, books or effects without a product mark. The list below is the honest audit of what is missing."
              : "Um número alto de fallbacks não é uma falha: muitas entradas são guias, livros ou efeitos sem marca de produto. A lista abaixo é a auditoria honesta do que falta."}
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-[calc(12px*var(--ts))]">
              <thead>
                <tr className="border-b border-line-strong font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                  <th className="py-2 pr-3 font-normal">{en ? "Category" : "Categoria"}</th>
                  <th className="py-2 pr-3 font-normal">{en ? "With mark" : "Com marca"}</th>
                  <th className="py-2 pr-3 font-normal">{en ? "Total" : "Total"}</th>
                  <th className="py-2 font-normal">{en ? "Fallback" : "Fallback"}</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.slug} className="border-b border-line/70">
                    <td className="py-2 pr-3">
                      <Link href={`/explore?category=${encodeURIComponent(category.slug)}`} className="hover:text-accent">
                        {category.name}
                      </Link>
                    </td>
                    <td className="py-2 pr-3 font-mono tabular-nums text-ok">{category.branded}</td>
                    <td className="py-2 pr-3 font-mono tabular-nums text-fg-muted">{category.total}</td>
                    <td className="py-2 font-mono tabular-nums text-fg-faint">{category.total - category.branded}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface/25">
        <div className="mx-auto max-w-[1120px] px-5 py-8">
          <h2 className="display text-[calc(22px*var(--ts))]">{en ? "Stored marks" : "Marcas guardadas"}</h2>
          <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">
            {en
              ? "Each card is a local SVG. The name is always kept beside the mark; the logo complements the preview and does not replace it."
              : "Cada cartão é um SVG local. O nome fica sempre ao lado da marca; o logótipo complementa o preview e não o substitui."}
          </p>
          <div
            tabIndex={0}
            role="region"
            aria-label={en ? "Stored marks grid" : "Grelha de marcas guardadas"}
            className="mt-4 grid max-h-[520px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {markEntries.map(({ key, title, tone, sourceLabel }) => (
              <div key={key} className="flex items-center gap-2 rounded-lg border border-line bg-surface/60 p-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element -- trusted local brand SVG; the optimizer only accepts raster sources */}
                  <img
                    src={`/brands/${key}.svg`}
                    alt=""
                    width={22}
                    height={22}
                    loading="lazy"
                    decoding="async"
                    data-tone={tone}
                    className="resource-mark__img h-[22px] w-[22px]"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[calc(11.5px*var(--ts))] font-medium">{title}</span>
                  <span className="block truncate font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">
                    {sourceLabel} · {tone}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-[1120px] px-5 py-8">
          <h2 className="display text-[calc(22px*var(--ts))]">{en ? "Fallback audit" : "Auditoria de fallbacks"}</h2>
          <p className="mt-1 max-w-[74ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
            {en
              ? "Two different groups are kept apart. A reviewed no-brand entry is a guide, technique or concept that does not have a product mark. An unresolved entry is a product we have not yet found an authorised mark for; it is not proof that no mark exists. Both use a monogram; no unrelated logo is substituted."
              : "Dois grupos distintos são mantidos separados. Uma entrada revista sem marca é um guia, técnica ou conceito sem marca de produto. Uma entrada por investigar é um produto para o qual ainda não encontrámos uma marca autorizada; isso não prova que a marca não exista. Ambas usam um monograma; nenhum logótipo não relacionado é substituído."}
          </p>
          <div className="mt-4 columns-1 gap-6 sm:columns-2 lg:columns-3">
            {categories
              .filter((category) => category.unresolved.length > 0)
              .map((category) => (
                <div key={category.slug} className="mb-4 break-inside-avoid">
                  <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                    {category.name} · {category.unresolved.length}
                  </p>
                  <p className="mt-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                    {category.unresolved.join(" · ")}
                  </p>
                </div>
              ))}
          </div>
          <div className="mt-6 rounded-xl border border-line bg-surface/40 p-4">
            <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
              {en ? `Reviewed without a product mark · ${coverage.reviewedNoMark}` : `Revistos sem marca de produto · ${coverage.reviewedNoMark}`}
            </p>
            <p className="mt-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
              {categories.flatMap((category) => category.noMark).join(" · ")}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pb-10">
        <div className="rounded-xl border border-dashed border-line-strong p-5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
          <p className="font-semibold text-fg">{en ? "Usage and restrictions" : "Utilização e restrições"}</p>
          <p className="mt-1.5">
            {en
              ? "CC0 covers the icon sets, not the trademarks. Some vendors (Apple, Microsoft, Adobe, Google, Amazon, Meta, Oracle, JetBrains, Unity and others) publish separate brand guidelines. DevDocX uses each mark only to identify the referenced product, at a small size, without alteration of its colours and without suggesting endorsement. If a vendor asks for a mark to be removed, the entry falls back to a monogram."
              : "A CC0 cobre os conjuntos de ícones, não as marcas. Alguns fornecedores (Apple, Microsoft, Adobe, Google, Amazon, Meta, Oracle, JetBrains, Unity e outros) publicam regras de marca separadas. O DevDocX usa cada marca apenas para identificar o produto referenciado, em tamanho pequeno, sem alterar as cores e sem sugerir endorsement. Se um fornecedor pedir a remoção, a entrada passa a monograma."}
          </p>
          <p className="mt-2 font-mono text-[calc(10.5px*var(--ts))] text-fg-faint">
            {BRAND_SOURCES.logos.name} {BRAND_SOURCES.logos.license} · {BRAND_SOURCES.devicon.name}{" "}
            {BRAND_SOURCES.devicon.license} · {BRAND_SOURCES["simple-icons"].name}{" "}
            {BRAND_SOURCES["simple-icons"].version} {BRAND_SOURCES["simple-icons"].license}
          </p>
        </div>
      </section>
    </div>
  );
}
