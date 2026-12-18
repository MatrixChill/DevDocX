/**
 * Discovery actions for an effect.
 *
 * Every action points at a real page or a real assistant question. Nothing is
 * generated: related effects, intents, recipes and the lighter alternative come
 * from the existing verified modules.
 */
import { EFFECT_BY_ID, EFFECT_ENTRIES, relatedEffects, type EffectTier } from "@/lib/effect-atlas";
import { EFFECT_INTENTS } from "@/lib/effect-intents";
import { signatureForEffect } from "@/lib/signature-lab";

export type DiscoveryAction = {
  id: string;
  label: string;
  body: string;
  href: string;
};

const TIER_RANK: Record<EffectTier, number> = { css: 0, js: 1, webgl: 2 };

function assistantHref(question: string) {
  return `/assistant?q=${encodeURIComponent(question)}`;
}

export function effectDiscoveryActions(effectId: string, locale: "pt" | "en"): DiscoveryAction[] {
  const effect = EFFECT_BY_ID.get(effectId);
  if (!effect) return [];
  const en = locale === "en";
  const related = relatedEffects(effect, 1)[0];
  const intent = EFFECT_INTENTS.find(
    (entry) => entry.effectIds.includes(effectId) || entry.combination.effectIds.includes(effectId),
  );
  const signature = signatureForEffect(effectId);
  const family = EFFECT_ENTRIES.filter((entry) => entry.family === effect.family && entry.id !== effectId);
  const lighter = [...family].sort((a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier])[0];
  const familyHref = `/effects?familia=${encodeURIComponent(effect.family)}`;
  const tag = effect.tags[0] ?? effect.family;

  return [
    {
      id: "more-like-this",
      label: en ? "More things like this" : "Mais coisas como esta",
      body: related
        ? en
          ? `Open ${related.name}, a related effect from the same atlas.`
          : `Abre ${related.name}, um efeito relacionado do mesmo atlas.`
        : en
          ? "See the other effects in this family."
          : "Vê os outros efeitos desta família.",
      href: related ? `/effects/${related.id}` : familyHref,
    },
    {
      id: "where-use",
      label: en ? "Where can I use this?" : "Onde posso utilizar isto?",
      body: intent
        ? en
          ? `See the intent “${intent.question}” with combinations and real recipes.`
          : `Vê a intenção «${intent.question}» com combinações e receitas reais.`
        : en
          ? "Browse outcomes that use this kind of effect."
          : "Explora objetivos que usam este tipo de efeito.",
      href: intent ? `/effects?intencao=${intent.id}` : "/goals",
    },
    {
      id: "implement",
      label: en ? "How do I implement it in my project?" : "Como implementar no meu projeto?",
      body: en
        ? "Ask the assistant for ordered steps, parameters and limits."
        : "Pede ao assistente passos ordenados, parâmetros e limites.",
      href: assistantHref(
        en
          ? `How do I implement the ${effect.name} effect in my project? Give me ordered steps, parameters and limits.`
          : `Como implemento o efeito ${effect.name} no meu projeto? Dá-me passos ordenados, parâmetros e limites.`,
      ),
    },
    {
      id: "try-now",
      label: en ? "Try it now" : "Experimentar agora",
      body: signature
        ? en
          ? "Open the advanced Signature Lab version with presets and A/B comparison."
          : "Abre a versão avançada no Signature Lab com presets e comparação A/B."
        : en
          ? "Go back to the live demonstration at the top of this page."
          : "Volta à demonstração ao vivo no topo desta página.",
      href: signature ? `/effects/lab/${signature.id}` : `/effects/${effect.id}#demo`,
    },
    {
      id: "combine",
      label: en ? "Combine with other effects" : "Combinar com outros efeitos",
      body: intent
        ? en
          ? "See a combination that works and the reason it works."
          : "Vê uma combinação que funciona e a razão pela qual funciona."
        : en
          ? "Browse design recipes that combine styles and motion."
          : "Explora receitas de design que combinam estilos e movimento.",
      href: intent ? `/effects?intencao=${intent.id}` : "/design/recipes",
    },
    {
      id: "compare",
      label: en ? "Compare alternatives" : "Comparar alternativas",
      body: en
        ? "See the other demonstrations in the same family side by side."
        : "Vê as outras demonstrações da mesma família lado a lado.",
      href: familyHref,
    },
    {
      id: "explain-beginner",
      label: en ? "Explain it like a beginner" : "Explicar como se fosse principiante",
      body: en
        ? "Look up the technical terms in the glossary, in plain language."
        : "Consulta os termos técnicos no glossário, em linguagem simples.",
      href: "/glossary",
    },
    {
      id: "free-options",
      label: en ? "Show free options" : "Mostrar opções gratuitas",
      body: en
        ? "Filter the catalogue for resources with a real free route."
        : "Filtra o catálogo por recursos com uma via gratuita real.",
      href: `/explore?q=${encodeURIComponent(tag)}&price=free`,
    },
    {
      id: "lighter",
      label: en ? "Find a lighter version" : "Encontrar uma versão mais leve",
      body: lighter
        ? en
          ? `Try ${lighter.name}, a ${lighter.tier.toUpperCase()} option in the same family.`
          : `Experimenta ${lighter.name}, uma opção ${lighter.tier.toUpperCase()} na mesma família.`
        : en
          ? "See the family list and pick a CSS-only option."
          : "Vê a lista da família e escolhe uma opção só com CSS.",
      href: lighter ? `/effects/${lighter.id}` : familyHref,
    },
    {
      id: "create-project",
      label: en ? "Create a project with this" : "Criar um projeto com isto",
      body: en
        ? "Ask the assistant for a project plan, then save the items in the Workspace."
        : "Pede ao assistente um plano de projeto e guarda os itens no Workspace.",
      href: assistantHref(
        en
          ? `Create a project plan that uses the ${effect.name} effect. List the steps, files and what I should save in the Workspace.`
          : `Cria um plano de projeto com o efeito ${effect.name}. Indica os passos, ficheiros e o que devo guardar no Workspace.`,
      ),
    },
  ];
}
