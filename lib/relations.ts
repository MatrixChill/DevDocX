/**
 * Universal relation engine.
 *
 * Every relationship is derived from fields the catalogue already declares:
 * category, tags, pricing, licence, compatibility, prompts and trails. It never
 * infers compatibility from a name and it never calls a model, so the same
 * resource always gets the same recommendations offline.
 */
import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { TRAILS, type Trail } from "@/lib/trails";
import { TRAIL_EN } from "@/lib/trails-en";
import { PROMPTS, type Prompt } from "@/lib/prompts";
import { EFFECT_ENTRIES, type EffectEntry } from "@/lib/effect-atlas";
import { CATEGORY_BY_SLUG } from "@/lib/taxonomy";
import type { Resource } from "@/lib/types";
import type { Locale } from "@/lib/i18n";

export type RelationKind = "resource" | "trail" | "prompt" | "effect";

export type RelationItem = {
  kind: RelationKind;
  resource?: Resource;
  trail?: Trail;
  prompt?: Prompt;
  effect?: EffectEntry;
  reason: string;
};

export type RelationGroup = {
  id: "free" | "open-source" | "paid" | "complementary" | "compatible" | "trails" | "prompts" | "effects";
  title: { pt: string; en: string };
  note: { pt: string; en: string };
  items: RelationItem[];
};

export type NextStep = {
  href: string;
  label: { pt: string; en: string };
  reason: { pt: string; en: string };
};

function sharedTags(a: Resource, b: Resource): string[] {
  return a.tags.filter((tag) => b.tags.includes(tag));
}

function sharedCompatibility(a: Resource, b: Resource): string[] {
  return a.compatibility.filter((token) => b.compatibility.includes(token));
}

function tagReason(tags: string[], locale: Locale): string {
  if (tags.length === 0) return locale === "en" ? "Same category" : "Mesma categoria";
  return locale === "en"
    ? `Shares ${tags.map((tag) => `#${tag}`).join(", ")}`
    : `Partilha ${tags.map((tag) => `#${tag}`).join(", ")}`;
}

function resourceItem(target: Resource, reason: string): RelationItem {
  return { kind: "resource", resource: target, reason };
}

function sameCategory(a: Resource, b: Resource): boolean {
  return a.category === b.category;
}

function score(a: Resource, b: Resource): number {
  let value = 0;
  if (sameCategory(a, b)) value += 3;
  value += sharedTags(a, b).length * 2;
  value += sharedCompatibility(a, b).length * 2;
  if (a.compatibility.includes(b.slug) || b.compatibility.includes(a.slug)) value += 3;
  return value;
}

/** Ranked peers, excluding the resource itself. */
export function relatedResources(resource: Resource, limit = 6): { resource: Resource; reason: string }[] {
  return RESOURCES.filter((candidate) => candidate.slug !== resource.slug)
    .map((candidate) => ({ resource: candidate, score: score(resource, candidate) }))
    .filter((entry) => entry.score >= 2)
    .sort((a, b) => b.score - a.score || a.resource.name.localeCompare(b.resource.name))
    .slice(0, limit)
    .map((entry) => {
      const tags = sharedTags(resource, entry.resource);
      return { resource: entry.resource, reason: tags.length ? tags.slice(0, 3).join(", ") : entry.resource.category };
    });
}

function alternatives(
  resource: Resource,
  predicate: (candidate: Resource) => boolean,
  limit = 4,
): RelationItem[] {
  return RESOURCES.filter((candidate) => candidate.slug !== resource.slug && predicate(candidate))
    .map((candidate) => ({ candidate, score: score(resource, candidate) }))
    .filter((entry) => entry.score >= 2)
    .sort((a, b) => b.score - a.score || a.candidate.name.localeCompare(b.candidate.name))
    .slice(0, limit)
    .map((entry) => {
      const tags = sharedTags(resource, entry.candidate);
      return resourceItem(entry.candidate, tagReason(tags, "pt"));
    });
}

function localizedAlternatives(resource: Resource, locale: Locale, predicate: (candidate: Resource) => boolean, limit = 4): RelationItem[] {
  return alternatives(resource, predicate, limit).map((item) => ({
    ...item,
    reason: item.resource
      ? tagReason(sharedTags(resource, item.resource), locale)
      : item.reason,
  }));
}

export function relationGroups(resource: Resource, locale: Locale): RelationGroup[] {
  const groups: RelationGroup[] = [];

  const free = localizedAlternatives(
    resource,
    locale,
    (candidate) => candidate.pricing === "free" || candidate.pricing === "student",
    4,
  );
  if (free.length) {
    groups.push({
      id: "free",
      title: { pt: "Alternativas gratuitas", en: "Free alternatives" },
      note: {
        pt: "Preço declarado como gratuito ou gratuito para estudantes. Não implica a mesma licença.",
        en: "Declared free or free for students. It does not imply the same licence.",
      },
      items: free,
    });
  }

  const open = localizedAlternatives(resource, locale, (candidate) => candidate.licenseGroup === "open", 4);
  if (open.length) {
    groups.push({
      id: "open-source",
      title: { pt: "Alternativas open source", en: "Open-source alternatives" },
      note: {
        pt: "Licença classificada como aberta no catálogo; confirma sempre o repositório oficial.",
        en: "Licence classified as open in the catalogue; always confirm the official repository.",
      },
      items: open,
    });
  }

  const paid = localizedAlternatives(
    resource,
    locale,
    (candidate) => candidate.pricing === "paid" || candidate.pricing === "usage",
    3,
  );
  if (paid.length) {
    groups.push({
      id: "paid",
      title: { pt: "Alternativas pagas", en: "Paid alternatives" },
      note: {
        pt: "Preço declarado como pago; a licença pode continuar aberta ou ser proprietária.",
        en: "Declared paid; the licence may still be open or proprietary.",
      },
      items: paid,
    });
  }

  const complementary = RESOURCES.filter(
    (candidate) =>
      candidate.slug !== resource.slug &&
      candidate.category !== resource.category &&
      sharedTags(resource, candidate).length >= 2,
  )
    .map((candidate) => ({ candidate, score: sharedTags(resource, candidate).length }))
    .sort((a, b) => b.score - a.score || a.candidate.name.localeCompare(b.candidate.name))
    .slice(0, 4)
    .map((entry) =>
      resourceItem(
        entry.candidate,
        locale === "en"
          ? `Different category, same vocabulary: ${sharedTags(resource, entry.candidate).slice(0, 3).join(", ")}`
          : `Categoria diferente, mesmo vocabulário: ${sharedTags(resource, entry.candidate).slice(0, 3).join(", ")}`,
      ),
    );
  if (complementary.length) {
    groups.push({
      id: "complementary",
      title: { pt: "Ferramentas complementares", en: "Complementary tools" },
      note: {
        pt: "Categorias diferentes que partilham tags reais — não uma compatibilidade inventada.",
        en: "Different categories that share real tags — not an invented compatibility.",
      },
      items: complementary,
    });
  }

  const compatible = RESOURCES.filter((candidate) => {
    if (candidate.slug === resource.slug) return false;
    if (resource.compatibility.includes(candidate.slug) || candidate.compatibility.includes(resource.slug)) return true;
    return sharedCompatibility(resource, candidate).length > 0;
  })
    .slice(0, 4)
    .map((candidate) => {
      const direct =
        resource.compatibility.includes(candidate.slug) || candidate.compatibility.includes(resource.slug);
      const shared = sharedCompatibility(resource, candidate);
      return resourceItem(
        candidate,
        direct
          ? locale === "en"
            ? "One of the two entries declares compatibility with the other."
            : "Uma das duas entradas declara compatibilidade com a outra."
          : locale === "en"
            ? `Both declare support for ${shared.join(", ")}.`
            : `Ambas declaram suporte para ${shared.join(", ")}.`,
      );
    });
  if (compatible.length) {
    groups.push({
      id: "compatible",
      title: { pt: "Compatibilidades declaradas", en: "Declared compatibility" },
      note: {
        pt: "Apenas os campos `compatibility` do catálogo. Nenhuma integração é inferida do nome.",
        en: "Only the catalogue's `compatibility` fields. No integration is inferred from the name.",
      },
      items: compatible,
    });
  }

  const trails: RelationItem[] = [];
  for (const trail of TRAILS) {
    const trailCopy = locale === "en" ? TRAIL_EN[trail.slug] : undefined;
    for (const [index, step] of trail.steps.entries()) {
      if (!step.resources.includes(resource.slug)) continue;
      trails.push({
        kind: "trail",
        trail: trailCopy ? { ...trail, title: trailCopy.title } : trail,
        reason:
          locale === "en"
            ? `Step ${index + 1}: ${trailCopy?.steps[index]?.title ?? step.title}`
            : `Passo ${index + 1}: ${step.title}`,
      });
    }
  }
  if (trails.length) {
    groups.push({
      id: "trails",
      title: { pt: "Percursos que usam este recurso", en: "Trails using this resource" },
      note: {
        pt: "Sequências curadas; a posição indicada é real, não uma sugestão de nível.",
        en: "Curated sequences; the position shown is real, not a level claim.",
      },
      items: trails.slice(0, 3),
    });
  }

  const prompts: RelationItem[] = PROMPTS.filter((prompt) =>
    prompt.tools.some((tool) => tool.slug === resource.slug),
  )
    .slice(0, 3)
    .map((prompt) => ({
      kind: "prompt",
      prompt,
      reason: locale === "en" ? "Listed as a tool in this prompt." : "Listado como ferramenta neste prompt.",
    }));
  if (prompts.length) {
    groups.push({
      id: "prompts",
      title: { pt: "Prompts que o referenciam", en: "Prompts that reference it" },
      note: {
        pt: "O recurso aparece na lista de ferramentas declarada pelo prompt.",
        en: "The resource appears in the prompt's declared tool list.",
      },
      items: prompts,
    });
  }

  const effects: RelationItem[] = EFFECT_ENTRIES.map((effect) => ({
    effect,
    shared: effect.tags.filter((tag) => resource.tags.includes(tag)),
  }))
    .filter((entry) => entry.shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length)
    .slice(0, 3)
    .map((entry) => ({
      kind: "effect",
      effect: entry.effect,
      reason:
        locale === "en"
          ? `Shares ${entry.shared.map((tag) => `#${tag}`).join(", ")} with the effect.`
          : `Partilha ${entry.shared.map((tag) => `#${tag}`).join(", ")} com o efeito.`,
    }));
  if (effects.length) {
    groups.push({
      id: "effects",
      title: { pt: "Efeitos para experimentar", en: "Effects to try" },
      note: {
        pt: "Demonstrações locais que partilham a técnica declarada nas tags.",
        en: "Local demos that share the technique declared in the tags.",
      },
      items: effects,
    });
  }

  return groups;
}

export function nextStepsFor(resource: Resource, locale: Locale): NextStep[] {
  const category = CATEGORY_BY_SLUG.get(resource.category);
  const steps: NextStep[] = [
    {
      href: `/explore?category=${encodeURIComponent(resource.category)}`,
      label: { pt: `Explorar ${category?.name ?? "a categoria"}`, en: `Explore ${category?.nameEn ?? "the category"}` },
      reason: {
        pt: "Ver todos os recursos da mesma área antes de decidir.",
        en: "See every resource in the same area before deciding.",
      },
    },
    {
      href: `/compare?items=${resource.slug}`,
      label: { pt: "Comparar lado a lado", en: "Compare side by side" },
      reason: {
        pt: "Adiciona outra ferramenta e compara preço, licença e plataformas.",
        en: "Add another tool and compare price, licence and platforms.",
      },
    },
    {
      href: "/goals",
      label: { pt: "Voltar ao objetivo", en: "Return to the goal" },
      reason: {
        pt: "Ver a seleção organizada para aquilo que queres construir.",
        en: "See the curated selection for what you want to build.",
      },
    },
  ];
  return steps;
}

/** Resources for which the relation engine can produce at least one group. */
export function relationCoverage(): { total: number; withRelations: number; groups: Record<string, number> } {
  let withRelations = 0;
  const groups: Record<string, number> = {};
  for (const resource of RESOURCES) {
    const list = relationGroups(resource, "pt");
    if (list.length > 0) withRelations += 1;
    for (const group of list) groups[group.id] = (groups[group.id] ?? 0) + 1;
  }
  return { total: RESOURCES.length, withRelations, groups };
}
