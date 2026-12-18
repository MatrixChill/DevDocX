// i18n-coverage: reviewed — every visible string has a PT/EN COPY entry.
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";
import { VISUAL_STYLES } from "@/lib/styles";
import { DESIGN_COMPONENTS } from "@/lib/components";
import { styleForLocale } from "@/lib/style-copy-en";
import { getServerLocale } from "@/lib/locale-server";
import { StyleSwatch } from "@/components/style-swatch";
import { Badge } from "@/components/ui";
import { DesignCombo } from "./design-combo";
import { RevealText } from "@/components/reveal-text";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return locale === "en"
    ? {
        title: "Design Explorer — visual styles with technique and limits",
        description:
          "Explore Liquid Glass, Bento Grid, Editorial, Terminal UI and other styles: how they are implemented, performance cost, browser support and related resources.",
      }
    : {
        title: "Design Explorer — estilos visuais com técnica e limites",
        description:
          "Explora Liquid Glass, Bento Grid, Editorial, Terminal UI e outros estilos: como se implementam, custo de desempenho, browser support e recursos relacionados.",
      };
}

/**
 * Design Discovery: the same destinations, named by what a person wants.
 * Every entry points at an existing page; nothing here is a new hub. The
 * `preview` text states what can actually be seen there, so a list is never
 * presented as a demo.
 */
const DISCOVERY = [
  {
    href: "/library/inspiration",
    pt: { label: "Websites de inspiração", body: "Sites reais, com a técnica que os define identificada.", preview: "ligações verificadas" },
    en: { label: "Websites for inspiration", body: "Real sites, with the technique that defines them named.", preview: "verified links" },
  },
  {
    href: "/skills",
    pt: { label: "Skills de design", body: "Instruções para agentes, como Frontend Design e Impeccable, com origem e licença.", preview: "texto e licença" },
    en: { label: "Design skills", body: "Agent instructions such as Frontend Design and Impeccable, with origin and licence.", preview: "text and licence" },
  },
  {
    href: "/prompts",
    pt: { label: "Prompts de design", body: "Pedidos revistos, com restrições e critérios de aceitação.", preview: "texto revisto" },
    en: { label: "Design prompts", body: "Reviewed requests with constraints and acceptance criteria.", preview: "reviewed text" },
  },
  {
    href: "/design/components",
    pt: { label: "Componentes individuais", body: "Uma peça de interface de cada vez, com código e limites.", preview: "demonstração própria" },
    en: { label: "Individual components", body: "One interface piece at a time, with code and constraints.", preview: "our own demo" },
  },
  {
    href: "/design/platforms",
    pt: { label: "Galerias por plataforma", body: "Vinte plataformas com categorias, experiências, personalização e guardados locais.", preview: "demonstrações originais" },
    en: { label: "Galleries by platform", body: "Twenty platforms with categories, experiments, customisation and local saves.", preview: "original demos" },
  },
  {
    href: "/design/reference",
    pt: { label: "Análise de imagem de referência", body: "Paleta medida, estilo estimado, fontes, materiais, efeitos e componentes equivalentes.", preview: "processamento local" },
    en: { label: "Reference image analysis", body: "Measured palette, estimated style, fonts, materials, effects and equivalent components.", preview: "local processing" },
  },
  {
    href: "/library",
    pt: { label: "Bibliotecas de componentes", body: "Conjuntos completos, com demo, poster ou preview pendente declarado.", preview: "demonstração ou poster" },
    en: { label: "Component libraries", body: "Full sets, each marked as demo, poster or pending preview.", preview: "demo or poster" },
  },
  {
    href: "/effects",
    pt: { label: "Efeitos e microinterações", body: "Movimento real com parâmetros, custo e acessibilidade.", preview: "demonstração própria" },
    en: { label: "Effects and microinteractions", body: "Real motion with parameters, cost and accessibility.", preview: "our own demo" },
  },
  {
    href: "/lab/glass",
    pt: { label: "Liquid Glass", body: "Vidro com refração e brilho, comparado com a aproximação web.", preview: "demonstração própria" },
    en: { label: "Liquid Glass", body: "Glass with refraction and highlights, compared with the web approximation.", preview: "our own demo" },
  },
  {
    href: "/library/3d",
    pt: { label: "Elementos 3D, orbs e partículas", body: "Orbs, vidro, metal e partículas com palco próprio.", preview: "demonstração própria" },
    en: { label: "3D elements, orbs and particles", body: "Orbs, glass, metal and particles on their own stage.", preview: "our own demo" },
  },
  {
    href: "/design/typography",
    pt: { label: "Fontes", body: "Famílias reais, eixos variáveis e pares comparados.", preview: "tipografia real" },
    en: { label: "Typefaces", body: "Real families, variable axes and compared pairings.", preview: "real type" },
  },
  {
    href: "/design/color",
    pt: { label: "Paletas", body: "Paletas aplicadas com contraste medido e gradientes.", preview: "cor aplicada" },
    en: { label: "Palettes", body: "Applied palettes with measured contrast and gradients.", preview: "applied colour" },
  },
  {
    href: "/design/materials",
    pt: { label: "Materiais", body: "Materiais PBR com parâmetros reais num objeto 3D.", preview: "vista 3D própria" },
    en: { label: "Materials", body: "PBR materials with real parameters on a 3D object.", preview: "our own 3D view" },
  },
  {
    href: "/library",
    pt: { label: "Vídeo e motion", body: "Vídeo na biblioteca universal, com gravações próprias quando existem.", preview: "gravação ou pendente" },
    en: { label: "Video and motion", body: "Video in the universal library, with our own recordings when available.", preview: "recording or pending" },
  },
] as const;

const STATUS_LABEL = {
  "native-material": { pt: "material nativo", en: "native material", tone: "accent" as const },
  "css-native": { pt: "CSS nativo", en: "native CSS", tone: "ok" as const },
  approximation: { pt: "aproximação web", en: "web approximation", tone: "copper" as const },
};

const COPY = {
  pt: {
    kicker: "Design Explorer",
    title: "Estilos com técnica, não só capturas de ecrã.",
    accent: "técnica",
    intro:
      "Cada estilo explica o que é material nativo de uma plataforma e o que é uma aproximação feita com CSS, WebGL ou SVG. As limitações de desempenho e acessibilidade estão declaradas porque são parte da decisão — não detalhes de implementação.",
    styles: "estilos",
    components: "componentes",
    preview: "preview em CSS real",
    noImages: "sem imagens de terceiros",
    effectTitle: "Efeitos com demonstração própria e parâmetros reais.",
    effectBody:
      "Liquid Glass, refração, partículas, Matrix rain, shaders WebGL, 3D, orbs, texto, transições, magnetismo e microinterações — com custo, requisitos e acessibilidade.",
    openAtlas: "Abrir o atlas",
    recipesTitle: "Receitas que combinam um estilo, componentes reais e tokens de movimento.",
    recipesBody:
      "Cada receita declara a intenção, as regras de acessibilidade e o que a estraga. Guarda as tuas num workspace que fica neste browser.",
    recipesCta: "Ver receitas",
    componentsKicker: "Novo · catálogo de componentes",
    componentsTitle: (count: number) =>
      `${count} componentes com demonstração, técnica, licença e acessibilidade.`,
    componentsBody:
      "Vinte plataformas — shadcn/ui, Motion, Figma, Framer, Penpot, Blender, Spline, Rive, GSAP, Three.js, Babylon.js, Uiverse, 21st.dev, Codrops, Tailwind Plus, HyperUI, Magic UI, React Bits, Aceternity e Rare UI — filtradas por origem, categoria e técnica, com exemplos de uso e relações com skills e recursos.",
    componentsCta: "Explorar componentes",
    typeTitle: "Typography Studio — 12 famílias reais, eixos e comparação.",
    typeBody:
      "Muda texto, tamanho, peso, espaçamento, cor e eixos variáveis; compara duas famílias lado a lado e leva o CSS.",
    typeCta: "Abrir estúdio tipográfico",
    colorTitle: "Color & Gradient Studio — paletas aplicadas e contraste medido.",
    colorBody:
      "Oito paletas em dashboards, landings, mobile, IA, terminal e vidro; edita tokens, compõe gradientes e exporta CSS.",
    colorCta: "Abrir estúdio de cor",
    traits: (traits: number, caveats: number) => `${traits} características · ${caveats} limites`,
    note:
      "Os previews não são imagens: são divs com as mesmas propriedades que descrevemos (backdrop-filter, gradientes, sombras). Se um efeito não funcionar no teu browser, o preview mostra exatamente isso.",
  },
  en: {
    kicker: "Design Explorer",
    title: "Styles with technique, not just screenshots.",
    accent: "technique",
    intro:
      "Each style explains what is a platform-native material and what is a web approximation built with CSS, WebGL or SVG. Performance and accessibility limits are stated because they are part of the decision — not implementation trivia.",
    styles: "styles",
    components: "components",
    preview: "real CSS preview",
    noImages: "no third-party images",
    effectTitle: "Effects with their own demo and real parameters.",
    effectBody:
      "Liquid Glass, refraction, particles, Matrix rain, WebGL shaders, 3D, orbs, text, transitions, magnetism and microinteractions — with cost, requirements and accessibility.",
    openAtlas: "Open the atlas",
    recipesTitle: "Recipes that combine a style, real components and motion tokens.",
    recipesBody:
      "Each recipe states its intent, accessibility rules and what breaks it. Keep yours in a workspace stored in this browser.",
    recipesCta: "View recipes",
    componentsKicker: "New · component catalogue",
    componentsTitle: (count: number) =>
      `${count} components with a demo, technique, licence and accessibility notes.`,
    componentsBody:
      "Twenty platforms — shadcn/ui, Motion, Figma, Framer, Penpot, Blender, Spline, Rive, GSAP, Three.js, Babylon.js, Uiverse, 21st.dev, Codrops, Tailwind Plus, HyperUI, Magic UI, React Bits, Aceternity and Rare UI — filtered by source, category and technique, with usage examples and links to skills and resources.",
    componentsCta: "Explore components",
    typeTitle: "Typography Studio — 12 real families, axes and comparison.",
    typeBody:
      "Change text, size, weight, tracking, colour and variable axes; compare two families side by side and take the CSS.",
    typeCta: "Open the type studio",
    colorTitle: "Color & Gradient Studio — applied palettes and measured contrast.",
    colorBody:
      "Eight palettes in dashboards, landings, mobile, AI, terminal and glass; edit tokens, compose gradients and export CSS.",
    colorCta: "Open the colour studio",
    traits: (traits: number, caveats: number) => `${traits} traits · ${caveats} limits`,
    note:
      "Previews are not images: they are divs using the same properties we describe (backdrop-filter, gradients, shadows). If an effect fails in your browser, the preview shows exactly that.",
  },
} as const;

export default async function DesignPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const styles = VISUAL_STYLES.map((style) => styleForLocale(style, locale));

  return (
    <div>
      <div data-route="design" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-10">
          <p className="kicker">{copy.kicker}</p>
          <h1 className="page-title display mt-3 max-w-[24ch] text-[calc(38px*var(--ts))] leading-[1.02] sm:text-[calc(54px*var(--ts))]">
            <RevealText text={copy.title} accent={copy.accent} />
          </h1>
          <p className="mt-4 max-w-[66ch] text-[calc(16px*var(--ts))] leading-relaxed text-fg-muted">
            {copy.intro}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge tone="accent">{styles.length} {copy.styles}</Badge>
            <Badge tone="outline">{DESIGN_COMPONENTS.length} {copy.components}</Badge>
            <Badge tone="outline">{copy.preview}</Badge>
            <Badge tone="outline">{copy.noImages}</Badge>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-5 py-8">
        <section aria-labelledby="design-discovery" className="rounded-xl border border-line bg-surface/40 p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="design-discovery" className="text-[calc(15px*var(--ts))] font-semibold">
              {locale === "en" ? "Start from what you need" : "Começa pelo que precisas"}
            </h2>
            <p className="text-[calc(13px*var(--ts))] text-fg-muted">
              {locale === "en"
                ? "Fourteen entry points, each on an existing page. No new hub."
                : "Catorze pontos de entrada, cada um numa página que já existe. Sem hub novo."}
            </p>
          </div>
          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {DISCOVERY.map((entry) => {
              const text = locale === "en" ? entry.en : entry.pt;
              return (
                <li key={`${entry.href}-${text.label}`}>
                  <Link
                    href={entry.href}
                    className="group flex h-full flex-col gap-1 rounded-lg border border-transparent px-2.5 py-2 transition hover:border-line hover:bg-surface-2"
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[calc(14.5px*var(--ts))] font-medium text-fg">{text.label}</span>
                      <ArrowUpRight size={12} className="mt-0.5 shrink-0 text-fg-faint transition group-hover:text-accent" />
                    </span>
                    <span className="text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{text.body}</span>
                    <span className="mt-auto font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.08em] text-fg-muted">
                      {text.preview}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <DesignCombo />

        <Link
          href="/effects"
          className="group mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 p-4 transition hover:border-accent/45"
        >
          <div>
            <p className="kicker text-accent">Effect Atlas</p>
            <p className="mt-1 text-[calc(14px*var(--ts))] font-semibold">{copy.effectTitle}</p>
            <p className="mt-1 max-w-[62ch] text-[calc(14px*var(--ts))] text-fg-muted">
              {copy.effectBody}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[calc(12px*var(--ts))] font-semibold text-fg">
            {copy.openAtlas} <ArrowUpRight size={13} />
          </span>
        </Link>

        <Link
          href="/design/recipes"
          className="group mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 p-4 transition hover:border-accent/45"
        >
          <div>
            <p className="kicker text-accent">Design Recipes</p>
            <p className="mt-1 text-[calc(14px*var(--ts))] font-semibold">{copy.recipesTitle}</p>
            <p className="mt-1 max-w-[62ch] text-[calc(14px*var(--ts))] text-fg-muted">
              {copy.recipesBody}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[calc(12px*var(--ts))] font-semibold text-fg">
            {copy.recipesCta} <ArrowUpRight size={13} />
          </span>
        </Link>

        <Link
          href="/design/components"
          className="group mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/25 bg-accent/[0.05] p-4 transition hover:border-accent/45"
        >
          <div>
            <p className="kicker text-accent">{copy.componentsKicker}</p>
            <p className="mt-1 text-[calc(14px*var(--ts))] font-semibold">
              {copy.componentsTitle(DESIGN_COMPONENTS.length)}
            </p>
            <p className="mt-1 max-w-[62ch] text-[calc(14px*var(--ts))] text-fg-muted">
              {copy.componentsBody}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-[calc(12px*var(--ts))] font-semibold text-accent-ink">
            {copy.componentsCta} <ArrowUpRight size={13} />
          </span>
        </Link>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Link
            href="/design/typography"
            className="group flex flex-col justify-between gap-4 rounded-xl border border-line bg-surface/60 p-4 transition hover:border-accent/45"
          >
            <div>
              <p className="kicker text-accent">Typography Studio</p>
              <p className="mt-1 text-[calc(14px*var(--ts))] font-semibold">{copy.typeTitle}</p>
              <p className="mt-1 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.typeBody}</p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[calc(12px*var(--ts))] font-semibold text-fg">
              {copy.typeCta} <ArrowUpRight size={13} />
            </span>
          </Link>
          <Link
            href="/design/color"
            className="group flex flex-col justify-between gap-4 rounded-xl border border-line bg-surface/60 p-4 transition hover:border-accent/45"
          >
            <div>
              <p className="kicker text-accent">Color & Gradient Studio</p>
              <p className="mt-1 text-[calc(14px*var(--ts))] font-semibold">{copy.colorTitle}</p>
              <p className="mt-1 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.colorBody}</p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[calc(12px*var(--ts))] font-semibold text-fg">
              {copy.colorCta} <ArrowUpRight size={13} />
            </span>
          </Link>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {styles.map((style) => {
            const status = STATUS_LABEL[style.status];
            return (
              <Link
                key={style.id}
                href={`/design/${style.id}`}
                className="group overflow-hidden rounded-lg border border-line bg-surface transition hover:border-line-strong"
              >
                <div className="h-[150px] border-b border-line">
                  <StyleSwatch id={style.id} />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-[calc(14px*var(--ts))] font-semibold">{style.name}</h2>
                      <p className="mt-1 line-clamp-2 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{style.tagline}</p>
                    </div>
                    <Badge tone={status.tone}>{status[locale]}</Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                    <span className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-wide text-fg-muted">
                      {copy.traits(style.traits.length, style.caveats.length)}
                    </span>
                    <ArrowUpRight size={12} className="text-fg-faint transition group-hover:text-accent" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-lg border border-line bg-surface p-4">
          <Info size={15} className="mt-0.5 shrink-0 text-fg-faint" />
          <p className="text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.note}</p>
        </div>
      </div>
    </div>
  );
}
