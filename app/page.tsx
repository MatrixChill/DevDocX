import type { Metadata } from "next";
import { cookies } from "next/headers";
// The Creative Showcase renders the real demo markup, so the demo styles must
// travel with this route; without them the posters were unstyled text.
import "@/app/styles/designlab.css";
import Link from "next/link";
import { ViewTransition } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Compass,
  Gamepad2,
  Globe,
  Hammer,
  Layers,
  Monitor,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  SwatchBook,
  Wand2,
  Wrench,
} from "lucide-react";
import { CATALOG_STATS, RESOURCES } from "@/lib/catalog";
import { TRAILS } from "@/lib/trails";
import { TRAIL_LEVEL_LABELS_EN, trailFor } from "@/lib/editorial";
import { PACKS } from "@/lib/packs";
import { packFor } from "@/lib/support-editorial";
import { VISUAL_STYLES } from "@/lib/styles";
import { EFFECT_ENTRIES } from "@/lib/effect-atlas";
import { LIBRARY_ITEMS, descriptionFor, kindLabel, nameFor, previewLabel } from "@/lib/library";
import { StyleSwatch } from "@/components/style-swatch";
import { InteractivePreview } from "@/components/library/interactive-preview";
import { CreativeShowcase } from "@/components/creative-showcase";
import { showcaseCards } from "@/lib/showcase";
import { HomeSearch } from "@/components/home-search";
import { PersonalPanel } from "@/components/personal-panel";
import { SpatialHero } from "@/components/spatial/spatial-hero";
import { DigitalRain } from "@/components/digital-rain";
import { MatrixDecode } from "@/components/matrix-decode";
import { CursorSpotlight, PointerCards } from "@/components/motion/pointer-fx";
import { ResourceMark } from "@/components/resource-mark";
import { categoryName } from "@/lib/taxonomy";
import { ResourceOpenLink } from "@/components/resource-open-link";
import type { Locale } from "@/lib/i18n";
import type { Resource } from "@/lib/types";

const STYLE_IDS = ["liquid-glass", "spatial", "bento", "editorial", "aurora", "brutalism"] as const;

const COPY = {
  pt: {
    metaTitle: "DevDocX — Descobre. Constrói. Evolui.",
    kicker: "catálogo aberto",
    verified: "links verificados",
    questionLead: "O que queres",
    questionAccent: "criar",
    questionTail: "hoje?",
    lede:
      "Escreve o que queres fazer, em português normal. O DevDocX encontra recursos reais, mostra demonstrações e abre um caminho — sem rankings inventados.",
    startByGoal: "Caminhos para começar",
    intents: [
      { href: "/goals/learn-programming", label: "Aprender a programar", hint: "Percursos ordenados, desde o primeiro terminal." },
      { href: "/goals/website", label: "Criar websites", hint: "Framework, estilos, componentes e publicação." },
      { href: "/goals/desktop-app", label: "Aplicações desktop", hint: "Janela nativa, empacotamento e atualizações." },
      { href: "/goals/mobile-app", label: "Aplicações mobile", hint: "Android e iOS a partir de uma base." },
      { href: "/goals/game", label: "Criar jogos", hint: "Motor, protótipo jogável e arte com licença." },
      { href: "/goals/learn-design", label: "Melhorar designs", hint: `${VISUAL_STYLES.length} estilos, tipografia e efeitos reais.` },
      { href: "/goals/ai-coding", label: "Programar com IA", hint: "Agentes, contexto, revisão e limites." },
      { href: "/goals/solve-problem", label: "Resolver problemas", hint: "Encontrar a causa antes de mudar código." },
      { href: "/library", label: "Explorar recursos", hint: `${LIBRARY_ITEMS.length} experiências, componentes e efeitos.` },
    ],
    resources: "recursos",
    openSource: "open source",
    trails: "trilhas",
    noTracking: "sem tracking",
    drag: "move o cursor para interagir",
    openLibrary: "abrir a biblioteca",
    libraryKicker: "Biblioteca universal",
    libraryTitle: "Não só links. Coisas que podes experimentar.",
    exploreLibrary: "Explorar",
    open: "Experimentar",
    seeSource: "Ver origem",
    editorial: "Seleção editorial",
    editorialTitle: "Ferramentas com uma razão declarada.",
    openCatalogue: "Abrir catálogo",
    learn: "Aprender com ordem",
    learnTitle: "Uma progressão, não uma lista de links.",
    allTrails: "Todas as trilhas",
    steps: "passos",
    min: "min",
    designKicker: "Design Explorer",
    designTitle: "Estilos que mostram a técnica, não só a cor.",
    effects: "Effect Atlas",
    seeStyles: "Ver estilos",
    aiTitle: "Descreve o objetivo. Recebe um caminho com fontes.",
    aiBody:
      "A pesquisa local funciona sempre. Quando envias uma pergunta, a IA recebe o contexto do catálogo necessário para responder — com ferramentas reais, preços e limites declarados.",
    openAssistant: "Abrir o assistente",
    packs: "packs prontos",
    terminalLabel: "Exemplo de objetivos que a pesquisa compreende",
    terminal: [
      "quero animações quando mudo de página",
      "quero um site com liquid glass",
      "quero alternativas gratuitas ao Cursor",
    ],
    intentLine: "intenção + sinónimos + catálogo",
    verifiedLine: "verificados ·",
    review: "em revisão ·",
    discovered: "descobertos",
    methodology: "metodologia",
    sources: "fontes",
    limits: "limitações",
    materialNative: "material nativo",
    approximation: "aproximação web",
    nativeCss: "css nativo",
    free: "gratuito",
    freeTier: "free tier",
    ownLicence: "licença própria",
  },
  en: {
    metaTitle: "DevDocX — Discover. Build. Evolve.",
    kicker: "open catalogue",
    verified: "verified links",
    questionLead: "What do you want to",
    questionAccent: "create",
    questionTail: "today?",
    lede:
      "Write what you want to make, in plain words. DevDocX finds real resources, shows demonstrations and opens a path — with no invented rankings.",
    startByGoal: "Paths to start",
    intents: [
      { href: "/goals/learn-programming", label: "Learn to code", hint: "Ordered paths, from the first terminal." },
      { href: "/goals/website", label: "Build websites", hint: "Framework, styles, components and publishing." },
      { href: "/goals/desktop-app", label: "Desktop applications", hint: "Native window, packaging and updates." },
      { href: "/goals/mobile-app", label: "Mobile applications", hint: "Android and iOS from one codebase." },
      { href: "/goals/game", label: "Build games", hint: "Engine, playable prototype and licensed art." },
      { href: "/goals/learn-design", label: "Improve designs", hint: `${VISUAL_STYLES.length} styles, typography and real effects.` },
      { href: "/goals/ai-coding", label: "Code with AI", hint: "Agents, context, review and limits." },
      { href: "/goals/solve-problem", label: "Solve a problem", hint: "Find the cause before changing code." },
      { href: "/library", label: "Explore resources", hint: `${LIBRARY_ITEMS.length} experiences, components and effects.` },
    ],
    resources: "resources",
    openSource: "open source",
    trails: "trails",
    noTracking: "no tracking",
    drag: "move the cursor to interact",
    openLibrary: "open the library",
    libraryKicker: "Universal library",
    libraryTitle: "Not just links. Things you can try.",
    exploreLibrary: "Explore",
    open: "Try it",
    seeSource: "View source",
    editorial: "Editorial selection",
    editorialTitle: "Tools with a stated reason.",
    openCatalogue: "Open the catalogue",
    learn: "Learn in order",
    learnTitle: "A progression, not a list of links.",
    allTrails: "All trails",
    steps: "steps",
    min: "min",
    designKicker: "Design Explorer",
    designTitle: "Styles that show the technique, not just the colour.",
    effects: "Effect Atlas",
    seeStyles: "See styles",
    aiTitle: "Describe the goal. Get a path with sources.",
    aiBody:
      "Local search always works. When you send a question, the AI receives the catalogue context it needs to answer — with real tools, prices and stated limits.",
    openAssistant: "Open the assistant",
    packs: "ready-made packs",
    terminalLabel: "Examples of goals the search understands",
    terminal: [
      "I want animations when I change page",
      "I want a site with liquid glass",
      "I want free alternatives to Cursor",
    ],
    intentLine: "intent + synonyms + catalogue",
    verifiedLine: "verified ·",
    review: "in review ·",
    discovered: "discovered",
    methodology: "methodology",
    sources: "sources",
    limits: "limitations",
    materialNative: "native material",
    approximation: "web approximation",
    nativeCss: "native CSS",
    free: "free",
    freeTier: "free tier",
    ownLicence: "own licence",
  },
} as const;

const INTENT_ICONS = [
  BookOpen,
  Globe,
  Monitor,
  Smartphone,
  Gamepad2,
  SwatchBook,
  Bot,
  Wrench,
  Layers,
] as const;

async function localeFromCookie(): Promise<Locale> {
  return (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await localeFromCookie();
  return {
    title: locale === "en" ? "DevDocX — Discover. Build. Evolve." : "DevDocX — Descobre. Constrói. Evolui.",
    description:
      locale === "en"
        ? "A verified catalogue of development tools, a universal library of components, effects, video, 3D and design references, and a workspace to turn an idea into a real project."
        : "Um catálogo verificado de ferramentas, uma biblioteca universal de componentes, efeitos, vídeo, 3D e referências de design, e um workspace para transformar uma ideia num projeto real.",
  };
}

function statusLabel(style: (typeof VISUAL_STYLES)[number], locale: Locale) {
  const copy = COPY[locale];
  if (style.status === "native-material") return copy.materialNative;
  if (style.status === "approximation") return copy.approximation;
  return copy.nativeCss;
}

function FeatureTile({
  resource,
  locale,
  lead = false,
}: {
  resource: Resource;
  locale: Locale;
  lead?: boolean;
}) {
  const copy = COPY[locale];
  return (
    <ViewTransition name={`resource-card-${resource.slug}`} share="morph" default="none">
      <ResourceOpenLink
        href={`/resources/${resource.slug}`}
        slug={resource.slug}
        className={`home-feature group ${lead ? "home-feature--lead" : ""}`}
        data-pointer-card={resource.slug}
      >
        <span className="home-feature__arrow" aria-hidden="true">
          <ArrowUpRight size={lead ? 20 : 16} />
        </span>
        <div className="flex items-center justify-between gap-2">
          <ViewTransition name={`resource-logo-${resource.slug}`} share="morph" default="none">
            <ResourceMark slug={resource.slug} name={resource.name} size={lead ? 54 : 38} />
          </ViewTransition>
          <span className="home-feature__category pr-6">{categoryName(resource.category, locale)}</span>
        </div>
        <p className="home-feature__name">
          <ViewTransition name={`resource-title-${resource.slug}`} share="text-morph" default="none">
            <span>{resource.name}</span>
          </ViewTransition>
        </p>
        <p className="home-feature__summary">{locale === "en" ? resource.summaryEn : resource.summary}</p>
        <div className="home-feature__meta">
          <span className="rounded-full border border-line px-2 py-0.5 text-[calc(11px*var(--ts))] text-fg-muted">
            {resource.pricing === "free" ? copy.free : resource.pricing === "freemium" ? copy.freeTier : resource.pricing}
          </span>
          <span className="rounded-full border border-line px-2 py-0.5 text-[calc(11px*var(--ts))] text-fg-muted">
            {resource.licenseGroup === "open" ? resource.license.toUpperCase() : copy.ownLicence}
          </span>
          <span className="ml-auto hidden font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint sm:inline">
            {resource.platforms.slice(0, 3).join(" · ")}
          </span>
        </div>
      </ResourceOpenLink>
    </ViewTransition>
  );
}

export default async function HomePage() {
  const locale = await localeFromCookie();
  const copy = COPY[locale];
  const featured = RESOURCES.filter((resource) => resource.featured).slice(0, 6);
  const lead = featured[0];
  const trails = TRAILS.slice(0, 3).map((trail) => trailFor(trail, locale));
  const personalTrails = Object.fromEntries(
    TRAILS.map((trail) => {
      const localised = trailFor(trail, locale);
      return [trail.slug, { slug: trail.slug, title: localised.title, minutes: localised.minutes, steps: localised.steps.length }];
    }),
  );
  const personalPacks = Object.fromEntries(
    PACKS.map((pack) => {
      const localised = packFor(pack, locale);
      return [
        pack.slug,
        {
          slug: pack.slug,
          name: localised.name,
          items: localised.items.length,
          levelLabel: locale === "en" ? TRAIL_LEVEL_LABELS_EN[pack.level] : pack.level,
        },
      ];
    }),
  );
  const styles = STYLE_IDS.map((id) => VISUAL_STYLES.find((style) => style.id === id)).filter(
    (style): style is (typeof VISUAL_STYLES)[number] => Boolean(style),
  );
  const libraryHighlights = LIBRARY_ITEMS.filter((item) => item.featured).slice(0, 6);

  return (
    <div>
      {/* ------------------------------------------------------------- hero */}
      <section className="home-hero">
        <DigitalRain className="hero-rain" />
        <div className="matrix-field" aria-hidden="true">
          <span className="matrix-field__scan" />
          {["a", "b", "c", "d", "e"].map((stream) => (
            <span key={stream} className={`matrix-field__stream matrix-field__stream--${stream}`} />
          ))}
          <span className="matrix-field__corner matrix-field__corner--tl" />
          <span className="matrix-field__corner matrix-field__corner--br" />
        </div>
        <div className="home-hero__grid">
          <div className="min-w-0">
            <span className="home-kicker">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {copy.kicker} · {CATALOG_STATS.linkVerified} {copy.verified}
            </span>

            <CursorSpotlight className="home-title-spot" radius={260}>
              <h1 className="home-title home-title--question">
                {copy.questionLead} <MatrixDecode text={copy.questionAccent} className="kinetic-word matrix-decode" />{" "}
                {copy.questionTail}
              </h1>
            </CursorSpotlight>

            <p className="home-lede">{copy.lede}</p>

            <div className="mt-5 max-w-[620px]">
              <HomeSearch />
            </div>

            <nav aria-label={copy.startByGoal} className="home-intents home-intents--wide" data-tour="intents">
              {copy.intents.map((intent, index) => {
                const Icon = INTENT_ICONS[index] ?? BookOpen;
                return (
                  <Link key={intent.href} href={intent.href} data-index={`0${index + 1}`} className="home-intent group">
                    <span className="home-intent__top">
                      <Icon size={17} strokeWidth={1.9} />
                      <ArrowUpRight size={14} className="opacity-0 transition group-hover:opacity-100" />
                    </span>
                    <span className="home-intent__text">
                      <span className="home-intent__title block pr-5">{intent.label}</span>
                      <span className="home-intent__hint mt-1 block">{intent.hint}</span>
                    </span>
                  </Link>
                );
              })}
            </nav>

            <p className="home-signal">
              <span><strong>{CATALOG_STATS.total}</strong> {copy.resources}</span>
              <span><strong>{CATALOG_STATS.openSource}</strong> {copy.openSource}</span>
              <span><strong>{TRAILS.length}</strong> {copy.trails}</span>
              <span className="inline-flex items-center gap-1"><ShieldCheck size={11} className="text-ok" /> {copy.noTracking}</span>
            </p>
          </div>

          <div className="min-w-0">
            <SpatialHero />
            <p className="mt-2.5 flex items-center justify-between gap-3 text-[calc(12px*var(--ts))] text-fg-muted">
              <span className="font-mono uppercase tracking-[0.08em]">{copy.drag}</span>
              <Link href="/library" className="inline-flex items-center gap-1 hover:text-fg">
                {copy.openLibrary} <ArrowRight size={11} />
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- library */}
      <section className="home-section home-library">
        <div className="home-head">
          <div>
            <p className="kicker">{copy.libraryKicker}</p>
            <h2 className="mt-1.5">{copy.libraryTitle}</h2>
          </div>
          <Link href="/library" className="inline-flex min-h-9 items-center gap-1 text-[calc(13px*var(--ts))] text-accent hover:underline">
            {copy.exploreLibrary} {LIBRARY_ITEMS.length} {copy.resources} <ArrowUpRight size={13} />
          </Link>
        </div>
        <div className="home-library__grid">
          {libraryHighlights.map((item) => {
            const description = descriptionFor(item, locale).text;
            return (
              <Link key={item.id} href={`/library/item/${item.id}`} className="home-library__card group">
                {item.demo ? (
                  <div className="home-library__art home-library__art--demo" aria-hidden="true">
                    <InteractivePreview demo={item.demo} />
                    <small>{item.sourceName}</small>
                  </div>
                ) : (
                  <div className={`home-library__art art-${item.kind}`} aria-hidden="true">
                    <span>{item.kind === "component" ? "</>" : item.kind === "effect" ? "✦" : item.kind === "video" ? "▶" : "◇"}</span>
                    <small>{item.sourceName}</small>
                  </div>
                )}
                <div className="home-library__body">
                  <div className="home-library__meta">
                    <span>{kindLabel(item.kind, locale)}</span>
                    <span className={`home-library__preview is-${item.preview}`}>{previewLabel(item.preview, locale)}</span>
                  </div>
                  <h3>{nameFor(item, locale)}</h3>
                  <p>{description}</p>
                  <span className="home-library__open">
                    {item.preview === "interactive" ? copy.open : copy.seeSource} <ArrowUpRight size={12} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* --------------------------------------------------------- showcase */}
      <section className="home-section home-section--line">
        <CreativeShowcase cards={showcaseCards()} />
      </section>

      {/* ---------------------------------------------------------- personal */}
      <section className="home-section home-section--tight">
        <PersonalPanel trails={personalTrails} packs={personalPacks} />
      </section>

      {/* ------------------------------------------------------------- bento */}
      <section className="home-section home-section--line">
        <div className="home-head">
          <div>
            <p className="kicker">{copy.editorial}</p>
            <h2 className="mt-1.5">{copy.editorialTitle}</h2>
          </div>
          <Link href="/explore" className="inline-flex min-h-9 items-center gap-1 text-[calc(13px*var(--ts))] text-accent hover:underline">
            {copy.openCatalogue} <ArrowUpRight size={13} />
          </Link>
        </div>

        <PointerCards className="home-bento">
          {lead && <FeatureTile resource={lead} locale={locale} lead />}
          {featured.slice(1).map((resource) => (
            <FeatureTile key={resource.slug} resource={resource} locale={locale} />
          ))}
        </PointerCards>
      </section>

      {/* ------------------------------------------------------------ trails */}
      <section className="home-section">
        <div className="home-head">
          <div>
            <p className="kicker">{copy.learn}</p>
            <h2 className="mt-1.5">{copy.learnTitle}</h2>
          </div>
          <Link href="/tutorials" className="inline-flex min-h-9 items-center gap-1 text-[calc(13px*var(--ts))] text-accent hover:underline">
            {copy.allTrails} <ArrowUpRight size={13} />
          </Link>
        </div>
        <div className="home-trails">
          {trails.map((trail, index) => {
            return (
              <Link key={trail.slug} href={`/tutorials/${trail.slug}`} className="home-trail group">
                <div className="flex items-center justify-between">
                  <span className="home-trail__number">0{index + 1}</span>
                  <span className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">
                    {locale === "en" ? TRAIL_LEVEL_LABELS_EN[trail.level] : trail.level}
                  </span>
                </div>
                <p className="home-trail__title">{trail.title}</p>
                <p className="mt-1.5 line-clamp-2 text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
                  {trail.summary}
                </p>
                <p className="home-trail__meta flex items-center justify-between">
                  <span>{trail.steps.length} {copy.steps} · {trail.minutes} {copy.min}</span>
                  <ArrowRight size={12} className="text-fg-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ----------------------------------------------------------- design */}
      <section className="home-section home-section--line">
        <div className="home-head">
          <div>
            <p className="kicker">{copy.designKicker}</p>
            <h2 className="mt-1.5">{copy.designTitle}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/effects" className="inline-flex min-h-9 items-center gap-1 text-[calc(13px*var(--ts))] text-fg-muted hover:text-fg">
              {copy.effects} <span className="font-mono text-[calc(10.5px*var(--ts))] text-fg-faint">{EFFECT_ENTRIES.length}</span>
            </Link>
            <Link href="/design" className="inline-flex min-h-9 items-center gap-1 text-[calc(13px*var(--ts))] text-accent hover:underline">
              {copy.seeStyles} <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
        <div className="home-styles">
          {styles.map((style) => (
            <Link key={style.id} href={`/design/${style.id}`} className="home-style group">
              <div className="home-style__art">
                <StyleSwatch id={style.id} />
              </div>
              <div className="home-style__label">
                <span className="font-medium text-fg">{style.name}</span>
                <span className="font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-[0.06em] text-fg-faint">
                  {statusLabel(style, locale)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------------- ai */}
      <section className="home-section">
        <div className="home-ai">
          <div>
            <p className="kicker flex items-center gap-1.5">
              <Sparkles size={11} className="text-accent" /> DevDocX AI
            </p>
            <h2 className="mt-2 max-w-[22ch] font-display text-[calc(28px*var(--ts))] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[calc(34px*var(--ts))]">
              {copy.aiTitle}
            </h2>
            <p className="mt-3 max-w-[48ch] text-[calc(16px*var(--ts))] leading-relaxed text-fg-muted">{copy.aiBody}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                href="/assistant"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-accent px-4 text-[calc(13px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
              >
                {copy.openAssistant} <ArrowRight size={13} />
              </Link>
              <Link href="/packs" className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-line px-3.5 text-[calc(13px*var(--ts))] text-fg-muted hover:text-fg">
                {PACKS.length} {copy.packs} <ArrowUpRight size={12} />
              </Link>
            </div>
          </div>
          <div className="home-ai__terminal" aria-label={copy.terminalLabel}>
            {copy.terminal.map((line) => (
              <div key={line} className="home-ai__row">
                <span className="home-ai__prompt">›</span> {line}
              </div>
            ))}
            <div className="home-ai__row text-fg-faint">
              <Wand2 size={12} className="text-accent" /> {copy.intentLine}
            </div>
          </div>
        </div>

        <div className="home-transparency mt-4">
          <span className="inline-flex items-center gap-1.5">
            <Compass size={12} className="text-accent" /> {CATALOG_STATS.linkVerified} {copy.verifiedLine} {CATALOG_STATS.needsReview}{" "}
            {copy.review} {CATALOG_STATS.discovered} {copy.discovered}
          </span>
          <span className="flex flex-wrap items-center gap-3">
            <Link href="/docs/catalog" className="hover:text-fg">{copy.methodology}</Link>
            <Link href="/docs/sources" className="hover:text-fg">{copy.sources}</Link>
            <Link href="/docs/limitations" className="hover:text-fg">{copy.limits}</Link>
          </span>
        </div>
      </section>
    </div>
  );
}
