import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Boxes, Image as ImageIcon, Languages, ShieldCheck } from "lucide-react";
import { CATALOG_STATS, RESOURCES } from "@/lib/catalog";
import { DESIGN_COMPONENTS } from "@/lib/components";
import { EFFECT_ENTRIES } from "@/lib/effect-atlas";
import { brandCoverage } from "@/lib/brand";
import { LIBRARY_ITEMS, LIBRARY_KINDS, LIBRARY_STATS, kindLabel, libraryPreviewModeLabel } from "@/lib/library";
import { LIBRARY_SOURCES, librarySourceName } from "@/lib/library-sources";
import { PREVIEW_KINDS, previewKindCounts, previewKindLabel, type PreviewKind } from "@/lib/preview";
import { CAPTURE_STATS, captureFor } from "@/lib/preview-captures";
import { STATS } from "@/lib/stats";
import "../library.css";
import "./coverage.css";

const COPY = {
  pt: {
    kicker: "Biblioteca · Cobertura",
    title: "O que está coberto, o que está em falta.",
    intro:
      "Uma auditoria do inventário, não uma campanha de marketing. Cada linha conta o que existe hoje no repositório: demonstrações próprias, fontes externas, marcas resolvidas e tipos de pré-visualização.",
    back: "Voltar à biblioteca",
    library: "Biblioteca universal",
    total: "itens da biblioteca",
    interactive: "demonstrações próprias",
    external: "fontes externas",
    translated: "traduzidos PT/EN",
    audit: "Auditoria completa dos previews",
    auditHint:
      "Cada recurso é contado uma vez. «Demo local» corre no browser; «sem demo local» reúne a composição própria ilustrativa e a referência externa que abre o original. As duas colunas somam o total. Uma «captura autêntica» é uma imagem real do site público, com data e fonte, e nunca é apresentada como demo interativa.",
    auditKind: "Tipo",
    auditTotal: "Total",
    auditDemo: "Demo local",
    auditOther: "Sem demo local",
    brandMath:
      "A soma fecha: marcas associadas + revisões sem marca aplicável + por investigar = total do catálogo. Associação não é uma confirmação individual.",
    captures: "Capturas autênticas de websites",
    capturesHint:
      "Imagens obtidas dos sites públicos, com desktop e mobile quando existem. Uma página que bloqueia o acesso fica marcada como pendente: não é substituída por um desenho nem escondida.",
    capturesStored: "registos no manifesto",
    capturesFiles: "ficheiros guardados",
    capturesValid: "capturas válidas",
    capturesPresented: "apresentadas na biblioteca",
    capturesMobile: "com vista mobile",
    capturesBlocked: "bloqueadas ou falhadas",
    capturesPending:
      "As restantes referências mantêm a ligação oficial e um preview pendente identificado. Nenhum esqueleto conta como demonstração.",
    modes: "Modalidades de pré-visualização",
    modesHint:
      "A modalidade descreve a relação entre o DevDocX e a demonstração. Nenhuma modalidade afirma ser uma captura do produto original.",
    kinds: "Tipos de pré-visualização do catálogo",
    kindsHint:
      "O catálogo geral usa dezasseis tipos de representação ilustrativa, exemplo oficial, diagrama ou referência. Cada recurso declara o seu tipo no próprio registo.",
    brands: "Cobertura de marcas",
    brandsHint:
      "Marca oficial vem de SVG Logos, Devicon ou Simple Icons com licença declarada. Um monograma nunca prova que a marca não existe.",
    brandOfficial: "recursos com marca associada",
    brandNoMark: "sem marca aplicável (revisto)",
    brandUnresolved: "por investigar",
    brandMarks: "SVGs locais",
    brandMonogram: "sem associação (monograma)",
    sources: "Fontes catalogadas",
    sourcesHint: "Cada linha é a contagem real de entradas daquela fonte neste repositório — não a totalidade da biblioteca original.",
    sourceName: "Fonte",
    sourceCount: "Entradas",
    sourcePreview: "Próprias",
    sourceExternal: "Externas",
    sourceCategories: "Famílias",
    local: "Demonstrações locais",
    localHint: "Cada demonstração é uma implementação própria; bibliotecas citadas mantêm as suas licenças.",
    effects: "efeitos no Effect Atlas",
    components: "componentes com demo",
    note: "Este relatório é gerado a partir dos dados do repositório. Não é uma promessa de cobertura futura e não inclui bibliotecas que ainda não foram catalogadas.",
  },
  en: {
    kicker: "Library · Coverage",
    title: "What is covered, what is missing.",
    intro:
      "An audit of the inventory, not a marketing page. Every row counts what exists in the repository today: our own demonstrations, external sources, resolved brand marks and preview types.",
    back: "Back to the library",
    library: "Universal library",
    total: "library items",
    interactive: "our own demos",
    external: "external sources",
    translated: "translated PT/EN",
    audit: "Audit of preview modes",
    auditHint:
      "Every resource is counted once. “Local demo” runs in the browser; “no local demo” combines our illustrative study and an external reference that opens the original. The two columns sum to the total. An authentic capture is a real image of the public site, with date and source, and is never presented as an interactive demo.",
    auditKind: "Kind",
    auditTotal: "Total",
    auditDemo: "Local demo",
    auditOther: "No local demo",
    brandMath:
      "The sum closes: associated marks + reviewed no-mark + unresolved = catalogue total. An association is not an individual confirmation.",
    captures: "Authentic website captures",
    capturesHint:
      "Images obtained from public sites, with desktop and mobile when available. A page that blocks access stays marked as pending: it is replaced by neither a drawing nor silence.",
    capturesStored: "manifest records",
    capturesFiles: "stored files",
    capturesValid: "valid captures",
    capturesPresented: "shown in the library",
    capturesMobile: "with a mobile view",
    capturesBlocked: "blocked or failed",
    capturesPending:
      "The remaining references keep their official link and an identified pending preview. No skeleton counts as a demonstration.",
    modes: "Preview modes",
    modesHint:
      "The mode describes the relationship between DevDocX and the demonstration. No mode claims to be a capture of the original product.",
    kinds: "Catalogue preview types",
    kindsHint:
      "The general catalogue uses sixteen types of illustrative representation, official example, diagram or reference. Every resource declares its type in its own record.",
    brands: "Brand coverage",
    brandsHint:
      "Official marks come from SVG Logos, Devicon or Simple Icons with a declared licence. A monogram never proves the brand does not exist.",
    brandOfficial: "resources with an associated mark",
    brandNoMark: "no mark applicable (reviewed)",
    brandUnresolved: "still to investigate",
    brandMarks: "local SVGs",
    brandMonogram: "no association (monogram)",
    sources: "Catalogued sources",
    sourcesHint: "Every row is the real count of entries from that source in this repository — not the upstream library in full.",
    sourceName: "Source",
    sourceCount: "Entries",
    sourcePreview: "Own demos",
    sourceExternal: "External",
    sourceCategories: "Families",
    local: "Local demonstrations",
    localHint: "Each demonstration is our own implementation; referenced libraries keep their own licences.",
    effects: "effects in the Effect Atlas",
    components: "components with a demo",
    note: "This report is generated from the repository data. It is not a promise of future coverage and does not include libraries that have not been catalogued yet.",
  },
} as const;

async function localeFromCookie() {
  const value = (await cookies()).get("ddx-locale")?.value;
  return value === "en" ? "en" : "pt";
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await localeFromCookie();
  const title = locale === "en" ? "Library coverage and limits" : "Cobertura e limites da biblioteca";
  return {
    title,
    description:
      locale === "en"
        ? "Honest coverage of the universal library: preview modes, preview types, brand marks, translations and catalogued sources."
        : "Cobertura honesta da biblioteca universal: modalidades e tipos de preview, marcas, traduções e fontes catalogadas.",
    alternates: { canonical: "/library/coverage" },
  };
}

export default async function CoveragePage() {
  const locale = await localeFromCookie();
  const copy = COPY[locale];
  const modes = (["interactive", "authorized", "audiovisual", "external"] as const).map((mode) => ({
    mode,
    count: LIBRARY_ITEMS.filter((item) => item.preview === mode).length,
  }));
  const kinds = previewKindCounts(RESOURCES);
  const brands = brandCoverage(RESOURCES);
  const total = LIBRARY_ITEMS.length;
  const kindAudit = LIBRARY_KINDS.map((kind) => {
    const rows = LIBRARY_ITEMS.filter((item) => item.kind === kind);
    const demo = rows.filter((item) => item.demo).length;
    return {
      kind,
      total: rows.length,
      demo,
      other: rows.length - demo,
    };
  });
  const presentedCaptures = new Set(
    LIBRARY_ITEMS.map((item) => captureFor(item.sourceUrl)?.id).filter((id): id is string => Boolean(id)),
  ).size;

  return (
    <main className="coverage-page">
      <header className="coverage-hero">
        <div className="coverage-hero__inner">
          <Link href="/library" className="coverage-back">
            <ArrowLeft size={13} /> {copy.back}
          </Link>
          <p className="kicker">{copy.kicker}</p>
          <h1>{copy.title}</h1>
          <p className="coverage-intro">{copy.intro}</p>
          <dl className="coverage-stats">
            <div>
              <dt><Boxes size={13} /> {copy.total}</dt>
              <dd>{total}</dd>
            </div>
            <div>
              <dt><ImageIcon size={13} /> {copy.interactive}</dt>
              <dd>{LIBRARY_STATS.interactive}</dd>
            </div>
            <div>
              <dt><ArrowUpRight size={13} /> {copy.external}</dt>
              <dd>{LIBRARY_STATS.external}</dd>
            </div>
            <div>
              <dt><Languages size={13} /> {copy.translated}</dt>
              <dd>{LIBRARY_STATS.translated}/{total}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="coverage-body">
        <section aria-labelledby="coverage-inventory">
          <div className="coverage-section__head">
            <h2 id="coverage-inventory">{locale === "en" ? "Current inventory" : "Inventário atual"}</h2>
            <p>
              {locale === "en"
                ? "Each figure comes from one dataset: the general catalogue and the universal library are distinct collections, and icons are counted separately from tools."
                : "Cada valor vem de um só conjunto de dados: o catálogo geral e a biblioteca universal são coleções distintas, e os ícones são contados à parte das ferramentas."}
            </p>
          </div>
          <dl className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {[
              { label: locale === "en" ? "Catalogue" : "Catálogo", value: STATS.catalogue.unique },
              { label: locale === "en" ? "Creative library" : "Biblioteca criativa", value: STATS.library.total },
              { label: locale === "en" ? "Packages" : "Pacotes", value: STATS.packages },
              { label: locale === "en" ? "APIs" : "APIs", value: STATS.apis },
              { label: "SDKs", value: STATS.sdks },
              { label: locale === "en" ? "Services" : "Serviços", value: STATS.services },
              { label: locale === "en" ? "Communities" : "Comunidades", value: STATS.communities },
              { label: locale === "en" ? "Documentation" : "Documentação", value: STATS.documentation },
              { label: locale === "en" ? "Open source" : "Open source", value: STATS.repositories },
              { label: locale === "en" ? "Project ideas" : "Ideias de projeto", value: STATS.ideas },
              { label: "Skills", value: STATS.skills },
              { label: "MCPs", value: STATS.mcps },
              { label: "Prompts", value: STATS.prompts },
              { label: locale === "en" ? "Brand marks" : "Marcas com SVG", value: STATS.brands.marks },
              { label: locale === "en" ? "Icons (separate)" : "Ícones (à parte)", value: STATS.icons },
              { label: locale === "en" ? "Captures shown" : "Capturas apresentadas", value: presentedCaptures },
            ].map((entry) => (
              <div key={entry.label} className="rounded-xl border border-line bg-surface p-4">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-fg-faint">{entry.label}</dt>
                <dd className="mt-1 font-mono text-[calc(22px*var(--ts))] font-semibold text-fg">{entry.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="coverage-modes">
          <div className="coverage-section__head">
            <h2 id="coverage-modes">{copy.modes}</h2>
            <p>{copy.modesHint}</p>
          </div>
          <ul className="coverage-modes">
            {modes.map((entry) => (
              <li key={entry.mode} data-mode={entry.mode}>
                <span>{libraryPreviewModeLabel(entry.mode, locale)}</span>
                <strong>{entry.count}</strong>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="coverage-captures">
          <div className="coverage-section__head">
            <h2 id="coverage-captures">{COPY[locale].captures}</h2>
            <p>{COPY[locale].capturesHint}</p>
          </div>
          <dl className="grid gap-2 sm:grid-cols-3">
            {[
              { label: COPY[locale].capturesStored, value: CAPTURE_STATS.total },
              { label: COPY[locale].capturesFiles, value: CAPTURE_STATS.storedFiles },
              { label: COPY[locale].capturesValid, value: CAPTURE_STATS.valid },
              { label: COPY[locale].capturesPresented, value: presentedCaptures },
              { label: COPY[locale].capturesMobile, value: CAPTURE_STATS.mobile },
              { label: COPY[locale].capturesBlocked, value: CAPTURE_STATS.blocked + CAPTURE_STATS.failed },
            ].map((entry) => (
              <div key={entry.label} className="rounded-xl border border-line bg-surface p-4">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-fg-faint">{entry.label}</dt>
                <dd className="mt-1 text-[calc(24px*var(--ts))] font-semibold text-fg">{entry.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-[11px] text-fg-faint">
            {COPY[locale].capturesPending} · {CAPTURE_STATS.generatedAt}
          </p>
        </section>

        <section aria-labelledby="coverage-audit">
          <div className="coverage-section__head">
            <h2 id="coverage-audit">{copy.audit}</h2>
            <p>{copy.auditHint}</p>
          </div>
          <div className="coverage-table-scroll">
            <table className="coverage-table">
              <thead>
                <tr>
                  <th scope="col">{copy.auditKind}</th>
                  <th scope="col">{copy.auditTotal}</th>
                  <th scope="col">{copy.auditDemo}</th>
                  <th scope="col">{copy.auditOther}</th>
                </tr>
              </thead>
              <tbody>
                {kindAudit.map((row) => (
                  <tr key={row.kind}>
                    <th scope="row">{kindLabel(row.kind, locale)}</th>
                    <td>{row.total}</td>
                    <td>{row.demo}</td>
                    <td>{row.other}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="coverage-kinds">
          <div className="coverage-section__head">
            <h2 id="coverage-kinds">{copy.kinds}</h2>
            <p>{copy.kindsHint}</p>
          </div>
          <div className="coverage-kinds">
            {PREVIEW_KINDS.map((kind: PreviewKind) => (
              <div key={kind} className="coverage-kind">
                <span>{previewKindLabel(kind, locale)}</span>
                <strong>{kinds[kind]}</strong>
                <span className="coverage-kind__bar" aria-hidden="true" style={{ ["--value" as string]: `${Math.round((kinds[kind] / Math.max(1, RESOURCES.length)) * 100)}%` }} />
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="coverage-brands">
          <div className="coverage-section__head">
            <h2 id="coverage-brands">{copy.brands}</h2>
            <p>{copy.brandsHint}</p>
          </div>
          <dl className="coverage-brands">
            <div>
              <dt>{copy.brandOfficial}</dt>
              <dd>{brands.branded}<small>/{brands.total}</small></dd>
            </div>
            <div>
              <dt>{copy.brandMonogram}</dt>
              <dd>{brands.fallback}</dd>
            </div>
            <div>
              <dt>{copy.brandNoMark}</dt>
              <dd>{brands.reviewedNoMark}</dd>
            </div>
            <div>
              <dt>{copy.brandUnresolved}</dt>
              <dd>{brands.unresolved}</dd>
            </div>
            <div>
              <dt>{copy.brandMarks}</dt>
              <dd>{brands.marks}</dd>
            </div>
          </dl>
          <p className="coverage-note">
            <ShieldCheck size={12} /> {brands.branded} + {brands.reviewedNoMark} + {brands.unresolved} = {brands.total}. {copy.brandMath}
          </p>
          <p className="coverage-note">
            <ShieldCheck size={12} /> {locale === "en"
              ? "Official colour marks are never tinted; only monochrome marks are inverted once per theme."
              : "Marcas a cor oficial nunca são tingidas; só as monocromáticas são invertidas uma vez por tema."}
          </p>
        </section>

        <section aria-labelledby="coverage-sources">
          <div className="coverage-section__head">
            <h2 id="coverage-sources">{copy.sources}</h2>
            <p>{copy.sourcesHint}</p>
          </div>
          <div className="coverage-table-scroll">
            <table className="coverage-table">
              <thead>
                <tr>
                  <th scope="col">{copy.sourceName}</th>
                  <th scope="col">{copy.sourceCount}</th>
                  <th scope="col">{copy.sourcePreview}</th>
                  <th scope="col">{copy.sourceExternal}</th>
                  <th scope="col">{copy.sourceCategories}</th>
                </tr>
              </thead>
              <tbody>
                {LIBRARY_SOURCES.map((source) => (
                  <tr key={source.key}>
                    <th scope="row">
                      <Link href={`/library/source/${source.key}`}>{librarySourceName(source, locale)}</Link>
                    </th>
                    <td>{source.count}</td>
                    <td>{source.previews.interactive}</td>
                    <td>{source.previews.external + source.previews.authorized + source.previews.audiovisual}</td>
                    <td>{source.categories.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="coverage-local">
          <div className="coverage-section__head">
            <h2 id="coverage-local">{copy.local}</h2>
            <p>{copy.localHint}</p>
          </div>
          <div className="coverage-local">
            <div>
              <strong>{EFFECT_ENTRIES.length}</strong>
              <span>{copy.effects}</span>
            </div>
            <div>
              <strong>{DESIGN_COMPONENTS.length}</strong>
              <span>{copy.components}</span>
            </div>
            <div>
              <strong>{CATALOG_STATS.installCommands}</strong>
              <span>{locale === "en" ? "official install commands" : "comandos de instalação oficiais"}</span>
            </div>
          </div>
        </section>

        <p className="coverage-footnote">{copy.note}</p>
      </div>
    </main>
  );
}
