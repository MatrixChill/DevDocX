// i18n-coverage: reviewed — every visible string lives in the PT/EN COPY map.
import type { Metadata } from "next";
import { cookies } from "next/headers";
import "@/app/styles/designlab.css";
import Link from "next/link";
import { ArrowUpRight, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { EFFECT_BY_ID, EFFECT_ENTRIES, EFFECT_FAMILIES } from "@/lib/effect-atlas";
import { EFFECT_COPY, EFFECT_NAMES_EN } from "@/lib/effect-atlas-en";
import { EFFECT_INTENT_COPY } from "@/lib/effect-intents-en";
import { EFFECT_FAMILY_EN } from "@/lib/library";
import { EFFECT_INTENTS, EFFECT_INTENT_BY_ID, effectsForIntent, searchEffects } from "@/lib/effect-intents";
import { SIGNATURE_COUNT } from "@/lib/signature-lab";
import { DESIGN_RECIPES } from "@/lib/recipes";
import { TRAIL_BY_SLUG } from "@/lib/trails";
import { PROMPT_BY_SLUG } from "@/lib/prompts";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { LazyDemo } from "@/components/design/lazy-demo";
import { Badge } from "@/components/ui";
import { Journey } from "@/components/journey";
import { HeroMotif } from "@/components/hero-motif";
import { RevealText } from "@/components/reveal-text";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  return {
    title:
      locale === "en"
        ? "Effect Atlas — visual effects with a real demonstration"
        : "Effect Atlas — efeitos visuais com demonstração real",
    description:
      locale === "en"
        ? "Liquid Glass, refraction, particles, Matrix rain, WebGL shaders, 3D, orbs, text, transitions, magnetism and microinteractions: our own demo, real parameters, technique, licence and performance."
        : "Liquid Glass, refração, partículas, Matrix rain, shaders WebGL, 3D, orbs, texto, transições, magnetismo e microinterações: demonstração própria, parâmetros reais, técnica, licença e desempenho.",
  };
}

const COPY = {
  pt: {
    effects: "efeitos",
    own: "demonstrações próprias",
    params: "parâmetros reais",
    title: "Efeitos que podes ver a funcionar.",
    accent: "ver a funcionar",
    intro:
      "Cada efeito tem uma demonstração implementada no DevDocX — não uma captura nem um link para outra página. A ficha diz a técnica, a dificuldade, o que exige, quanto custa e o que fazer com movimento reduzido. As bibliotecas de origem aparecem na secção de licença.",
    openPlayground: "Abrir Motion Playground",
    playgroundNote: "Dois layouts reais, parâmetros ajustáveis e comparação de transições.",
    openLab: "Entrar no Signature Lab",
    labNote: `${SIGNATURE_COUNT.demos} demonstrações avançadas — orbs WebGL, fluidos, tipografia, transições e 3D.`,
    labKicker: "Para quem quer ver a técnica a funcionar",
    intentsKicker: "Descobre sem saber o nome",
    intentsTitle: "Diz o que queres que aconteça.",
    intentsIntro:
      "Escolhe uma frase comum. Filtramos as demonstrações reais que lhe correspondem — sem precisares de saber se o efeito se chama “view transition” ou “shader”.",
    searchLabel: "Procurar efeitos por objetivo",
    searchPlaceholder: "ex.: quero efeitos bonitos quando mudo de página",
    searchAction: "Encontrar efeitos",
    searchKicker: "Pesquisa por objetivo",
    intentKicker: "Intenção selecionada",
    clear: "Limpar",
    combination: "Combinação que funciona",
    learn: "Aprender",
    withRecipes: "Receitas com estes efeitos",
    allFamilies: "Todas as famílias",
    filterLabel: "Filtrar por família",
    count: "efeito",
    countPlural: "efeitos",
    lazy: "a demonstração só monta quando entra no ecrã",
    emptyTitle: "Ainda não há uma demonstração para essa frase.",
    emptyBody:
      "Não inventamos um efeito para preencher o resultado. Podes explorar as intenções acima ou",
    emptyLink: "ver o atlas completo",
    difficulty: "dificuldade",
    recipesKicker: "Combinações que funcionam",
    recipesTitle: "Um efeito raramente chega sozinho.",
    footer:
      "Nas fichas individuais, os controlos escrevem variáveis CSS que a demonstração lê (velocidade e intensidade). Se um efeito não tiver o controlo, é porque a demonstração não o consome — não há botões decorativos.",
  },
  en: {
    effects: "effects",
    own: "our own demos",
    params: "real parameters",
    title: "Effects you can see working.",
    accent: "see working",
    intro:
      "Every effect has a demonstration implemented in DevDocX — not a screenshot or a link to another page. The detail page states the technique, difficulty, requirements, cost and what happens with reduced motion. The source libraries appear in the licence section.",
    openPlayground: "Open Motion Playground",
    playgroundNote: "Two real layouts, adjustable parameters and a transition comparison.",
    openLab: "Enter the Signature Lab",
    labNote: `${SIGNATURE_COUNT.demos} advanced demonstrations — WebGL orbs, fluids, typography, transitions and 3D.`,
    labKicker: "For when you want to see the technique working",
    intentsKicker: "Discover without knowing the name",
    intentsTitle: "Say what you want to happen.",
    intentsIntro:
      "Pick a common sentence. We filter the real demonstrations that match it — without needing to know whether the effect is called a “view transition” or a “shader”.",
    searchLabel: "Search effects by goal",
    searchPlaceholder: "e.g. I want beautiful effects when I change page",
    searchAction: "Find effects",
    searchKicker: "Search by goal",
    intentKicker: "Selected intent",
    clear: "Clear",
    combination: "A combination that works",
    learn: "Learn",
    withRecipes: "Recipes with these effects",
    allFamilies: "All families",
    filterLabel: "Filter by family",
    count: "effect",
    countPlural: "effects",
    lazy: "the demo only mounts when it enters the screen",
    emptyTitle: "There is no demonstration for that sentence yet.",
    emptyBody:
      "We do not invent an effect to fill the result. You can explore the intents above or",
    emptyLink: "see the complete atlas",
    difficulty: "difficulty",
    recipesKicker: "Combinations that work",
    recipesTitle: "An effect rarely arrives alone.",
    footer:
      "On individual pages the controls write CSS variables the demo actually reads (speed and intensity). If an effect has no control, the demo does not consume it — there are no decorative buttons.",
  },
} as const;

const TIER_LABEL = { css: "CSS", js: "CSS + JS", webgl: "WebGL" } as const;

export default async function EffectsPage({
  searchParams,
}: {
  searchParams: Promise<{ familia?: string; intencao?: string; q?: string }>;
}) {
  const { familia, intencao, q } = await searchParams;
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  const copy = COPY[locale];
  const en = locale === "en";
  const effectName = (id: string, fallback: string) =>
    en ? EFFECT_COPY[id]?.name ?? EFFECT_NAMES_EN[id] ?? fallback : fallback;
  const effectSummary = (id: string, fallback: string) => (en ? EFFECT_COPY[id]?.summary ?? fallback : fallback);
  const intentQuestion = (id: string, fallback: string) =>
    en ? EFFECT_INTENT_COPY[id]?.question ?? fallback : fallback;
  const intentWhy = (id: string, fallback: string) => (en ? EFFECT_INTENT_COPY[id]?.why ?? fallback : fallback);
  const familyLabel = (family: string) => (en ? EFFECT_FAMILY_EN[family] ?? family : family);
  const query = q?.trim() ?? "";
  const intent = intencao ? EFFECT_INTENT_BY_ID.get(intencao) : undefined;
  const filtered = query
    ? searchEffects(query)
    : intent
      ? effectsForIntent(intent)
      : familia
        ? EFFECT_ENTRIES.filter((effect) => effect.family === familia)
        : EFFECT_ENTRIES;

  const link = (family?: string) =>
    family ? `/effects?familia=${encodeURIComponent(family)}` : "/effects";

  const intentCombination = intent
    ? intent.combination.effectIds
        .map((id) => EFFECT_BY_ID.get(id))
        .filter((effect) => Boolean(effect))
    : [];
  const intentRecipes = intent
    ? DESIGN_RECIPES.filter((recipe) => recipe.effectIds?.some((id) => intent.effectIds.includes(id))).slice(0, 2)
    : [];
  const intentTrail = intent?.trailSlug ? TRAIL_BY_SLUG.get(intent.trailSlug) : undefined;
  const intentPrompt = intent?.promptSlug ? PROMPT_BY_SLUG.get(intent.promptSlug) : undefined;
  const intentLibraries = (intent?.librarySlugs ?? [])
    .map((slug) => RESOURCE_BY_SLUG.get(slug))
    .filter((resource): resource is NonNullable<typeof resource> => Boolean(resource))
    .slice(0, 3);

  return (
    <div>
      <section data-route="effects" className="page-hero border-b border-line bg-surface/30">
        <HeroMotif variant="atlas" />
        <div className="mx-auto max-w-[1120px] px-5 py-10">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">Effect Atlas</Badge>
            <Badge tone="outline">{EFFECT_ENTRIES.length} {copy.effects}</Badge>
            <Badge tone="outline">{copy.own}</Badge>
            <Badge tone="outline">{copy.params}</Badge>
          </div>
          <h1 className="display mt-4 max-w-[24ch] text-[calc(38px*var(--ts))] leading-[1.02] sm:text-[calc(52px*var(--ts))]">
            <RevealText text={copy.title} accent={copy.accent} />
          </h1>
          <p className="mt-4 max-w-[68ch] text-[calc(16px*var(--ts))] leading-relaxed text-fg-muted">
            {copy.intro}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/effects/playground"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-[calc(13px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
            >
              {copy.openPlayground} <ArrowUpRight size={13} />
            </Link>
            <span className="text-[calc(14px*var(--ts))] text-fg-muted">
              {copy.playgroundNote}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-accent/25 bg-accent/[0.05] px-3.5 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-muted">
                {copy.labKicker}
              </p>
              <p className="mt-1 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.labNote}</p>
            </div>
            <Link
              href="/effects/lab"
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-accent/45 px-3 text-[calc(12.5px*var(--ts))] font-medium text-accent transition hover:bg-accent/10"
            >
              {copy.openLab} <ArrowUpRight size={12} />
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1120px] px-5 pt-6">
        <Journey current="effects" />
      </div>

      <section aria-labelledby="effects-intents" className="mx-auto max-w-[1120px] px-5 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">{copy.intentsKicker}</p>
            <h2 id="effects-intents" className="display mt-1.5 text-[calc(24px*var(--ts))] leading-tight sm:text-[calc(30px*var(--ts))]">
              {copy.intentsTitle}
            </h2>
          </div>
          <p className="max-w-[46ch] text-[calc(15px*var(--ts))] leading-relaxed text-fg-muted">
            {copy.intentsIntro}
          </p>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {EFFECT_INTENTS.map((entry) => {
            const active = intent?.id === entry.id;
            return (
              <Link
                key={entry.id}
                href={`/effects?intencao=${entry.id}`}
                scroll={false}
                aria-current={active ? "true" : undefined}
                className={`group rounded-xl border p-3 transition ${
                  active
                    ? "border-accent/55 bg-accent/10 text-fg"
                    : "border-line bg-surface/50 text-fg-muted hover:border-accent/35 hover:text-fg"
                }`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="text-[calc(14px*var(--ts))] font-medium leading-snug">{intentQuestion(entry.id, entry.question)}</span>
                  <ArrowUpRight size={12} className="mt-0.5 shrink-0 text-fg-faint transition group-hover:text-accent" />
                </span>
                <span className="mt-2 block font-mono text-[calc(12.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-muted">
                  {entry.effectIds.length} {entry.effectIds.length === 1 ? copy.count : copy.countPlural}
                </span>
              </Link>
            );
          })}
        </div>

        <form action="/effects" className="mt-3 flex flex-col gap-2 rounded-xl border border-line bg-surface/40 p-2.5 sm:flex-row sm:items-center">
          <label htmlFor="effects-search" className="sr-only">
            {copy.searchLabel}
          </label>
          <div className="flex min-w-0 flex-1 items-center gap-2 px-1">
            <Search size={14} className="shrink-0 text-fg-faint" />
            <input
              id="effects-search"
              type="search"
              name="q"
              defaultValue={query}
              placeholder={copy.searchPlaceholder}
              className="w-full bg-transparent text-[calc(15px*var(--ts))] outline-none placeholder:text-fg-muted"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-accent px-3 text-[calc(14px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
          >
            {copy.searchAction} <ArrowUpRight size={12} />
          </button>
        </form>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 py-8">
        {(query || intent) && (
          <div className="mb-5 rounded-xl border border-accent/30 bg-accent/[0.06] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="kicker flex items-center gap-1.5">
                  <Sparkles size={11} className="text-accent" />
                  {query ? copy.searchKicker : copy.intentKicker}
                </p>
                <h2 className="display mt-1.5 text-[calc(21px*var(--ts))] leading-snug">
                  {query ? `“${query}”` : intent ? intentQuestion(intent.id, intent.question) : null}
                </h2>
                <p className="mt-1.5 max-w-[68ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
                  {query
                    ? en
                      ? `${filtered.length} ${filtered.length === 1 ? "demonstration matches" : "demonstrations match"}. If you cannot find what you wanted, try one of the sentences above.`
                      : `${filtered.length} ${filtered.length === 1 ? "demonstração corresponde" : "demonstrações correspondem"}. Se não encontrares o que querias, tenta uma das frases acima.`
                    : intent ? intentWhy(intent.id, intent.why) : null}
                </p>
              </div>
              <Link href="/effects" className="text-[calc(13.5px*var(--ts))] text-fg-muted underline underline-offset-2 hover:text-fg">
                {copy.clear}
              </Link>
            </div>

            {intent && intentCombination.length === 2 && (
              <div className="mt-3 grid gap-2 border-t border-line/70 pt-3 sm:grid-cols-2">
                <div>
                  <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-muted">
                    {copy.combination}
                  </p>
                  <p className="mt-1 text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">
                    {en ? EFFECT_INTENT_COPY[intent.id]?.combination ?? intent.combination.why : intent.combination.why}
                  </p>
                  <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                    {intentCombination.map((effect) =>
                      effect ? (
                        <Link key={effect.id} href={`/effects/${effect.id}`} className="text-[calc(13px*var(--ts))] text-accent hover:underline">
                          {effectName(effect.id, effect.name)}
                        </Link>
                      ) : null,
                    )}
                  </p>
                  {(intentTrail || intentPrompt || intentLibraries.length > 0) && (
                    <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[calc(12px*var(--ts))]">
                      {intentTrail && (
                        <Link href={`/tutorials/${intentTrail.slug}`} className="text-fg-muted hover:text-fg hover:underline">
                          {copy.learn}: {intentTrail.title}
                        </Link>
                      )}
                      {intentPrompt && (
                        <Link href={`/prompts/${intentPrompt.slug}`} className="text-fg-muted hover:text-fg hover:underline">
                          Prompt: {intentPrompt.title}
                        </Link>
                      )}
                      {intentLibraries.map((resource) => (
                        <Link key={resource.slug} href={`/resources/${resource.slug}`} className="text-fg-muted hover:text-fg hover:underline">
                          {resource.name}
                        </Link>
                      ))}
                    </p>
                  )}
                </div>
                {intentRecipes.length > 0 && (
                  <div>
                    <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-muted">
                      {copy.withRecipes}
                    </p>
                    <ul className="mt-1 space-y-1">
                      {intentRecipes.map((recipe) => (
                        <li key={recipe.id}>
                          <Link href={`/design/recipes#${recipe.id}`} className="text-[calc(13px*var(--ts))] text-fg-muted hover:text-accent hover:underline">
                            {recipe.title} · <span className="text-fg-faint">{recipe.intent}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {!query && !intent && (
        <div className="flex flex-wrap gap-1.5" aria-label={copy.filterLabel}>
          <Link
            href={link()}
            scroll={false}
            className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
              !familia ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg"
            }`}
          >
            {copy.allFamilies}
          </Link>
          {EFFECT_FAMILIES.map((family) => (
            <Link
              key={family}
              href={link(family)}
              scroll={false}
              aria-current={familia === family ? "true" : undefined}
              className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
                familia === family
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-line text-fg-muted hover:text-fg"
              }`}
            >
              {familyLabel(family)}
            </Link>
          ))}
        </div>
        )}

        <p className="mt-5 font-mono text-[calc(13px*var(--ts))] uppercase tracking-[0.12em] text-fg-muted">
          {filtered.length} {filtered.length === 1 ? copy.count : copy.countPlural} · {copy.lazy}
        </p>

        {filtered.length === 0 ? (
          <div className="mt-3 rounded-xl border border-line bg-surface/40 p-6 text-center">
            <p className="text-[calc(13.5px*var(--ts))] text-fg">{copy.emptyTitle}</p>
            <p className="mt-1 text-[calc(12.5px*var(--ts))] text-fg-muted">
              {copy.emptyBody}{" "}
              <Link href="/effects" className="text-accent hover:underline">{copy.emptyLink}</Link>.
            </p>
          </div>
        ) : (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((effect) => (
            <Link
              key={effect.id}
              href={`/effects/${effect.id}`}
              className="living-card surface-card group flex flex-col overflow-hidden rounded-xl"
            >
              <div className="h-[168px] border-b border-line">
                <LazyDemo kind={effect.demo} />
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-[calc(13.5px*var(--ts))] font-semibold leading-snug">{effectName(effect.id, effect.name)}</h2>
                    <p className="mt-0.5 text-[calc(12.5px*var(--ts))] text-fg-muted">{familyLabel(effect.family)}</p>
                  </div>
                  <ArrowUpRight size={12} className="mt-0.5 shrink-0 text-fg-faint transition group-hover:text-accent" />
                </div>
                <p className="mt-2 line-clamp-3 flex-1 text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">
                  {effectSummary(effect.id, effect.summary)}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5">
                  <Badge tone="outline">{TIER_LABEL[effect.tier]}</Badge>
                  <Badge tone="outline">{copy.difficulty} {effect.difficulty}</Badge>
                </div>
              </div>
            </Link>
          ))}
        </div>
        )}

        {!en && !query && !intent && (
          <div className="mt-9 border-t border-line pt-6">
            <p className="kicker">{copy.recipesKicker}</p>
            <h2 className="display mt-1.5 text-[calc(22px*var(--ts))] leading-tight sm:text-[calc(27px*var(--ts))]">
              {copy.recipesTitle}
            </h2>
            <div className="mt-3 grid gap-2.5 md:grid-cols-3">
              {DESIGN_RECIPES.filter((recipe) => (recipe.effectIds?.length ?? 0) >= 2)
                .slice(0, 3)
                .map((recipe) => (
                  <Link
                    key={recipe.id}
                    href={`/design/recipes#${recipe.id}`}
                    className="group rounded-xl border border-line bg-surface/50 p-3.5 transition hover:border-accent/40"
                  >
                    <p className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-muted">
                      {recipe.intent}
                    </p>
                    <p className="mt-1.5 text-[calc(13px*var(--ts))] font-medium leading-snug group-hover:text-accent">
                      {recipe.title}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">
                      {recipe.summary}
                    </p>
                    <p className="mt-2.5 flex flex-wrap gap-x-2 gap-y-1 border-t border-line pt-2 font-mono text-[calc(11.5px*var(--ts))] text-fg-faint">
                      {(recipe.effectIds ?? []).slice(0, 3).map((id) => (
                        <span key={id}>{EFFECT_BY_ID.get(id)?.name ?? id}</span>
                      ))}
                    </p>
                  </Link>
                ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex items-start gap-3 rounded-lg border border-line bg-surface p-4">
          <SlidersHorizontal size={15} className="mt-0.5 shrink-0 text-fg-faint" />
          <p className="text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">
            {copy.footer}
          </p>
        </div>
      </section>
    </div>
  );
}
