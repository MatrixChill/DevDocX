import type { Metadata } from "next";
import Link from "next/link";
import { CATALOG_STATS } from "@/lib/catalog";
import { getServerLocale } from "@/lib/locale-server";

const STATES = [
  {
    pt: ["descoberto", "Encontrado numa fonte de descoberta. Não foi confirmado na fonte primária nem teve verificação de link."],
    en: ["discovered", "Found in a discovery source. It has not been confirmed in the primary source, nor has its link been checked."],
  },
  {
    pt: ["normalizado", "URL canónica, nome, categoria e etiquetas atribuídas. Duplicados resolvidos."],
    en: ["normalised", "Canonical URL, name, category and tags assigned. Duplicates resolved."],
  },
  {
    pt: ["em verificação", "Ficha em revisão: link falhou, licença ambígua ou preço por confirmar."],
    en: ["under review", "The record is being reviewed: link failed, ambiguous licence or unconfirmed price."],
  },
  {
    pt: ["link verificado", "O URL oficial respondeu numa verificação automática recente. Isto prova reachability, não segurança nem atualidade."],
    en: ["link verified", "The official URL answered a recent automated check. That proves reachability, not safety or freshness."],
  },
  {
    pt: ["publicado", "Ficha revista por curadoria e visível no catálogo."],
    en: ["published", "The record has been reviewed by curation and is visible in the catalogue."],
  },
  {
    pt: ["necessita de revisão", "Algo mudou: link morto, licença alterada ou informação contraditória."],
    en: ["needs review", "Something changed: a dead link, a different licence or contradictory information."],
  },
  {
    pt: ["arquivado", "Mantido por referência histórica, fora dos resultados por omissão."],
    en: ["archived", "Kept for historical reference, excluded from default results."],
  },
];

const COPY = {
  pt: {
    title: "Curadoria e estados de verificação",
    description: "Como um recurso entra no DevDocX, que verificações passou e o que cada estado significa.",
    kicker: "Documentação · Curadoria",
    heading: "O que “verificado” significa aqui.",
    intro: (stats: typeof CATALOG_STATS) =>
      `O catálogo parte de ${stats.rawRows} linhas e publica ${stats.total} recursos únicos: ${stats.duplicatesSkipped} linhas duplicadas foram resolvidas na construção. Dos recursos publicados, ${stats.linkVerified} têm link verificado, ${stats.needsReview} estão em revisão e ${stats.translated} têm resumo em inglês. Estes números são calculados a partir dos dados, não escritos à mão.`,
    pipeline: "Pipeline",
    pipelineSteps: [
      "Descoberta em fontes primárias (sites oficiais, repositórios) e diretórios reconhecidos.",
      "Normalização: URL canónica, nome, categoria, plataformas, licença e modelo de preço.",
      "Deduplicação por host + caminho, e deteção de nomes repetidos.",
      "Verificação automática de link com concorrência limitada, timeouts e retry controlado.",
      "Revisão editorial: descrição própria, vantagens/limitações derivadas e etiquetas.",
      "Publicação, com data e estado visíveis na ficha.",
    ],
    states: "Estados",
    axes: "Preço e licença são eixos separados",
    axesBody:
      "Um projeto MIT pode exigir uma API paga (Claude Code, Aider). Um produto proprietário pode ser gratuito (Visual Studio Community, LM Studio). O catálogo guarda os dois campos de forma independente e nunca apresenta um CLI open source que precisa de API paga como “totalmente gratuito”.",
    notDone: "O que não fazemos",
    notDoneList: [
      "· Não inventamos downloads, avaliações ou popularidade.",
      "· Não declaramos uma ferramenta segura por responder HTTP 200.",
      "· Não executamos código, skills ou scripts de terceiros durante a investigação.",
      "· Não preenchemos campos desconhecidos por inferência.",
    ],
    report: "Relatório de verificação gerado:",
    reportTail: "(repositório). Candidatos rejeitados e motivos:",
    sources: "fontes",
  },
  en: {
    title: "Curation and verification states",
    description: "How a resource enters DevDocX, which checks it passed and what each state means.",
    kicker: "Documentation · Curation",
    heading: "What “verified” means here.",
    intro: (stats: typeof CATALOG_STATS) =>
      `The catalogue starts from ${stats.rawRows} rows and publishes ${stats.total} unique resources: ${stats.duplicatesSkipped} duplicate rows were resolved while building it. Of the published resources, ${stats.linkVerified} have a verified link, ${stats.needsReview} are under review and ${stats.translated} have an English summary. These numbers are computed from the data, not typed by hand.`,
    pipeline: "Pipeline",
    pipelineSteps: [
      "Discovery in primary sources (official sites, repositories) and recognised directories.",
      "Normalisation: canonical URL, name, category, platforms, licence and pricing model.",
      "Deduplication by host + path, plus detection of repeated names.",
      "Automated link checking with bounded concurrency, timeouts and controlled retries.",
      "Editorial review: our own description, derived strengths/limitations and tags.",
      "Publication, with date and state visible on the record.",
    ],
    states: "States",
    axes: "Price and licence are separate axes",
    axesBody:
      "An MIT project can still require a paid API (Claude Code, Aider). A proprietary product can be free (Visual Studio Community, LM Studio). The catalogue stores both fields independently and never presents an open-source CLI that needs a paid API as “completely free”.",
    notDone: "What we do not do",
    notDoneList: [
      "· We do not invent downloads, ratings or popularity.",
      "· We do not call a tool safe because it answers HTTP 200.",
      "· We do not execute third-party code, skills or scripts during research.",
      "· We do not fill unknown fields by inference.",
    ],
    report: "Generated verification report:",
    reportTail: "(repository). Rejected candidates and reasons:",
    sources: "sources",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function CatalogDocsPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];

  return (
    <div className="mx-auto max-w-[820px] px-5 py-10">
      <p className="kicker">{copy.kicker}</p>
      <h1 className="display mt-2 text-[32px] sm:text-[40px]">{copy.heading}</h1>
      <p className="mt-3 text-[13.5px] leading-relaxed text-fg-muted">{copy.intro(CATALOG_STATS)}</p>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.pipeline}</h2>
      <ol className="mt-3 space-y-2 text-[12.5px] text-fg-muted">
        {copy.pipelineSteps.map((step, index) => (
          <li key={step} className="flex gap-3 rounded border border-line bg-surface px-3 py-2">
            <span className="font-mono text-[11px] text-accent">{String(index + 1).padStart(2, "0")}</span>
            {step}
          </li>
        ))}
      </ol>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.states}</h2>
      <dl className="mt-3 divide-y divide-line rounded-lg border border-line">
        {STATES.map((state) => {
          const [label, meaning] = state[locale];
          return (
            <div key={label} className="grid gap-1 px-3 py-2.5 sm:grid-cols-[160px_1fr]">
              <dt className="font-mono text-[11px] uppercase tracking-wide text-fg">{label}</dt>
              <dd className="text-[12px] leading-relaxed text-fg-muted">{meaning}</dd>
            </div>
          );
        })}
      </dl>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.axes}</h2>
      <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">{copy.axesBody}</p>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.notDone}</h2>
      <ul className="mt-2 space-y-1.5 text-[12.5px] text-fg-muted">
        {copy.notDoneList.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      <p className="mt-8 text-[11.5px] text-fg-faint">
        {copy.report} <code className="font-mono">data/reports/verification.md</code> {copy.reportTail}{" "}
        <Link href="/docs/sources" className="text-accent hover:underline">{copy.sources}</Link>.
      </p>
    </div>
  );
}
