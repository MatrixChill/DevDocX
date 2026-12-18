import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ExternalLink,
  GitBranch,
  Info,
  Minus,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import {
  RESOURCES,
  RESOURCE_BY_SLUG,
} from "@/lib/catalog";
import { CATEGORY_BY_SLUG, categoryLabel, groupById } from "@/lib/taxonomy";
import {
  LICENSE_LABELS,
  LICENSE_LABELS_EN,
  PLATFORM_LABELS,
  PRICING_HINTS,
  PRICING_HINTS_EN,
  PRICING_LABELS,
  PRICING_LABELS_EN,
} from "@/lib/types";

const DIFFICULTY_LABELS = {
  beginner: { pt: "Iniciação", en: "Beginner" },
  intermediate: { pt: "Intermédio", en: "Intermediate" },
  advanced: { pt: "Avançado", en: "Advanced" },
  all: { pt: "Todos os níveis", en: "All levels" },
} as const;

const USE_CLASS_LABELS = {
  recommended: { pt: "Recomendado", en: "Recommended" },
  "dual-use": { pt: "Dupla utilização", en: "Dual use" },
  "threat-analysis": { pt: "Análise de ameaças", en: "Threat analysis" },
  "research-case": { pt: "Caso de investigação", en: "Research case" },
} as const;
import { STYLE_LABELS } from "@/lib/facets";
import { STYLE_BY_ID } from "@/lib/styles";
import { TRAILS } from "@/lib/trails";
import { TRAIL_EN } from "@/lib/trails-en";
import { componentsForTags } from "@/lib/components";
import { PROMPTS } from "@/lib/prompts";
import { PROMPT_EN } from "@/lib/prompts-en";
import { SKILL_SECTION_BY_ID, formatInstalls, reviewFor } from "@/lib/skill-curation";
import { rationaleFor, formatInstallsFor } from "@/lib/skill-curation-en";
import { Badge, PlatformList, PricingBadge } from "@/components/ui";
import { RelationGroups } from "@/components/relation-groups";
import { nextStepsFor, relationGroups } from "@/lib/relations";
import { ResourcePreview } from "@/components/resource-preview";
import { previewFor } from "@/lib/preview";
import { brandForResource } from "@/lib/brand";
import { CopyButton } from "@/components/copy-button";
import { FavoriteButton } from "@/components/favorite-button";
import { ResourceItem } from "@/components/resource-item";
import { ResourceMark } from "@/components/resource-mark";
import { ResourceBackLink } from "@/components/resource-back-link";
import { getServerLocale } from "@/lib/locale-server";
import { summaryFor } from "@/lib/localized";
import { passportFor } from "@/lib/passport";
import { ResourcePassport } from "@/components/resource-passport";
import { AiProfilePanel } from "@/components/ai/ai-profile-panel";
import { PlatformDossier } from "@/components/platform-dossier";
import { aiProfileFor } from "@/lib/ai-expansion";
import { platformDossierFor } from "@/lib/platform-dossiers";
import { AI_RADAR_ITEMS } from "@/lib/ai-radar";
import type { WorkspaceItemKind } from "@/lib/workspace";

export const dynamicParams = false;

export function generateStaticParams() {
  return RESOURCES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const resource = RESOURCE_BY_SLUG.get(slug);
  const locale = await getServerLocale();
  if (!resource) return { title: locale === "en" ? "Resource not found" : "Recurso não encontrado" };
  const summary = summaryFor(resource, locale);
  return {
    title: locale === "en" ? `${resource.name} — pricing, licence and alternatives` : `${resource.name} — preço, licença e alternativas`,
    description: summary,
    alternates: { canonical: `/resources/${resource.slug}` },
    openGraph: {
      title: `${resource.name} · DevDocX`,
      description: summary,
      type: "article",
    },
  };
}

const MAINTENANCE_LABELS = {
  active: { label: "Ativo", tone: "ok" as const },
  steady: { label: "Estável", tone: "neutral" as const },
  dormant: { label: "Inativo", tone: "warn" as const },
  unknown: { label: "Não avaliado", tone: "outline" as const },
};

export default async function ResourcePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const resource = RESOURCE_BY_SLUG.get(slug);
  if (!resource) notFound();
  const locale = await getServerLocale();
  const en = locale === "en";
  const summary = summaryFor(resource, locale);

  const category = CATEGORY_BY_SLUG.get(resource.category);
  const group = category ? groupById(category.group) : undefined;
  const relations = relationGroups(resource, locale);
  const nextSteps = nextStepsFor(resource, locale);
  const preview = previewFor(resource, locale);
  const brand = brandForResource(resource);
  const styleTags = resource.tags.filter((t) => STYLE_BY_ID.has(t));
  const passport = passportFor(resource.slug);
  const aiProfile = aiProfileFor(resource.slug);
  const platformDossier = platformDossierFor(resource.slug);
  const aiProfileAlternatives = aiProfile
    ? aiProfile.alternatives.flatMap((altSlug) => {
        const target = RESOURCE_BY_SLUG.get(altSlug);
        return target ? [{ slug: target.slug, name: target.name }] : [];
      })
    : [];
  const aiWorkspaceKind: WorkspaceItemKind =
    resource.category === "integrations/skills" ? "skill" : resource.category.startsWith("libraries") ? "library" : "tool";
  const passportAlternatives = (passport?.alternatives ?? []).flatMap((altSlug) => {
    const target = RESOURCE_BY_SLUG.get(altSlug);
    return target ? [{ slug: target.slug, name: target.name }] : [];
  });
  const isSkill = resource.category === "integrations/skills";
  const skillReview = isSkill ? reviewFor(resource.slug) : undefined;
  // The Portuguese curation note is not machine-translated. A skill can use its
  // reviewed English rationale; other entries simply omit the note in English.
  const editorialNotes = en
    ? isSkill
      ? rationaleFor(resource.slug, "en")
      : undefined
    : resource.notes;
  const relatedTrails = isSkill
    ? TRAILS.filter((trail) =>
        trail.steps.some((step) =>
          step.resources.some((stepSlug) => {
            const target = RESOURCE_BY_SLUG.get(stepSlug);
            return target ? target.tags.some((tag) => resource.tags.includes(tag)) : false;
          }),
        ),
      ).slice(0, 3)
      .map((trail) => (en && TRAIL_EN[trail.slug] ? { ...trail, title: TRAIL_EN[trail.slug]!.title } : trail))
    : [];
  const relatedComponents = isSkill ? componentsForTags(resource.tags, 3) : [];
  const relatedPrompts = isSkill
    ? PROMPTS.filter((prompt) =>
        prompt.skills.some((skill) => resource.name.toLowerCase().includes(skill.name.toLowerCase().split(" ")[0] ?? "")),
      )
        .filter((prompt) => !en || Boolean(PROMPT_EN[prompt.slug]))
        .slice(0, 3)
    : [];
  const reportUrl = `https://github.com/MatrixChill/DevDocX/issues/new?template=resource-report.yml&title=${encodeURIComponent(
    `Correção: ${resource.name}`,
  )}&resource=${encodeURIComponent(resource.slug)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: resource.name,
    description: summary,
    url: resource.url,
    applicationCategory: category?.nameEn,
    operatingSystem: resource.platforms.includes("web") ? "Web" : resource.platforms.join(", "),
    offers: {
      "@type": "Offer",
      price: resource.pricing === "free" || resource.pricing === "student" ? "0" : undefined,
      priceCurrency: "EUR",
    },
    license: resource.license,
  };

  return (
    <div>
      {/* `<` is escaped so a catalogue value can never close the script tag. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div data-route="catalogue" className="page-hero resource-hero-wrap border-b border-line bg-surface/20">
        <div className="mx-auto max-w-[1240px] px-5 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav className="flex flex-wrap items-center gap-1.5 text-[calc(12.5px*var(--ts))] text-fg-faint" aria-label="Breadcrumb">
              <Link href="/explore" className="hover:text-fg">{en ? "Catalogue" : "Catálogo"}</Link>
              {group && (
                <>
                  <span aria-hidden="true">/</span>
                  <Link href={`/explore?group=${group.id}`} className="hover:text-fg">{en ? group.nameEn : group.name}</Link>
                </>
              )}
              {category && (
                <>
                  <span aria-hidden="true">/</span>
                  <Link href={`/explore?category=${encodeURIComponent(category.slug)}`} className="hover:text-fg">
                    {en ? category.nameEn : category.name}
                  </Link>
                </>
              )}
              {/* The trail ends on the page itself, not on its category. */}
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="text-fg-muted">{resource.name}</span>
            </nav>
            <ResourceBackLink slug={resource.slug} />
          </div>

          <ViewTransition name={`resource-card-${resource.slug}`} share="morph" default="none">
            <div className="resource-hero mt-3">
              <span className="resource-hero__glow" aria-hidden="true" />
              <div className="relative z-[1] flex flex-wrap items-start gap-4 sm:gap-5">
                <ViewTransition name={`resource-logo-${resource.slug}`} share="morph" default="none">
                  <ResourceMark slug={resource.slug} name={resource.name} size={72} className="resource-mark--hero" />
                </ViewTransition>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <ViewTransition name={`resource-title-${resource.slug}`} share="text-morph" default="none">
                      <h1 className="display text-[calc(36px*var(--ts))] leading-[0.95] sm:text-[calc(52px*var(--ts))]">{resource.name}</h1>
                    </ViewTransition>
                    {resource.featured && <Badge tone="accent">{en ? "editorial choice" : "escolha editorial"}</Badge>}
                    {skillReview?.verdict === "promoted" && <Badge tone="accent">{en ? "DevDocX selection" : "seleção DevDocX"}</Badge>}
                    {skillReview?.verdict === "imported" && <Badge tone="outline">{en ? "outside the selection" : "fora da seleção"}</Badge>}
                  </div>
                  <p className="mt-3 max-w-[62ch] text-[calc(15px*var(--ts))] leading-relaxed text-fg-muted">{summary}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <PricingBadge pricing={resource.pricing} freeTierNotes={resource.freeTierNotes} locale={locale} />
                    <Badge tone={resource.licenseGroup === "open" ? "ok" : "outline"}>
                      {resource.licenseGroup === "open" ? resource.license.toUpperCase() : LICENSE_LABELS[resource.licenseGroup]}
                    </Badge>
                    <PlatformList platforms={resource.platforms} max={8} />
                  </div>
                </div>

                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex h-10 items-center gap-1.5 rounded-md bg-accent px-3.5 text-[calc(13px*var(--ts))] font-semibold text-accent-ink hover:brightness-110"
                  >
                    {en ? "Official site" : "Site oficial"} <ExternalLink size={13} />
                  </a>
                  {resource.repo && (
                    <a
                      href={resource.repo}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex h-10 items-center gap-1.5 rounded-md border border-line px-3 text-[calc(13px*var(--ts))] hover:border-line-strong"
                    >
                      <GitBranch size={13} /> {en ? "Repository" : "Repositório"}
                    </a>
                  )}
                  <FavoriteButton slug={resource.slug} name={resource.name} />
                </div>
              </div>
            </div>
          </ViewTransition>
        </div>
      </div>

      <div className="resource-detail-body mx-auto grid max-w-[1120px] gap-8 px-5 py-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-8">
          <section aria-labelledby="resource-preview-title">
            <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="kicker">{en ? "How this preview works" : "Como funciona este preview"}</p>
                <h2 id="resource-preview-title" className="display mt-1 text-[calc(20px*var(--ts))]">
                  {en ? "A local, labelled representation" : "Uma representação local e identificada"}
                </h2>
              </div>
              <span className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                {preview.label}
              </span>
            </div>
            <div className="overflow-hidden rounded-xl border border-line">
              <ResourcePreview resource={resource} spec={preview} brand={brand} locale={en ? "en" : "pt"} />
            </div>
            <p className="mt-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">{preview.attribution}</p>
          </section>

          {aiProfile && (
            <AiProfilePanel
              profile={aiProfile}
              slug={resource.slug}
              name={resource.name}
              url={resource.url}
              kind={aiWorkspaceKind}
              alternatives={aiProfileAlternatives}
              apiItems={AI_RADAR_ITEMS}
            />
          )}

          {platformDossier && !aiProfile && (
            <PlatformDossier slug={resource.slug} locale={locale} />
          )}
          {platformDossier && aiProfile && (
            <PlatformDossier slug={resource.slug} locale={locale} variant="supplement" />
          )}

          {/* guided first step: shown only in the guided level */}
          <section className="level-guided-only rounded-xl border border-accent/25 bg-accent/[0.05] p-4">
            <p className="kicker text-accent/90">{en ? "If you are starting" : "Se estás a começar"}</p>
            <ol className="mt-2.5 space-y-2 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
              <li>
                <span className="mr-1.5 font-mono text-[calc(12px*var(--ts))] text-fg-faint">01</span>
                {en
                  ? `Confirm what it is for on the official page${resource.docs ? " and in the documentation" : ""} before installing. That is the only source that follows the current version.`
                  : <>Confirma para que serve na página oficial{resource.docs ? " e na documentação" : ""} antes de instalar. É a única fonte que acompanha a versão atual.</>}
              </li>
              <li>
                <span className="mr-1.5 font-mono text-[calc(12px*var(--ts))] text-fg-faint">02</span>
                {resource.install && resource.install[0] ? (
                  <>
                    {en ? "Install with the official command" : "Instala com o comando oficial"}{" "}
                    <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[calc(12px*var(--ts))] text-fg">
                      {resource.install[0].command}
                    </code>{" "}
                    {en ? "rather than a third-party script." : "e não com um script de terceiros."}
                  </>
                ) : (
                  <>{en ? "Download only from the official site and verify the signature where one exists." : "Descarrega apenas do site oficial e verifica a assinatura quando existir."}</>
                )}
              </li>
              <li>
                <span className="mr-1.5 font-mono text-[calc(12px*var(--ts))] text-fg-faint">03</span>
                {en ? "Before taking on costs, compare with" : "Antes de assumir custos, compara com"}{" "}
                <Link
                  href={`/explore?category=${encodeURIComponent(resource.category)}&price=free`}
                  className="text-accent underline underline-offset-2"
                >
                  {en ? "free alternatives in the same category" : "alternativas gratuitas na mesma categoria"}
                </Link>
                .
              </li>
            </ol>
          </section>

          {/* install */}
          {resource.install && resource.install.length > 0 && (
            <section>
              <h2 className="kicker mb-3">{en ? "Official installation" : "Instalação oficial"}</h2>
              <div className="space-y-2">
                {resource.install.map((method) => (
                  <div key={method.label} className="flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2.5">
                    <span className="w-20 shrink-0 font-mono text-[calc(12px*var(--ts))] uppercase tracking-wide text-fg-faint">
                      {method.label}
                    </span>
                    <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-[calc(12px*var(--ts))] text-fg">
                      {method.command}
                    </code>
                    <CopyButton value={method.command} label="Copiar" />
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[calc(12px*var(--ts))] text-fg-faint">
                {en ? "Commands copied from the official documentation. Check the version and prerequisites before running them." : "Comandos copiados da documentação oficial. Confirma a versão e os pré-requisitos antes de executar."}
              </p>
            </section>
          )}

          {/* quick answers: the five questions a newcomer asks first */}
          <section>
            <h2 className="kicker mb-3">{en ? "In five answers" : "Em cinco respostas"}</h2>
            <dl className="divide-y divide-line rounded-xl border border-line bg-surface/50">
              <QuickAnswer question={en ? "What is it?" : "O que é?"}>
                {summary}
              </QuickAnswer>
              <QuickAnswer question={en ? "What is it for?" : "Para que serve?"}>
                {editorialNotes ??
                  (en
                    ? `Part of ${categoryLabel(resource.category, locale)}, available for ${resource.platforms
                        .map((p) => PLATFORM_LABELS[p])
                        .join(", ")}.`
                    : `Faz parte de ${categoryLabel(resource.category, locale)} e está disponível para ${resource.platforms
                        .map((p) => PLATFORM_LABELS[p])
                        .join(", ")}.`)}{" "}
                {resource.tags.length > 0 && <>{en ? "Declared tags" : "Etiquetas declaradas"}: {resource.tags.join(", ")}.</>}
              </QuickAnswer>
              <QuickAnswer question={en ? "Is it free?" : "É gratuito?"}>
                <strong className="text-fg">{(en ? PRICING_LABELS_EN : PRICING_LABELS)[resource.pricing]}.</strong>{" "}
                {(en ? PRICING_HINTS_EN : PRICING_HINTS)[resource.pricing]}{" "}
                {resource.freeTierNotes && <>{en ? "Free plan" : "Plano gratuito"}: {resource.freeTierNotes} </>}
                {en ? "The licence is independent of price" : "A licença é independente do preço"}: <strong className="text-fg">{(en ? LICENSE_LABELS_EN : LICENSE_LABELS)[resource.licenseGroup]}</strong>{" "}
                ({resource.license}).
              </QuickAnswer>
              <QuickAnswer question={en ? "Is it right for me?" : "É adequado para mim?"}>
                {resource.install && resource.install.length > 0
                  ? en ? "Requires a command-line install. If you have never used a terminal, follow the official command on this page and confirm the version afterwards." : "Requer instalação por linha de comandos. Se nunca usaste um terminal, segue o comando oficial da ficha e confirma a versão depois."
                  : en ? "Works without a command-line install." : "Funciona sem instalação por linha de comandos."}{" "}
                {resource.platforms.includes("web")
                  ? (en ? "It runs in the browser." : "Está disponível no browser.")
                  : (en ? `Declared systems: ${resource.platforms.map((p) => PLATFORM_LABELS[p]).join(", ")}.` : `Sistemas declarados: ${resource.platforms.map((p) => PLATFORM_LABELS[p]).join(", ")}.`)}{" "}
                {resource.difficulty
                  ? en
                    ? `Declared difficulty: ${DIFFICULTY_LABELS[resource.difficulty].en}. This is an editorial learning estimate, not a benchmark.`
                    : `Dificuldade declarada: ${DIFFICULTY_LABELS[resource.difficulty].pt}. É uma estimativa editorial de aprendizagem, não um benchmark.`
                  : en
                    ? "DevDocX does not rate difficulty without verifiable data."
                    : "O DevDocX não avalia dificuldade sem dados verificáveis."}
              </QuickAnswer>
              <QuickAnswer question={en ? "How do I get started?" : "Como começo a utilizar?"}>
                {resource.install && resource.install[0] ? (
                  <>
                    {en ? "The first official step is" : "O primeiro passo oficial é"}{" "}
                    <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[calc(12.5px*var(--ts))] text-fg">
                      {resource.install[0].command}
                    </code>
                    . {en ? "Confirm the documentation before running it." : "Confirma a documentação antes de executar."}
                  </>
                ) : (
                  <>{en ? "Open the official site and follow the installation or account instructions." : "Abre o site oficial e segue as instruções de instalação ou de criação de conta."}{" "}</>
                )}{" "}
                {resource.docs ? (
                  <a href={resource.docs} target="_blank" rel="noreferrer noopener" className="text-accent underline underline-offset-2">
                    {en ? "Read the official documentation" : "Ver documentação oficial"}
                  </a>
                ) : (
                  <a href={resource.url} target="_blank" rel="noreferrer noopener" className="text-accent underline underline-offset-2">
                    {en ? "Open the official site" : "Abrir site oficial"}
                  </a>
                )}
                .
              </QuickAnswer>
            </dl>
          </section>

          {passport && (
            <ResourcePassport
              slug={resource.slug}
              name={resource.name}
              url={resource.url}
              entry={passport}
              alternatives={passportAlternatives}
            />
          )}

          {(resource.difficulty || resource.purpose || resource.useClass) && (
            <section>
              <h2 className="kicker mb-3">{en ? "Security and responsible use" : "Segurança e uso responsável"}</h2>
              <dl className="divide-y divide-line rounded-xl border border-line bg-surface/50">
                {resource.difficulty && (
                  <QuickAnswer question={en ? "Difficulty" : "Dificuldade"}>
                    {DIFFICULTY_LABELS[resource.difficulty][en ? "en" : "pt"]}.
                  </QuickAnswer>
                )}
                {(resource.purpose || resource.purposeEn) && (
                  <QuickAnswer question={en ? "Purpose" : "Finalidade"}>
                    {en ? resource.purposeEn ?? resource.purpose : resource.purpose}
                  </QuickAnswer>
                )}
                {(resource.prerequisites || resource.prerequisitesEn) && (
                  <QuickAnswer question={en ? "What you need first" : "Conhecimentos necessários"}>
                    {en ? resource.prerequisitesEn ?? resource.prerequisites : resource.prerequisites}
                  </QuickAnswer>
                )}
                {resource.useClass && (
                  <QuickAnswer question={en ? "Use classification" : "Classificação de utilização"}>
                    <Badge tone={resource.useClass === "recommended" ? "ok" : resource.useClass === "dual-use" ? "warn" : "danger"}>
                      {USE_CLASS_LABELS[resource.useClass][en ? "en" : "pt"]}
                    </Badge>
                  </QuickAnswer>
                )}
                {(resource.context || resource.contextEn) && (
                  <QuickAnswer question={en ? "Authorised context" : "Contexto autorizado"}>
                    {en ? resource.contextEn ?? resource.context : resource.context}
                  </QuickAnswer>
                )}
              </dl>
              {resource.useClass !== "recommended" && (
                <p className="mt-2 text-[calc(12px*var(--ts))] leading-relaxed text-warn">
                  {en
                    ? "This classification is a warning, not a licence. Only use it on systems you own or are explicitly authorised to test."
                    : "Esta classificação é um aviso, não uma autorização. Usa apenas em sistemas próprios ou com autorização explícita."}
                </p>
              )}
            </section>
          )}

          {editorialNotes && (
            <section>
              <h2 className="kicker mb-3">{en ? "Curation note" : "Nota da curadoria"}</h2>
              <div className="prose-tight max-w-[70ch]">
                <p>{editorialNotes}</p>
              </div>
            </section>
          )}

          {/* pros / cons */}
          <section id="vantagens" className="grid scroll-mt-24 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-line bg-surface p-4">
              <h2 className="flex items-center gap-1.5 text-[calc(12px*var(--ts))] font-semibold text-ok">
                <Check size={13} /> {en ? "Strengths" : "Vantagens"}
              </h2>
              <ul className="mt-2.5 space-y-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                {(en ? resource.prosEn : resource.pros).map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ok/70" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-line bg-surface p-4">
              <h2 className="flex items-center gap-1.5 text-[calc(12px*var(--ts))] font-semibold text-copper">
                <Minus size={13} /> {en ? "Limitations" : "Limitações"}
              </h2>
              <ul className="mt-2.5 space-y-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                {(en ? resource.consEn : resource.cons).length > 0 ? (
                  (en ? resource.consEn : resource.cons).map((c) => (
                    <li key={c} className="flex gap-2">
                      <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-copper/70" />
                      {c}
                    </li>
                  ))
                ) : (
                  <li className="text-fg-faint">{en ? "No limitations recorded in curation." : "Sem limitações registadas na curadoria."}</li>
                )}
              </ul>
            </div>
          </section>
          <p className="-mt-4 text-[calc(12px*var(--ts))] text-fg-faint">
            {en
              ? "Strengths and limitations derive from verifiable attributes (licence, price, platforms). They are not performance tests run by DevDocX."
              : "Vantagens e limitações derivam de atributos verificáveis (licença, preço, plataformas). Não representam testes de desempenho feitos pelo DevDocX."}
          </p>

          {/* compatibility + tags */}
          <section className="grid gap-4 sm:grid-cols-2">
            {resource.compatibility.length > 0 && (
              <div>
                <h2 className="kicker mb-2">{en ? "Compatibility" : "Compatibilidade"}</h2>
                <div className="flex flex-wrap gap-1.5">
                  {resource.compatibility.map((c) => (
                    <Link
                      key={c}
                      href={`/explore?compat=${encodeURIComponent(c)}`}
                      className="rounded-full border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:border-line-strong hover:text-fg"
                    >
                      {c}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <div>
              <h2 className="kicker mb-2">{en ? "Tags" : "Etiquetas"}</h2>
              <div className="flex flex-wrap gap-1.5">
                {resource.tags.map((t) => {
                  const isStyle = Boolean(STYLE_LABELS[t]);
                  return (
                    <Link
                      key={t}
                      href={isStyle ? `/explore?tag=${encodeURIComponent(t)}` : `/explore?q=${encodeURIComponent(t)}`}
                      className="rounded-full border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:border-accent/40 hover:text-fg"
                    >
                      {STYLE_LABELS[t] ?? t}
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>

          {isSkill && skillReview && (
            <section className="rounded-xl border border-line bg-surface/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[calc(13px*var(--ts))] font-semibold">{en ? "Curation of this skill" : "Curadoria desta skill"}</h2>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone={skillReview.verdict === "promoted" ? "accent" : "outline"}>
                    {skillReview.verdict === "promoted"
                      ? en ? "in the selection" : "na seleção"
                      : en ? "imported from a collection" : "importada de coleção"}
                  </Badge>
                  <Badge tone="neutral">
                    {skillReview.kind === "individual"
                      ? en ? "individual skill" : "skill individual"
                      : skillReview.kind === "collection"
                        ? en ? "collection" : "coleção"
                        : en ? "not assessed" : "por avaliar"}
                  </Badge>
                  {skillReview.official && <Badge tone="ok">{en ? "official origin" : "origem oficial"}</Badge>}
                </div>
              </div>
              <p className="mt-2 max-w-[72ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                {(en ? rationaleFor(resource.slug, "en") : undefined) ?? skillReview.rationale}
              </p>
              {skillReview.popularity && (
                <p className="mt-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
                  <span className="text-ok">
                    {formatInstallsFor(skillReview.popularity.installs, en ? "en" : "pt", formatInstalls)}{" "}
                    {en ? "installs" : "instalações"}
                  </span>{" "}
                  {en ? "counted on" : "contabilizadas no"} skills.sh · {skillReview.popularity.source} · {en ? "measured on" : "medido em"}{" "}
                  {skillReview.popularity.checkedAt}.{" "}
                  {en
                    ? "The count does not represent unique people and excludes installs through plugin marketplaces."
                    : "A contagem não representa pessoas únicas nem inclui instalações por marketplace de plugins."}
                </p>
              )}
              {skillReview.sections.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {skillReview.sections.map((sectionId) => {
                    const section = SKILL_SECTION_BY_ID.get(sectionId);
                    return section ? (
                      <a
                        key={sectionId}
                        href={`/skills#s-${sectionId}`}
                        className="rounded-full border border-line px-2 py-0.5 text-[calc(12px*var(--ts))] text-fg-muted hover:border-accent/40 hover:text-accent"
                      >
                        {(en ? section.titleEn : section.title)}
                      </a>
                    ) : null;
                  })}
                </div>
              )}
            </section>
          )}

          {isSkill && (relatedTrails.length > 0 || relatedComponents.length > 0 || relatedPrompts.length > 0) && (
            <section className="rounded-xl border border-accent/20 bg-accent/[0.04] p-4">
              <h2 className="text-[calc(13px*var(--ts))] font-semibold">{en ? "Links for this skill" : "Ligações desta skill"}</h2>
              <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-faint">
                {en
                  ? "Trails, components and prompts that use the same technique or tool."
                  : "Percursos, componentes e prompts que usam a mesma técnica ou ferramenta."}
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-3">
                {relatedTrails.length > 0 && (
                  <div>
                    <p className="kicker mb-1.5">{en ? "Trails" : "Trilhas"}</p>
                    <ul className="space-y-1.5">
                      {relatedTrails.map((trail) => (
                        <li key={trail.slug}>
                          <Link href={`/tutorials/${trail.slug}`} className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-accent">
                            {trail.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {relatedComponents.length > 0 && (
                  <div>
                    <p className="kicker mb-1.5">{en ? "Components" : "Componentes"}</p>
                    <ul className="space-y-1.5">
                      {relatedComponents.map((component) => (
                        <li key={component.id}>
                          <Link href={`/design/components/${component.id}`} className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-accent">
                            {component.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {relatedPrompts.length > 0 && (
                  <div>
                    <p className="kicker mb-1.5">{en ? "Prompts" : "Prompts"}</p>
                    <ul className="space-y-1.5">
                      {relatedPrompts.map((prompt) => (
                        <li key={prompt.slug}>
                          <Link href={`/prompts/${prompt.slug}`} className="text-[calc(12px*var(--ts))] text-fg-muted hover:text-accent">
                            {en ? PROMPT_EN[prompt.slug]?.title ?? prompt.title : prompt.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}

          {styleTags.length > 0 && (
            <section>
              <h2 className="kicker mb-2">{en ? "Related visual styles" : "Estilos visuais relacionados"}</h2>
              <div className="flex flex-wrap gap-2">
                {styleTags.map((t) => (
                  <Link
                    key={t}
                    href={`/design/${t}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 text-[calc(12px*var(--ts))] hover:border-accent/40"
                  >
                    {STYLE_LABELS[t]} <ArrowUpRight size={11} className="text-fg-faint" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          <RelationGroups groups={relations} locale={locale} />

          <section>
            <h2 className="kicker mb-2">{en ? "Next steps" : "Próximos passos"}</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              {nextSteps.map((step) => (
                <Link
                  key={step.href}
                  href={step.href}
                  className="group rounded-lg border border-line bg-surface/50 p-3 transition hover:border-accent/40"
                >
                  <span className="flex items-center justify-between gap-2 text-[calc(12px*var(--ts))] font-medium">
                    {step.label[locale]}
                    <ArrowUpRight size={11} className="shrink-0 text-fg-faint transition group-hover:text-accent" />
                  </span>
                  <span className="mt-1 block text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-faint">
                    {step.reason[locale]}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* ------------------------------------------------------------ aside */}
        <aside className="space-y-4">
          <div id="ficha-tecnica" className="scroll-mt-24 rounded-lg border border-line bg-surface p-4">
            <h2 className="kicker mb-3">{en ? "Fact sheet" : "Ficha técnica"}</h2>
            <dl className="space-y-2.5 text-[calc(12px*var(--ts))]">
              <MetaRow label={en ? "Category" : "Categoria"} value={categoryLabel(resource.category, locale)} href={category ? `/explore?category=${encodeURIComponent(category.slug)}` : undefined} />
              <MetaRow
                label={en ? "Price" : "Preço"}
                value={(en ? PRICING_LABELS_EN : PRICING_LABELS)[resource.pricing]}
                title={(en ? PRICING_HINTS_EN : PRICING_HINTS)[resource.pricing]}
              />
              <MetaRow label={en ? "Licence" : "Licença"} value={resource.license === "proprietary" ? (en ? "Proprietary" : "Proprietária") : resource.license} />
              <MetaRow label={en ? "Model" : "Modelo"} value={(en ? LICENSE_LABELS_EN : LICENSE_LABELS)[resource.licenseGroup]} />
              <MetaRow label={en ? "Platforms" : "Plataformas"} value={resource.platforms.map((p) => PLATFORM_LABELS[p]).join(", ")} />
              <MetaRow label={en ? "Maintenance" : "Manutenção"} value={en ? ({ active: "Active", steady: "Steady", dormant: "Dormant", unknown: "Not assessed" }[resource.maintenance]) : MAINTENANCE_LABELS[resource.maintenance].label} />
              <div className="flex items-start justify-between gap-3 border-t border-line pt-2.5">
                <dt className="text-fg-faint">{en ? "Verification" : "Verificação"}</dt>
                <dd className="text-right">
                  <span className={resource.verification === "link-verified" ? "text-ok" : resource.verification === "needs-review" ? "text-warn" : "text-fg-faint"}>
                    {resource.verification === "link-verified"
                      ? en ? "Link checked" : "Link verificado"
                      : resource.verification === "needs-review"
                        ? en ? "Under review" : "Em revisão"
                        : en ? "Discovered" : "Descoberto"}
                  </span>
                  <span className="block font-mono text-[calc(12px*var(--ts))] text-fg-faint">{resource.verifiedAt}</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-line bg-surface p-4">
            <h2 className="kicker mb-2">{en ? "Official links" : "Ligações oficiais"}</h2>
            <ul className="space-y-2 text-[calc(12px*var(--ts))]">
              <OfficialLink href={resource.url} icon={<ExternalLink size={11} />} label={en ? "Official site" : "Site oficial"} />
              {resource.repo && <OfficialLink href={resource.repo} icon={<GitBranch size={11} />} label={en ? "Repository" : "Repositório"} />}
              {resource.docs && <OfficialLink href={resource.docs} icon={<BookOpen size={11} />} label={en ? "Documentation" : "Documentação"} />}
            </ul>
          </div>

          <div className="rounded-lg border border-line bg-surface p-4">
            <h2 className="kicker mb-2">{en ? "Sources for this entry" : "Fontes desta ficha"}</h2>
            <ul className="space-y-1 text-[calc(12px*var(--ts))] text-fg-muted">
              {resource.sources.map((s) => (
                <li key={s}>· {s}</li>
              ))}
              <li>· {en ? "Official product documentation" : "Documentação oficial do produto"}</li>
            </ul>
            <div className="mt-3 flex items-start gap-2 rounded border border-line bg-surface-2 p-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
              <Info size={12} className="mt-0.5 shrink-0" />
              <span>
                {en ? "Descriptive entry. DevDocX has not run this tool or audited its code." : "Ficha descritiva. O DevDocX não executou esta ferramenta nem audita o seu código."}
              </span>
            </div>
            <a
              href={reportUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-3 inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-danger"
            >
              <TriangleAlert size={11} /> {en ? "Report incorrect information" : "Reportar informação incorreta"}
            </a>
          </div>

          <div className="rounded-lg border border-accent/25 bg-accent/[0.06] p-4">
            <div className="flex items-center gap-1.5 text-[calc(12px*var(--ts))] font-medium text-accent">
              <ShieldCheck size={13} /> {en ? "Safe installation" : "Instalação segura"}
            </div>
            <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {en
                ? "The web version does not install software. It copies official commands only; confirm the source before running any script."
                : "A versão web não instala software. Copia apenas comandos oficiais e confirma a origem antes de correr qualquer script."}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function QuickAnswer({ question, children }: { question: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 px-4 py-3.5 sm:grid-cols-[150px_1fr] sm:gap-4">
      <dt className="text-[calc(13.5px*var(--ts))] font-semibold text-fg">{question}</dt>
      <dd className="max-w-[68ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{children}</dd>
    </div>
  );
}

function MetaRow({ label, value, href, title }: { label: string; value: string; href?: string; title?: string }) {
  return (
    <div className="flex items-start justify-between gap-3" title={title}>
      <dt className="shrink-0 text-fg-faint">{label}</dt>
      <dd className="text-right text-fg">
        {href ? (
          <Link href={href} className="hover:text-accent">
            {value}
          </Link>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

function OfficialLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  const domain = (() => {
    try {
      return new URL(href).hostname.replace(/^www\./, "");
    } catch {
      return href;
    }
  })();
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className="flex items-center justify-between gap-2 text-fg-muted hover:text-fg"
      >
        <span className="inline-flex items-center gap-1.5">
          {icon} {label}
        </span>
        <span className="truncate font-mono text-[calc(12px*var(--ts))] text-fg-faint">{domain}</span>
      </a>
    </li>
  );
}
