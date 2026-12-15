import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { DESIGN_RECIPES } from "@/lib/recipes";
import { recipeFor, recipeSpecFor } from "@/lib/recipes-en";
import { COMPONENT_BY_ID, COMPONENT_SOURCES } from "@/lib/components";
import { STYLE_BY_ID } from "@/lib/styles";
import { EFFECT_BY_ID } from "@/lib/effect-atlas";
import { EFFECT_COPY } from "@/lib/effect-atlas-en";
import { RecipeBoard, type RecipeView } from "@/components/design/recipe-board";
import { Badge } from "@/components/ui";
import { Journey } from "@/components/journey";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    metadataTitle: "Design Recipes — combinações com regras declaradas",
    metadataDescription:
      "Quinze receitas de design compostas com estilos e componentes reais do DevDocX: intenção, movimento, regras de acessibilidade e o que evitar. Guarda as tuas no workspace local.",
    heading: "Combinações com",
    accent: "regras",
    headingTail: "à vista.",
    intro:
      "Uma receita junta um estilo base, componentes reais e tokens de movimento do DevDocX para um momento concreto do produto. Não é um template nem um pacote: cada peça continua a pertencer à sua fonte e mantém a licença indicada na respetiva página.",
    badges: {
      count: (count: number) => `${count} receitas`,
      pieces: "estilos e componentes reais",
      tokens: "tokens do sistema de movimento",
      workspace: "workspace local",
    },
    note:
      "As receitas são uma composição editorial do DevDocX, escrita a partir das técnicas documentadas no catálogo. Não declaram downloads, preços ou adoção. Se uma peça não encaixar no teu projeto, a página do componente explica o custo e a alternativa estática.",
    components: "Todos os componentes",
    styles: "Todos os estilos",
  },
  en: {
    metadataTitle: "Design Recipes — combinations with declared rules",
    metadataDescription:
      "Fifteen design recipes composed from real DevDocX styles and components: intent, motion, accessibility rules and what to avoid. Save yours in the local workspace.",
    heading: "Combinations with",
    accent: "rules",
    headingTail: "in plain sight.",
    intro:
      "A recipe joins a base style, real components and DevDocX motion tokens for a specific product moment. It is not a template or a bundle: each piece still belongs to its source and keeps the licence stated on its own page.",
    badges: {
      count: (count: number) => `${count} recipes`,
      pieces: "real styles and components",
      tokens: "motion system tokens",
      workspace: "local workspace",
    },
    note:
      "The recipes are an editorial DevDocX composition, written from the techniques documented in the catalogue. They claim no downloads, prices or adoption. If a piece does not fit your project, the component page explains the cost and the static alternative.",
    components: "All components",
    styles: "All styles",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.metadataTitle, description: copy.metadataDescription };
}

export default async function RecipesPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const recipes: RecipeView[] = DESIGN_RECIPES.map((base) => {
    const recipe = recipeFor(base, locale);
    const style = STYLE_BY_ID.get(recipe.styleId);
    return {
      id: recipe.id,
      title: recipe.title,
      intent: recipe.intent,
      summary: recipe.summary,
      styleId: recipe.styleId,
      styleName: style?.name ?? recipe.styleId,
      components: recipe.componentIds.flatMap((id) => {
        const component = COMPONENT_BY_ID.get(id);
        if (!component) return [];
        return [{ id, name: component.name, source: COMPONENT_SOURCES[component.source].name }];
      }),
      motion: recipe.motion,
      rules: recipe.rules,
      avoid: recipe.avoid,
      effects: (recipe.effectIds ?? []).flatMap((id) => {
        const effect = EFFECT_BY_ID.get(id);
        if (!effect) return [];
        return [{ id, name: (locale === "en" ? EFFECT_COPY[id]?.name : undefined) ?? effect.name }];
      }),
      spec: recipeSpecFor(base, locale),
    };
  });

  return (
    <div>
      <div data-route="design" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-10">
          <Link
            href="/design"
            className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg"
          >
            <ArrowLeft size={12} /> Design Explorer
          </Link>
          <p className="kicker mt-3">Design Recipes</p>
          <h1 className="display mt-2 max-w-[26ch] text-[calc(38px*var(--ts))] leading-[1.02] sm:text-[calc(52px*var(--ts))]">
            {copy.heading} <span className="text-accent">{copy.accent}</span> {copy.headingTail}
          </h1>
          <p className="mt-4 max-w-[68ch] text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge tone="accent">{copy.badges.count(recipes.length)}</Badge>
            <Badge tone="outline">{copy.badges.pieces}</Badge>
            <Badge tone="outline">{copy.badges.tokens}</Badge>
            <Badge tone="outline">{copy.badges.workspace}</Badge>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-5 py-8">
        <Journey current="recipes" />
        <div className="mt-4">
          <RecipeBoard recipes={recipes} />
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-lg border border-line bg-surface p-4">
          <Info size={15} className="mt-0.5 shrink-0 text-fg-faint" />
          <p className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{copy.note}</p>
        </div>

        <div className="mt-3 flex flex-wrap gap-3 text-[calc(12px*var(--ts))]">
          <Link href="/design/components" className="text-accent hover:underline">
            {copy.components}
          </Link>
          <Link href="/design" className="text-fg-muted hover:text-fg">
            {copy.styles}
          </Link>
        </div>
      </div>
    </div>
  );
}
