import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FlaskConical,
  Lock,
  Network,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Users,
} from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import { categoriesInGroup, categoryLabel } from "@/lib/taxonomy";
import { RESOURCE_BY_SLUG, RESOURCES_BY_CATEGORY } from "@/lib/catalog";
import { SECURITY_TRAILS } from "@/lib/security-trails";
import { SECURITY_LABS } from "@/lib/security-lab";
import { SECURITY_PROMPTS } from "@/lib/prompts-security";
import { PROMPT_EN } from "@/lib/prompts-en";
import { PROMPT_LEVEL_LABELS_EN } from "@/lib/editorial";
import { SECURITY_LEVEL_EN, securityLabsFor, securityTrailsFor } from "@/lib/security-i18n";
import { trailToolSlugs } from "@/lib/security-trail-guides";
import { SecurityTrailProgress, SecurityTrailResume } from "@/components/security-trail-progress";
import { ResourceGrid } from "@/components/resource-item";
import { Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

const COPY = {
  pt: {
    title: "Cybersecurity Hub",
    description:
      "Cibersegurança para aprender e praticar com autorização: 20 áreas, laboratórios locais, percursos, prompts e recursos classificados.",
    eyebrow: "security // authorized learning",
    heading: "Aprender segurança sem atalhos perigosos.",
    lede:
      "Um hub que liga fundamentos, prática e evidência. Cada ferramenta declara finalidade, dificuldade, licença e contexto autorizado. Ferramentas de dupla utilização estão marcadas; referências de ameaças não são recomendações operacionais.",
    search: "Pesquisar no catálogo de segurança",
    searchPlaceholder: "ex.: forense, OWASP, engenharia inversa…",
    searchCta: "Pesquisar",
    stats: ["áreas", "recursos de segurança", "laboratórios locais", "percursos"],
    areasKicker: "mapa de aprendizagem",
    areasTitle: "Vinte áreas, uma ética comum.",
    areasBody:
      "Escolhe uma área para ver os recursos no catálogo universal. Preço, licença e manutenção continuam separados — não inventamos popularidade.",
    viewAll: "Ver catálogo completo",
    trailsKicker: "percursos",
    trailsTitle: "Do primeiro comando ao relatório final.",
    trailsBody:
      "Cada percurso tem pré-requisitos, etapas, exercícios, laboratórios e um projeto. Podes seguir na ordem ou usar a área que precisas.",
    trailSteps: "etapas",
    trailLabs: "labs",
    time: "Tempo estimado",
    start: "Por onde começar",
    practice: "Onde praticar",
    assessment: "Avalia-te",
    tools: "Ferramentas do percurso",
    progressLabel: "etapas concluídas",
    resetProgress: "Recomeçar",
    stepDone: "concluída",
    stepPending: "por concluir",
    progressNote:
      "O progresso fica neste browser, no mesmo armazenamento das trilhas em /tutorials. Não é enviado para nenhum servidor.",
    resumeTitle: "Continua de onde paraste",
    resumeBody: "etapas concluídas neste browser",
    resumeCta: "Continuar",
    detail: "Detalhe do percurso",
    prerequisites: "Pré-requisitos",
    exercises: "Exercícios",
    project: "Projeto educativo",
    labsKicker: "prática local",
    labsTitle: "Um laboratório que não toca em terceiros.",
    labsBody:
      "Treze exercícios correm no browser com dados fictícios. Não enviam credenciais, não executam ferramentas ofensivas e explicam sempre conceito, problema, impacto e prevenção.",
    openLab: "Abrir Security Lab",
    promptsKicker: "prompt studio",
    promptsTitle: "Instruções para trabalho defensivo.",
    promptsBody:
      "Prompts originais em português e inglês, com requisitos, âmbito, restrições, critérios de aceitação e verificações. Revê sempre o contexto antes de executar.",
    promptLink: "Abrir prompt",
    researchTitle: "Investigação, preservação e direitos.",
    researchBody:
      "Arquivos, formatos, emulação e acesso ao conhecimento — com casos editoriais sobre distribuição e direito de autor, sem índice de downloads.",
    researchCta: "Explorar investigação digital",
    knowledgeTitle: "Conhecimento gratuito, legal e verificável.",
    knowledgeBody:
      "Livros, cursos, artigos e referências de acesso aberto. Distinguimos gratuito, open source, acesso aberto e domínio público.",
    knowledgeCta: "Abrir biblioteca de conhecimento",
    designTitle: "Design com confiança.",
    designBody:
      "Os recursos de design do catálogo continuam disponíveis para construir interfaces legíveis, acessíveis e consistentes — incluindo os boards e prompts do DevDocX.",
    designCta: "Ver design no catálogo",
    aiSecTitle: "IA e segurança: jailbreaks e prompt injection.",
    aiSecBody: "Classificação OWASP 2026, riscos e um simulador local com dados fictícios.",
    aiSecCta: "Abrir segurança de IA",
    rulesKicker: "regra de utilização",
    rulesTitle: "Autorização antes de ferramenta.",
    rules: [
      { title: "Âmbito escrito", body: "Só testa sistemas próprios, laboratórios ou alvos com autorização explícita. Guarda o âmbito e os contactos de paragem." },
      { title: "Menor dano", body: "Prova o mínimo necessário. Não acedes a dados de terceiros, não causes indisponibilidade e não estabeleças persistência." },
      { title: "Privacidade", body: "Minimiza dados pessoais, não publiques vítimas e trata OSINT como investigação com limites, não como vigilância." },
      { title: "Divulgação responsável", body: "Comunica por um canal acordado, dá tempo para correção e não publicas antes da autorização." },
    ],
    classesTitle: "Como ler a classificação",
    classes: [
      { label: "Recomendado", body: "Uso educativo ou defensivo claro, com contexto declarado." },
      { label: "Dupla utilização", body: "Ferramenta legítima que também pode ser mal usada; exige âmbito e responsabilidade." },
      { label: "Análise de ameaças", body: "Referência para reconhecer e defender. Não é uma ferramenta recomendada para operação." },
      { label: "Caso de investigação", body: "Estudo editorial de distribuição, preservação ou direitos. Não é um recurso de download." },
    ],
    featuredTitle: "Ponto de partida verificado",
    featuredBody:
      "Recursos com documentação oficial e contexto. A presença no catálogo não é uma garantia de segurança operacional.",
    promptsCount: "prompts",
    footer:
      "Este hub é educativo. Não executa ferramentas ofensivas, não recolhe credenciais reais e não substitui aconselhamento jurídico ou uma avaliação profissional.",
  },
  en: {
    title: "Cybersecurity Hub",
    description:
      "Cybersecurity to learn and practise with authorisation: 20 areas, local labs, trails, prompts and classified resources.",
    eyebrow: "security // authorized learning",
    heading: "Learn security without dangerous shortcuts.",
    lede:
      "A hub connecting foundations, practice and evidence. Every tool declares purpose, difficulty, licence and authorised context. Dual-use tools are marked; threat references are not operational recommendations.",
    search: "Search the security catalogue",
    searchPlaceholder: "e.g.: forensics, OWASP, reverse engineering…",
    searchCta: "Search",
    stats: ["areas", "security resources", "local labs", "trails"],
    areasKicker: "learning map",
    areasTitle: "Twenty areas, one shared ethic.",
    areasBody:
      "Choose an area to see its resources in the universal catalogue. Price, licence and maintenance stay separate — we do not invent popularity.",
    viewAll: "View full catalogue",
    trailsKicker: "trails",
    trailsTitle: "From the first command to the final report.",
    trailsBody:
      "Every trail has prerequisites, stages, exercises, labs and a project. Follow the order or jump to the area you need.",
    trailSteps: "stages",
    trailLabs: "labs",
    time: "Estimated time",
    start: "Where to start",
    practice: "Where to practise",
    assessment: "Check yourself",
    tools: "Trail tools",
    progressLabel: "stages completed",
    resetProgress: "Start over",
    stepDone: "completed",
    stepPending: "not completed",
    progressNote:
      "Progress stays in this browser, in the same store as the /tutorials trails. It is never sent to a server.",
    resumeTitle: "Continue where you left off",
    resumeBody: "stages completed in this browser",
    resumeCta: "Continue",
    detail: "Trail detail",
    prerequisites: "Prerequisites",
    exercises: "Exercises",
    project: "Educational project",
    labsKicker: "local practice",
    labsTitle: "A lab that never touches third parties.",
    labsBody:
      "Thirteen exercises run in the browser with fictional data. They send no credentials, run no offensive tools and always explain concept, problem, impact and prevention.",
    openLab: "Open Security Lab",
    promptsKicker: "prompt studio",
    promptsTitle: "Instructions for defensive work.",
    promptsBody:
      "Original prompts in Portuguese and English, with requirements, scope, constraints, acceptance criteria and verification. Always review the context before running one.",
    promptLink: "Open prompt",
    researchTitle: "Research, preservation and rights.",
    researchBody:
      "Archives, formats, emulation and access to knowledge — with editorial cases on distribution and copyright, without a download index.",
    researchCta: "Explore digital research",
    knowledgeTitle: "Free, lawful and verifiable knowledge.",
    knowledgeBody:
      "Books, courses, papers and open-access references. We distinguish free, open source, open access and public domain.",
    knowledgeCta: "Open the knowledge library",
    designTitle: "Design with confidence.",
    designBody:
      "Catalogue design resources remain available to build legible, accessible and consistent interfaces — including DevDocX boards and prompts.",
    designCta: "See design in the catalogue",
    aiSecTitle: "AI security: jailbreaks and prompt injection.",
    aiSecBody: "OWASP 2026 classification, risks and a local simulator with fictional data.",
    aiSecCta: "Open AI security",
    rulesKicker: "rules of use",
    rulesTitle: "Authorisation before tools.",
    rules: [
      { title: "Written scope", body: "Only test your own systems, labs or targets with explicit authorisation. Keep the scope and stop contacts." },
      { title: "Least harm", body: "Prove only what is necessary. Do not access third-party data, cause unavailability or establish persistence." },
      { title: "Privacy", body: "Minimise personal data, do not expose victims and treat OSINT as bounded research, not surveillance." },
      { title: "Responsible disclosure", body: "Use an agreed channel, allow time to fix and do not publish before authorisation." },
    ],
    classesTitle: "How to read the classification",
    classes: [
      { label: "Recommended", body: "Clear educational or defensive use, with declared context." },
      { label: "Dual use", body: "A legitimate tool that can also be misused; requires scope and responsibility." },
      { label: "Threat analysis", body: "A reference for recognition and defence. Not a recommended operational tool." },
      { label: "Research case", body: "Editorial study of distribution, preservation or rights. Not a download resource." },
    ],
    featuredTitle: "A verified starting point",
    featuredBody:
      "Resources with official documentation and context. Catalogue presence is not a guarantee of operational safety.",
    promptsCount: "prompts",
    footer:
      "This hub is educational. It runs no offensive tools, collects no real credentials and does not replace legal advice or a professional assessment.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function SecurityPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const categories = categoriesInGroup("security");
  const securityCount = categories.reduce(
    (total, category) => total + (RESOURCES_BY_CATEGORY.get(category.slug)?.length ?? 0),
    0,
  );
  const featuredSlugs = [
    "portswigger-web-security-academy",
    "mitre-att-ck",
    "semgrep-cli",
    "ghidra",
    "privacy-guides",
    "tryhackme",
  ];
  const trails = securityTrailsFor(locale);
  const labs = securityLabsFor(locale);
  const featured = featuredSlugs.flatMap((slug) => {
    const resource = RESOURCE_BY_SLUG.get(slug);
    return resource ? [resource] : [];
  });
  const designSlugs = ["figma-community", "shadcn-ui", "lucide", "storyset", "openverse", "coolors"];
  const design = designSlugs.flatMap((slug) => {
    const resource = RESOURCE_BY_SLUG.get(slug);
    return resource ? [resource] : [];
  });

  return (
    <div>
      <section className="sec-hero">
        <div className="sec-hero__grid" aria-hidden="true" />
        <div className="sec-hero__scan" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-[1120px] gap-10 px-5 py-12 sm:py-16 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
          <div>
            <p className="sec-eyebrow">
              <ShieldCheck size={13} aria-hidden="true" /> {copy.eyebrow}
            </p>
            <h1 className="sec-title mt-4">{copy.heading}</h1>
            <p className="sec-lede mt-5">{copy.lede}</p>
            <form action="/explore" method="get" className="sec-search mt-7" role="search">
              <Search size={15} aria-hidden="true" className="shrink-0 text-fg-faint" />
              <label htmlFor="security-search" className="sr-only">
                {copy.search}
              </label>
              <input
                id="security-search"
                name="q"
                type="search"
                placeholder={copy.searchPlaceholder}
                autoComplete="off"
              />
              <input type="hidden" name="group" value="security" />
              <button type="submit" className="sec-btn sec-btn--primary">
                {copy.searchCta}
              </button>
            </form>
          </div>
          <div className="sec-term" aria-label="Authorization checklist">
            <div className="sec-term__bar" aria-hidden="true">
              <span className="sec-term__dot" />
              <span className="sec-term__dot" />
              <span className="sec-term__dot" />
              <span className="ml-2 text-[10px] uppercase tracking-[0.14em] text-fg-faint">scope.check</span>
            </div>
            <div className="sec-term__body">
              <div><span className="sec-term__prompt">$</span> scope --target lab.local</div>
              <div className="sec-term__dim">owner: you or written permission</div>
              <div><span className="sec-term__prompt">$</span> permit --action validate --least-harm</div>
              <div className="sec-term__dim">no third-party data · no persistence</div>
              <div><span className="sec-term__prompt">$</span> evidence --timestamp --hash</div>
              <div className="sec-term__dim">record · review · disclose responsibly</div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1120px] px-5 pt-8">
        <div className="sec-stat-grid">
          <div className="sec-stat"><p className="sec-stat__value">20</p><p className="sec-stat__label">{copy.stats[0]}</p></div>
          <div className="sec-stat"><p className="sec-stat__value">{securityCount}</p><p className="sec-stat__label">{copy.stats[1]}</p></div>
          <div className="sec-stat"><p className="sec-stat__value">{SECURITY_LABS.length}</p><p className="sec-stat__label">{copy.stats[2]}</p></div>
          <div className="sec-stat"><p className="sec-stat__value">{SECURITY_TRAILS.length}</p><p className="sec-stat__label">{copy.stats[3]}</p></div>
        </div>
      </div>

      <section className="sec-section" aria-labelledby="security-areas">
        <div className="mx-auto max-w-[1120px] px-5">
          <div className="sec-section__head">
            <div>
              <p className="sec-kicker">{copy.areasKicker}</p>
              <h2 id="security-areas" className="sec-h2 mt-1">{copy.areasTitle}</h2>
              <p className="sec-prose mt-2">{copy.areasBody}</p>
            </div>
            <Link className="sec-btn" href="/explore?group=security">
              {copy.viewAll} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="sec-category-grid">
            {categories.map((category) => {
              const count = RESOURCES_BY_CATEGORY.get(category.slug)?.length ?? 0;
              return (
                <Link key={category.slug} href={`/explore?category=${category.slug}`} className="sec-cat">
                  <div className="sec-cat__top">
                    <span className="sec-cat__name">{locale === "en" ? category.nameEn : category.name}</span>
                    <span className="sec-cat__count" aria-label={`${count} ${locale === "en" ? "resources" : "recursos"}`}>{count}</span>
                  </div>
                  <span className="sec-cat__blurb">{locale === "en" ? category.blurbEn ?? category.blurb : category.blurb}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sec-section" aria-labelledby="security-trails">
        <div className="mx-auto max-w-[1120px] px-5">
          <div className="sec-section__head">
            <div>
              <p className="sec-kicker">{copy.trailsKicker}</p>
              <h2 id="security-trails" className="sec-h2 mt-1">{copy.trailsTitle}</h2>
              <p className="sec-prose mt-2">{copy.trailsBody}</p>
            </div>
          </div>
          <div className="sec-trail-grid">
            {trails.map((trail) => (
              <a key={trail.slug} href={`#trail-${trail.slug}`} className="sec-trail">
                <p className="sec-trail__level">{trail.kicker} · {locale === "en" ? SECURITY_LEVEL_EN[trail.level] : trail.level}</p>
                <h3 className="sec-trail__title">{trail.title}</h3>
                <p className="sec-trail__summary">{trail.summary}</p>
                <p className="sec-trail__meta">
                  {trail.guide && (
                    <>
                      <span>{trail.guide.time}</span>
                      <span>·</span>
                    </>
                  )}
                  <span>{trail.steps.length} {copy.trailSteps}</span>
                  <span>·</span>
                  <span>{trail.labs.length} {copy.trailLabs}</span>
                </p>
              </a>
            ))}
          </div>

          <SecurityTrailResume
            trails={trails.map((trail) => ({
              slug: trail.slug,
              title: trail.title,
              steps: trail.steps.length,
            }))}
            labels={{ title: copy.resumeTitle, body: copy.resumeBody, cta: copy.resumeCta }}
          />

          <div className="mt-8 space-y-2">
            {trails.map((trail) => (
              <details key={trail.slug} id={`trail-${trail.slug}`} className="sec-trail">
                <summary className="cursor-pointer">
                  <span className="sec-trail__level">{trail.kicker} · {locale === "en" ? SECURITY_LEVEL_EN[trail.level] : trail.level}</span>
                  <span className="sec-trail__title block">{trail.title}</span>
                  <span className="sec-trail__summary block">{trail.summary}</span>
                </summary>
                <div className="mt-4 grid gap-4 border-t border-line pt-4">
                  <div>
                    <h4 className="sec-kicker">{copy.prerequisites}</h4>
                    <ul className="mt-2 grid gap-1 text-[calc(12.5px*var(--ts))] text-fg-muted">
                      {trail.prerequisites.map((item) => <li key={item}>— {item}</li>)}
                    </ul>
                  </div>
                  {trail.guide && (
                    <div className="border-l-2 border-accent bg-accent-soft px-4 py-3">
                      <p className="sec-kicker">{copy.start}</p>
                      <p className="mt-1 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg">{trail.guide.start}</p>
                      <p className="sec-kicker mt-3">{copy.practice}</p>
                      <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{trail.guide.practice}</p>
                      <p className="sec-note mt-2">{copy.time}: {trail.guide.time}</p>
                    </div>
                  )}
                  <SecurityTrailProgress
                    slug={trail.slug}
                    steps={trail.steps.map((step) => ({
                      title: step.title,
                      body: step.body,
                      resources: step.resources.map((slug) => ({
                        slug,
                        name: RESOURCE_BY_SLUG.get(slug)?.name ?? slug,
                      })),
                    }))}
                    labels={{
                      progress: copy.progressLabel,
                      reset: copy.resetProgress,
                      done: copy.stepDone,
                      pending: copy.stepPending,
                      open: copy.progressNote,
                    }}
                  />
                  <div>
                    <h4 className="sec-kicker">{copy.exercises}</h4>
                    <ul className="mt-2 grid gap-1 text-[calc(12.5px*var(--ts))] text-fg-muted">
                      {trail.exercises.map((item) => <li key={item}>— {item}</li>)}
                    </ul>
                  </div>
                  {trail.guide && (
                    <div>
                      <h4 className="sec-kicker">{copy.assessment}</h4>
                      <ul className="mt-2 grid gap-1 text-[calc(12.5px*var(--ts))] text-fg-muted">
                        {trail.guide.assessment.map((item) => <li key={item}>— {item}</li>)}
                      </ul>
                    </div>
                  )}
                  <div>
                    <h4 className="sec-kicker">{copy.tools}</h4>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {trailToolSlugs(trail).map((slug) => (
                        <Link key={slug} href={`/resources/${slug}`} className="sec-chain__node">
                          {RESOURCE_BY_SLUG.get(slug)?.name ?? slug}
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div className="sec-note">
                    <strong className="text-fg">{copy.project}:</strong> {trail.project.title} — {trail.project.body}
                  </div>
                  <div className="sec-chain" aria-label={copy.trailLabs}>
                    {trail.labs.map((lab, index) => (
                      <span key={lab} className="contents">
                        {index > 0 && <span className="sec-chain__arrow" aria-hidden="true">→</span>}
                        <span className="sec-chain__node">{labs.find((item) => item.id === lab)?.title ?? lab}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-section" aria-labelledby="security-labs">
        <div className="mx-auto max-w-[1120px] px-5">
          <div className="sec-callout">
            <div>
              <p className="sec-kicker">{copy.labsKicker}</p>
              <h2 id="security-labs" className="sec-callout__title mt-1">{copy.labsTitle}</h2>
              <p className="sec-prose mt-2">{copy.labsBody}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/security/lab" className="sec-btn sec-btn--primary">
                  <FlaskConical size={14} aria-hidden="true" /> {copy.openLab}
                </Link>
                <Badge tone="outline">local · fictional data</Badge>
              </div>
            </div>
            <div className="sec-lab-grid">
              {labs.slice(0, 6).map((lab) => (
                <div key={lab.id} className="sec-lab-card">
                  <p className="sec-lab-card__num">{lab.number}</p>
                  <p className="sec-lab-card__title">{lab.title}</p>
                  <p className="sec-lab-card__kicker">{lab.kicker}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="sec-section" aria-labelledby="security-prompts">
        <div className="mx-auto max-w-[1120px] px-5">
          <div className="sec-section__head">
            <div>
              <p className="sec-kicker">{copy.promptsKicker}</p>
              <h2 id="security-prompts" className="sec-h2 mt-1">{copy.promptsTitle}</h2>
              <p className="sec-prose mt-2">{copy.promptsBody}</p>
            </div>
            <Badge tone="accent">{SECURITY_PROMPTS.length} {copy.promptsCount}</Badge>
          </div>
          <div className="sec-mini-grid">
            {SECURITY_PROMPTS.map((prompt) => (
              <Link key={prompt.slug} href={`/prompts/${prompt.slug}`} className="sec-mini">
                <p className="sec-mini__label">{locale === "en" ? PROMPT_LEVEL_LABELS_EN[prompt.level] : prompt.level}</p>
                <p className="sec-mini__value">{locale === "en" ? PROMPT_EN[prompt.slug]?.title ?? prompt.title : prompt.title}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[calc(11px*var(--ts))] text-accent">
                  {copy.promptLink} <ArrowRight size={11} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-section" aria-labelledby="security-featured">
        <div className="mx-auto max-w-[1120px] px-5">
          <div className="sec-section__head">
            <div>
              <p className="sec-kicker">catalogue</p>
              <h2 id="security-featured" className="sec-h2 mt-1">{copy.featuredTitle}</h2>
              <p className="sec-prose mt-2">{copy.featuredBody}</p>
            </div>
          </div>
          <ResourceGrid resources={featured} view="cards" locale={locale} />
        </div>
      </section>

      <section className="sec-section" aria-labelledby="security-rules">
        <div className="mx-auto grid max-w-[1120px] gap-8 px-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="sec-kicker">{copy.rulesKicker}</p>
            <h2 id="security-rules" className="sec-h2 mt-1">{copy.rulesTitle}</h2>
            <div className="mt-4 grid gap-2">
              {copy.rules.map((rule, index) => (
                <div key={rule.title} className="border border-line bg-surface p-4">
                  <p className="flex items-center gap-2 text-[calc(13px*var(--ts))] font-semibold">
                    {[<ShieldCheck key="a" size={14} />, <Lock key="b" size={14} />, <Users key="c" size={14} />, <Terminal key="d" size={14} />][index]}
                    {rule.title}
                  </p>
                  <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{rule.body}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="sec-kicker">{copy.classesTitle}</p>
            <div className="mt-2 grid gap-2">
              {copy.classes.map((item, index) => (
                <div key={item.label} className="flex gap-3 border-b border-line pb-3">
                  <span className="mt-0.5 font-mono text-[calc(10px*var(--ts))] text-accent">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="text-[calc(13px*var(--ts))] font-semibold">{item.label}</p>
                    <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              <Link href="/security/research" className="sec-mini">
                <p className="sec-mini__label"><BookOpen size={11} className="inline" aria-hidden="true" /> research</p>
                <p className="sec-mini__value">{copy.researchTitle}</p>
                <p className="mt-1 text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">{copy.researchBody}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[calc(11px*var(--ts))] text-accent">{copy.researchCta} <ArrowRight size={11} aria-hidden="true" /></span>
              </Link>
              <Link href="/security/ai" className="sec-mini">
                <p className="sec-mini__label"><ShieldAlert size={11} className="inline" aria-hidden="true" /> ai security</p>
                <p className="sec-mini__value">{copy.aiSecTitle}</p>
                <p className="mt-1 text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">{copy.aiSecBody}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[calc(11px*var(--ts))] text-accent">{copy.aiSecCta} <ArrowRight size={11} aria-hidden="true" /></span>
              </Link>
              <Link href="/security/knowledge" className="sec-mini">
                <p className="sec-mini__label"><Network size={11} className="inline" aria-hidden="true" /> knowledge</p>
                <p className="sec-mini__value">{copy.knowledgeTitle}</p>
                <p className="mt-1 text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">{copy.knowledgeBody}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[calc(11px*var(--ts))] text-accent">{copy.knowledgeCta} <ArrowRight size={11} aria-hidden="true" /></span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="sec-section" aria-labelledby="security-design">
        <div className="mx-auto max-w-[1120px] px-5">
          <div className="sec-section__head">
            <div>
              <p className="sec-kicker">design × security</p>
              <h2 id="security-design" className="sec-h2 mt-1">{copy.designTitle}</h2>
              <p className="sec-prose mt-2">{copy.designBody}</p>
            </div>
            <Link href="/design" className="sec-btn">
              {copy.designCta} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="sec-mini-grid">
            {design.map((resource) => (
              <Link key={resource.slug} href={`/resources/${resource.slug}`} className="sec-mini">
                <p className="sec-mini__label">{categoryLabel(resource.category, locale)}</p>
                <p className="sec-mini__value">{resource.name}</p>
                <p className="mt-1 text-[calc(11px*var(--ts))] text-fg-faint">{resource.pricing} · {resource.license}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1120px] px-5">
        <p className="sec-footer-note">{copy.footer}</p>
      </div>
    </div>
  );
}
