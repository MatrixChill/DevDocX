/**
 * Turns an assistant answer into a reviewable project draft.
 *
 * The assistant already returns deterministic pieces: a project plan from
 * `/api/architect` (technologies, tools, steps with tasks) and recommended
 * catalogue resources. This module only reshapes them. It never invents an item,
 * it never calls the network, and it works with the local search fallback, so the
 * path is identical with or without an AI provider.
 *
 * The draft is what the visitor sees before anything is written: name, summary,
 * and a selectable list. Duplicates are dropped by catalogue slug (or by title
 * for items without one), both inside the draft and against what the workspace
 * already holds.
 */
import type { ArchitectPlan } from "@/lib/architect";
import type { Locale } from "@/lib/i18n";
import type { PublicResource } from "@/lib/public";
import { PRICING_LABELS, PRICING_LABELS_EN, type PricingModel } from "@/lib/types";
import type { WorkspaceItemKind } from "@/lib/workspace";

export type DraftOrigin = "technology" | "tool" | "task" | "resource";

export type DraftItem = {
  /** Stable within one draft; used as the React key and the toggle id. */
  key: string;
  kind: WorkspaceItemKind;
  title: string;
  slug?: string;
  url?: string;
  note?: string;
  origin: DraftOrigin;
  selected: boolean;
};

export type AssistantDraft = {
  name: string;
  summary: string;
  items: DraftItem[];
  /** Items left out because the workspace or the draft already had them. */
  skipped: { title: string; reason: "duplicate" }[];
};

export type DraftInput = {
  question: string;
  plan?: ArchitectPlan;
  resources: PublicResource[];
  locale: Locale;
  /** Slugs already present in the workspace, to avoid a second copy. */
  existingSlugs?: string[];
  /** Titles already present, which is how tasks without a slug are compared. */
  existingTitles?: string[];
};

const MAX_ITEMS = 40;

/** Plan picks carry a pricing token, not a sentence: translate it when known. */
function priceLabel(value: string, locale: Locale): string {
  const labels = locale === "en" ? PRICING_LABELS_EN : PRICING_LABELS;
  return labels[value as PricingModel] ?? value;
}

function shortSummary(resource: PublicResource, locale: Locale): string | undefined {
  const text = locale === "en" ? resource.summaryEn : resource.summary;
  if (!text) return undefined;
  return text.length > 120 ? `${text.slice(0, 117)}…` : text;
}

export function buildAssistantDraft(input: DraftInput): AssistantDraft {
  const { question, plan, resources, locale } = input;
  const en = locale === "en";
  const seen = new Set((input.existingSlugs ?? []).map((slug) => slug.trim()).filter(Boolean));
  for (const title of input.existingTitles ?? []) {
    const key = title.trim().toLowerCase();
    if (key) seen.add(`title:${key}`);
  }
  const items: DraftItem[] = [];
  const skipped: AssistantDraft["skipped"] = [];

  const add = (item: Omit<DraftItem, "key" | "selected">): void => {
    if (items.length >= MAX_ITEMS) return;
    const identity = item.slug?.trim() || `title:${item.title.trim().toLowerCase()}`;
    if (seen.has(identity)) {
      skipped.push({ title: item.title, reason: "duplicate" });
      return;
    }
    seen.add(identity);
    items.push({ ...item, key: `${item.kind}:${identity}`, selected: true });
  };

  for (const tech of plan?.technologies ?? []) {
    add({
      kind: "tool",
      title: tech.name,
      slug: tech.slug,
      url: tech.url,
      note: `${tech.role} · ${priceLabel(tech.pricing, locale)}`,
      origin: "technology",
    });
  }

  for (const tool of plan?.tools ?? []) {
    add({
      kind: "tool",
      title: tool.name,
      slug: tool.slug,
      url: tool.url,
      note: `${tool.role} · ${priceLabel(tool.pricing, locale)}`,
      origin: "tool",
    });
  }

  (plan?.steps ?? []).forEach((step, index) => {
    // Plan steps already carry their own "1. " prefix; the task keeps one number.
    const title = step.title.replace(/^\s*\d+[.)]\s*/, "");
    add({
      kind: "task",
      title: `${String(index + 1).padStart(2, "0")} · ${title}`,
      note: step.tasks.slice(0, 3).join(" · ") || step.detail.slice(0, 160),
      origin: "task",
    });
  });

  for (const resource of resources) {
    add({
      kind: "reference",
      title: resource.name,
      slug: resource.slug,
      url: `/resources/${resource.slug}`,
      note: shortSummary(resource, locale),
      origin: "resource",
    });
  }

  const fallbackName = `${en ? "Assistant" : "Assistente"}: ${question.slice(0, 70)}`;
  return {
    name: (plan?.title ?? fallbackName).trim().slice(0, 120),
    summary:
      plan?.summary ??
      (en
        ? "Resources recommended by the assistant, with the catalogue entry to confirm."
        : "Recursos recomendados pelo assistente, com a ficha do catálogo para confirmar."),
    items,
    skipped,
  };
}

/** The subset that the visitor confirmed, in workspace shape. */
export function selectedItems(draft: AssistantDraft, keys: string[]): DraftItem[] {
  const chosen = new Set(keys);
  return draft.items.filter((item) => chosen.has(item.key));
}
