"use client";

import { MatrixOrb, type OrbState } from "@/components/matrix-orb";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  BookOpen,
  BookmarkPlus,
  Check,
  Cpu,
  GitCompareArrows,
  Sparkles,
  Square,
  Trash2,
  TriangleAlert,
  Wand2,
  Waypoints,
} from "lucide-react";
import clsx from "clsx";
import type { PublicResource } from "@/lib/public";
import { categoryName } from "@/lib/taxonomy";
import { Badge } from "@/components/ui";
import { RevealText } from "@/components/reveal-text";
import { FavoriteButton } from "@/components/favorite-button";
import { useProfile } from "@/lib/profile";
import { useI18n } from "@/lib/i18n";
import { addItem, commitWorkspace, createProject, readWorkspace } from "@/lib/workspace";
import { buildAssistantDraft, type AssistantDraft, type DraftItem } from "@/lib/assistant-project";
import { AssistantProjectDialog } from "@/components/assistant-project-dialog";
import type { ArchitectPlan } from "@/lib/architect";
import { ArchitectPlanView } from "@/components/architect-plan";
import { parseBlocks, parseInline, type InlineToken } from "@/lib/markdown";
import {
  absenceCorrection,
  buildReferenceIndex,
  looksLikeIdentifier,
  presentedResources,
  resolveReference,
  visibleRecommendations,
} from "@/lib/ai/answer-references";
import { useAdoptTypedText, writeField } from "@/lib/use-adopt-typed-text";
import { securityLayerLabel, type SecurityLayer } from "@/lib/security-role";
import { detectAnswerLanguage } from "@/lib/question-language";

type RecommendationResource = PublicResource & {
  score: number;
  priceStatus: string;
  reasonPt: string;
  reasonEn: string;
  layer: SecurityLayer | null;
};

type RecommendationUniversal = {
  ref: string;
  name: string;
  href: string;
  kind: string;
  metaPt: string;
  metaEn: string;
  descriptionPt: string;
  descriptionEn: string;
  matched: string[];
  card: string | null;
  pricing: string | null;
};

type RecommendationBundle = {
  resources: RecommendationResource[];
  universal: RecommendationUniversal[];
  note?: string;
};

type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: PublicResource[];
  /** Deterministic picks from /api/recommend, independent of the model text. */
  recommendations?: RecommendationBundle;
  /** Deterministic project plan from /api/architect, when the question names a project. */
  architect?: ArchitectPlan;
  localResults?: PublicResource[];
  /** APIs, SDKs, services, communities and ideas that local search found. */
  localUniversal?: { ref: string; name: string; href: string; meta: string; kind: string }[];
  error?: boolean;
};

type LocalLookup = {
  resources: PublicResource[];
  universal: { ref: string; name: string; href: string; meta: string; kind: string }[];
};

type Status = {
  mode: "provider" | "local" | "unknown";
  model: string | null;
  note?: string;
  maxOutputTokens?: number;
  limits?: {
    perTenMinutes?: number;
    perDay?: number;
    globalPerMinute?: number;
    globalPerDay?: number;
    store?: "shared" | "memory";
  };
};

const HISTORY_KEY = "ddx-assistant-history";
const PERSIST_KEY = "ddx-assistant-persist";

const SUGGESTIONS: {
  label: string;
  labelEn: string;
  icon: typeof BookOpen;
  prompts: string[];
  promptsEn: string[];
}[] = [
  {
    label: "Aprender",
    labelEn: "Learn",
    icon: BookOpen,
    prompts: [
      "Quero começar a programar. O que devo instalar primeiro?",
      "Como aprendo HTML, CSS e JavaScript sem saltar etapas?",
    ],
    promptsEn: [
      "I want to start coding. What should I install first?",
      "How do I learn HTML, CSS and JavaScript without skipping steps?",
    ],
  },
  {
    label: "Escolher",
    labelEn: "Choose",
    icon: Sparkles,
    prompts: [
      "Que extensões valem a pena no VS Code?",
      "Interfaces com liquid glass em React, sem gastar dinheiro.",
    ],
    promptsEn: [
      "Which VS Code extensions are actually worth it?",
      "Liquid glass interfaces in React, without spending money.",
    ],
  },
  {
    label: "Construir",
    labelEn: "Build",
    icon: Wand2,
    prompts: [
      "Uma stack moderna para C# em 2026.",
      "Sites para animações e 3D que valham a pena.",
    ],
    promptsEn: [
      "A modern C# stack for 2026.",
      "Sites worth seeing for animation and 3D.",
    ],
  },
];

const PRICING_LABEL: Record<string, string> = {
  free: "gratuito",
  freemium: "plano gratuito",
  trial: "teste",
  paid: "pago",
  usage: "uso pago",
  student: "estudante",
  unknown: "preço por confirmar",
};

const PRICING_LABEL_EN: Record<string, string> = {
  free: "free",
  freemium: "free plan",
  trial: "trial",
  paid: "paid",
  usage: "usage-based",
  student: "student",
  unknown: "price to confirm",
};

function readHistory(): Msg[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Msg => {
        if (!item || typeof item !== "object") return false;
        const candidate = item as Partial<Msg>;
        return (
          typeof candidate.id === "string" &&
          (candidate.role === "user" || candidate.role === "assistant") &&
          typeof candidate.content === "string"
        );
      })
      .slice(-20);
  } catch {
    return [];
  }
}

/** Parsed Markdown, rendered as elements. No HTML is injected. */
function Token({ token, bySlug }: { token: InlineToken; bySlug: Map<string, PublicResource> }) {
  switch (token.type) {
    case "strong":
      return (
        <strong className="font-semibold text-fg">
          <Inline text={token.text} bySlug={bySlug} />
        </strong>
      );
    case "em":
      return (
        <em className="italic">
          <Inline text={token.text} bySlug={bySlug} />
        </em>
      );
    case "code":
      return (
        <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[calc(14px*var(--ts))] text-fg">
          {token.text}
        </code>
      );
    case "link": {
      const external = /^https?:/i.test(token.href);
      return external ? (
        <a
          href={token.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
        >
          {token.text}
        </a>
      ) : (
        <Link href={token.href} className="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent">
          {token.text}
        </Link>
      );
    }
    case "slug": {
      const resource = resolveReference(token.text, bySlug);
      if (!resource) {
        // Never show an unresolvable catalogue slug or internal path as prose.
        if (looksLikeIdentifier(token.text)) return null;
        return <span>({token.text})</span>;
      }
      return (
        <Link
          href={`/resources/${resource.slug}`}
          className="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
        >
          {resource.name}
        </Link>
      );
    }
    default:
      return <>{token.text}</>;
  }
}

function comparableName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\s*_`"“”'’.,;:!?()\[\]-]+/g, " ")
    .trim();
}

function Inline({ text, bySlug }: { text: string; bySlug: Map<string, PublicResource> }) {
  const tokens = parseInline(text);
  const nodes: React.ReactNode[] = [];
  let trailing = "";
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index]!;
    if (token.type === "slug") {
      const resource = resolveReference(token.text, bySlug);
      if (resource) {
        // A resolved reference must not repeat a name already written just before it,
        // as in "Jest (VS Code) (jest-vs-code)" or inside bold/table cells.
        const alreadyNamed = comparableName(trailing).endsWith(comparableName(resource.name));
        if (!alreadyNamed) {
          nodes.push(<Token key={index} token={token} bySlug={bySlug} />);
          trailing += ` ${resource.name} `;
        }
        continue;
      }
      if (looksLikeIdentifier(token.text)) continue;
    }
    nodes.push(<Token key={index} token={token} bySlug={bySlug} />);
    if (token.type === "text" || token.type === "strong" || token.type === "em" || token.type === "link" || token.type === "code") {
      trailing += token.text;
    } else if (token.type !== "slug") {
      trailing += " ";
    }
  }
  return <>{nodes}</>;
}

function AnswerBody({
  content,
  sources,
  recommendations,
}: {
  content: string;
  sources?: PublicResource[];
  recommendations?: RecommendationBundle;
}) {
  const bySlug = useMemo(
    () => buildReferenceIndex([...(sources ?? []), ...(recommendations?.resources ?? [])]),
    [sources, recommendations],
  );
  const blocks = useMemo(() => parseBlocks(content), [content]);
  const nodes: React.ReactNode[] = [];

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index]!;
    if (block.type === "blank") {
      nodes.push(<div key={index} className="h-1" aria-hidden="true" />);
      continue;
    }
    if (block.type === "heading") {
      nodes.push(
        <p key={index} className={clsx("pt-1 font-semibold text-fg", block.depth > 2 && "text-[calc(15px*var(--ts))]")}>
          <Inline text={block.text} bySlug={bySlug} />
        </p>,
      );
      continue;
    }
    if (block.type === "rule") {
      nodes.push(<hr key={index} className="my-1 border-line" />);
      continue;
    }
    if (block.type === "quote") {
      nodes.push(
        <blockquote key={index} className="border-l-2 border-accent/40 pl-2 text-fg-muted">
          <Inline text={block.text} bySlug={bySlug} />
        </blockquote>,
      );
      continue;
    }
    if (block.type === "code") {
      nodes.push(
        <pre key={index} className="overflow-x-auto rounded-lg border border-line bg-surface-2 p-2.5 font-mono text-[calc(14px*var(--ts))] leading-relaxed text-fg">
          <code>{block.text}</code>
        </pre>,
      );
      continue;
    }
    if (block.type === "table") {
      nodes.push(
        <div key={index} className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full border-collapse text-left text-[calc(14px*var(--ts))]">
            <thead className="bg-surface-2 text-fg">
              <tr>
                {block.header.map((cell, cellIndex) => (
                  <th key={cellIndex} scope="col" className="border-b border-line px-2 py-1.5 font-semibold">
                    <Inline text={cell} bySlug={bySlug} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-line/60 last:border-0">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-2 py-1.5 align-top">
                      <Inline text={cell} bySlug={bySlug} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (block.type === "bullet" || block.type === "number") {
      // Consecutive items become one real list, so a screen reader announces it.
      const ordered = block.type === "number";
      const items: string[] = [];
      while (index < blocks.length && blocks[index]!.type === block.type) {
        items.push((blocks[index] as { text: string }).text);
        index += 1;
      }
      index -= 1;
      const List = ordered ? "ol" : "ul";
      nodes.push(
        <List key={index} className={clsx("ml-4 space-y-0.5", ordered ? "list-decimal" : "list-disc")}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex} className="pl-0.5 marker:text-accent/70">
              <Inline text={item} bySlug={bySlug} />
            </li>
          ))}
        </List>,
      );
      continue;
    }
    nodes.push(
      <p key={index}>
        <Inline text={block.text} bySlug={bySlug} />
      </p>,
    );
  }

  return (
              <div className="max-w-[72ch] space-y-2 text-[calc(15.5px*var(--ts))] leading-[1.7] text-fg">{nodes}</div>
  );
}

const PRICE_STATUS_KEY: Record<string, string> = {
  free: "free",
  "free-plan": "freemium",
  trial: "trial",
  paid: "paid",
  usage: "usage",
  student: "student",
  unknown: "unknown",
};

function RecommendationCard({ item, locale }: { item: RecommendationResource; locale: "pt" | "en" }) {
  const en = locale === "en";
  const priceKey = PRICE_STATUS_KEY[item.priceStatus] ?? item.priceStatus;
  const price = (en ? PRICING_LABEL_EN : PRICING_LABEL)[priceKey] ?? item.priceStatus;
  const tone =
    item.priceStatus === "free"
      ? "text-ok"
      : item.priceStatus === "unknown"
        ? "text-warn"
        : "text-fg-faint";
  return (
    <article className="flex flex-col rounded-xl border border-line bg-surface/55 p-3 transition hover:border-accent/40">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {item.layer && (
            <p className="font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">
              {securityLayerLabel(item.layer, locale)}
            </p>
          )}
          <Link href={`/resources/${item.slug}`} className="text-[calc(15px*var(--ts))] font-semibold leading-snug hover:text-accent">
            {item.name}
          </Link>
        </div>
        <FavoriteButton slug={item.slug} name={item.name} compact />
      </div>
      <p className="mt-1 text-[calc(14px*var(--ts))] leading-relaxed text-accent">
        {en ? item.reasonEn : item.reasonPt}
      </p>
      <p className="mt-1 line-clamp-2 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
        {en ? item.summaryEn : item.summary}
      </p>
      <p className="mt-auto flex flex-wrap items-center gap-x-1.5 pt-2 font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.06em] text-fg-faint">
        <span className={tone}>{price}</span>
        <span aria-hidden="true">·</span>
        <span>{categoryName(item.category, locale)}</span>
        <Link href={`/resources/${item.slug}`} className="ml-auto normal-case tracking-normal text-fg-muted hover:text-accent">
          {en ? "Details" : "Ficha"} →
        </Link>
      </p>
    </article>
  );
}

const CARD_FACT: Record<string, { pt: string; en: string }> = {
  no: { pt: "sem cartão", en: "no card" },
  yes: { pt: "requer cartão", en: "card required" },
  limited: { pt: "cartão limitado", en: "card limited" },
  unknown: { pt: "cartão não documentado", en: "card not documented" },
};

function RecommendationBlock({
  bundle,
  locale,
  exclude = [],
}: {
  bundle: RecommendationBundle;
  locale: "pt" | "en";
  exclude?: string[];
}) {
  const en = locale === "en";
  const resources = visibleRecommendations(bundle, exclude);
  if (resources.length === 0 && bundle.universal.length === 0) return null;
  return (
    <section className="rounded-xl border border-accent/20 bg-accent/[0.035] p-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <p className="font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-accent">
          <Sparkles size={10} className="mr-1 inline" />
          {en ? "DevDocX recommendations" : "Recomendações DevDocX"}
        </p>
        <span className="text-[calc(11.5px*var(--ts))] text-fg-faint">
          {en ? "picked by catalogue search, not by the model" : "escolhidas pela pesquisa no catálogo, não pelo modelo"}
        </span>
      </div>
      {resources.length > 0 && (
        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {resources.map((item) => (
            <RecommendationCard key={item.slug} item={item} locale={locale} />
          ))}
        </div>
      )}
      {bundle.universal.length > 0 && (
        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {bundle.universal.map((entry) => {
            const card = entry.card ? CARD_FACT[entry.card] : undefined;
            return (
              <Link
                key={entry.ref}
                href={entry.href}
                className="rounded-xl border border-line bg-surface/45 px-2.5 py-2 transition hover:border-accent/40"
              >
                <span className="block text-[calc(15px*var(--ts))] text-fg">{entry.name}</span>
                <span className="mt-0.5 block text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted line-clamp-2">
                  {en ? entry.descriptionEn : entry.descriptionPt}
                </span>
                <span className="mt-1 block font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.05em] text-fg-faint">
                  {entry.kind}
                  {card ? ` · ${en ? card.en : card.pt}` : ""}
                  {entry.matched.length > 0 ? ` · ${entry.matched.join(", ")}` : ""}
                </span>
              </Link>
            );
          })}
        </div>
      )}
      {bundle.note && <p className="mt-2 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">{bundle.note}</p>}
    </section>
  );
}

function SourceList({ message, locale }: { message: Msg; locale: "pt" | "en" }) {
  const en = locale === "en";
  const cited = presentedResources(message).sources;
  if (cited.length === 0) return null;
  return (
    <div className="pt-1">
      <p className="mb-1.5 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
        {cited.length} {en ? (cited.length === 1 ? "additional source cited" : "additional sources cited") : cited.length === 1 ? "fonte adicional citada" : "fontes adicionais citadas"}
      </p>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {cited.map((source) => (
          <SourceCard key={source.slug} source={source} locale={locale} />
        ))}
      </div>
    </div>
  );
}

function SourceCard({ source, locale }: { source: PublicResource; locale: "pt" | "en" }) {
  const en = locale === "en";
  return (
    <article className="group flex flex-col rounded-xl border border-line bg-surface/55 p-2.5 transition hover:border-accent/40">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/resources/${source.slug}`} className="text-[calc(15px*var(--ts))] font-semibold leading-snug hover:text-accent">
          {source.name}
        </Link>
        <a
          href={source.url}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-0.5 shrink-0 text-fg-faint transition hover:text-accent"
          aria-label={`${en ? "Open the official site of" : "Abrir o site oficial de"} ${source.name}`}
        >
          ↗
        </a>
      </div>
      <p className="mt-1 line-clamp-2 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{en ? source.summaryEn : source.summary}</p>
      <p className="mt-auto pt-2 font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">
        {categoryName(source.category, locale)} · {(en ? PRICING_LABEL_EN : PRICING_LABEL)[source.pricing] ?? source.pricing} · {source.license}
      </p>
    </article>
  );
}

export function AssistantClient({ initialQuestion = "" }: { initialQuestion?: string }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const { profile } = useProfile();
  const [status, setStatus] = useState<Status>({ mode: "unknown", model: null });
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState(initialQuestion);
  const [streaming, setStreaming] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [justDone, setJustDone] = useState(false);
  const [persist, setPersist] = useState(false);
  /** Saved project id per message, so a second answer can still be saved. */
  const [savedProjects, setSavedProjects] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<AssistantDraft | null>(null);
  const [draftMessageId, setDraftMessageId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const scrollState = useRef<{ count: number; assistantId: string | null; hasContent: boolean }>({
    count: 0,
    assistantId: null,
    hasContent: false,
  });
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  /** A question from a link waits for one explicit click before it is sent. */
  const [externalPrompt, setExternalPrompt] = useState(Boolean(initialQuestion.trim()));
  // A visitor can type before React hydrates; the field is uncontrolled so the
  // keystrokes survive, and this adopts them into state.
  useAdoptTypedText(textareaRef, setInput);

  useEffect(() => {
    fetch("/api/chat")
      .then((r) => r.json())
      .then((data: Status) => setStatus(data))
      .catch(() => setStatus({ mode: "local", model: null }));
  }, []);

  // The empty state is server-rendered, so first paint never waits for
  // hydration. Saved history is restored after mount only when the visitor
  // enabled persistence; it replaces the empty state in place.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (localStorage.getItem(PERSIST_KEY) === "1") {
          setPersist(true);
          setMessages(readHistory());
        }
      } catch {
        /* storage unavailable */
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!persist) return;
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-20)));
    } catch {
      /* quota or privacy mode */
    }
  }, [messages, persist]);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    const last = [...messages].reverse().find((message) => message.role === "assistant");
    const assistantId = last?.id ?? null;
    const hasContent = Boolean(last?.content);
    const previous = scrollState.current;
    scrollState.current = { count: messages.length, assistantId, hasContent };
    if (messages.length === 0) {
      thread.scrollTop = 0;
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    // A new exchange follows the composer; once the assistant starts writing,
    // jump to the start of that answer instead of burying the prose under cards.
    if (messages.length > previous.count) {
      thread.scrollTo({ top: thread.scrollHeight, behavior });
      return;
    }
    if (assistantId && assistantId !== previous.assistantId) return;
    if (assistantId && hasContent && !previous.hasContent) {
      const node = thread.querySelector<HTMLElement>(`[data-message-id="${assistantId}"]`);
      if (!node) return;
      const top = node.getBoundingClientRect().top - thread.getBoundingClientRect().top + thread.scrollTop - 10;
      thread.scrollTo({ top: Math.max(0, top), behavior });
    }
  }, [messages]);

  useEffect(() => {
    if (!justDone) return;
    const timeout = setTimeout(() => setJustDone(false), 4000);
    return () => clearTimeout(timeout);
  }, [justDone]);

  useEffect(() => {
    const field = textareaRef.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${Math.min(132, field.scrollHeight)}px`;
  }, [input]);

  async function localSearch(question: string): Promise<LocalLookup> {
    const empty: LocalLookup = { resources: [], universal: [] };
    try {
      const [searchResponse, universalResponse] = await Promise.all([
        fetch(`/api/search?q=${encodeURIComponent(question)}&limit=8&mode=question`),
        fetch(`/api/universal?q=${encodeURIComponent(question)}&limit=5&mode=question`),
      ]);
      const resources = searchResponse.ok
        ? ((await searchResponse.json()) as { items: PublicResource[] }).items
        : [];
      const universal = universalResponse.ok
        ? (
            (await universalResponse.json()) as {
              items: { ref: string; name: string; href: string; metaPt: string; metaEn: string; kind: string }[];
            }
          ).items
              .filter((entry) => !resources.some((resource) => resource.slug === entry.ref.replace(/^api:/, "")))
              .map((entry) => ({
                ref: entry.ref,
                name: entry.name,
                href: entry.href,
                meta: en ? entry.metaEn : entry.metaPt,
                kind: entry.kind,
              }))
        : [];
      // One row per name across the two lookup sources. The API and the
      // catalogue can both hold a product without it being two results.
      const seenUniversal = new Set<string>();
      const uniqueUniversal = universal.filter((entry) => {
        const key = entry.name.toLowerCase().replace(/\s*\(.*\)$/, "").trim();
        if (!key || seenUniversal.has(key)) return false;
        seenUniversal.add(key);
        return true;
      });
      return { resources, universal: uniqueUniversal };
    } catch {
      return empty;
    }
  }

  function localAnswer(results: PublicResource[], question: string, universal: LocalLookup["universal"] = []): string {
    // The interface can be Portuguese while the question is English. The
    // fallback is the only answer in that mode, so it must follow the question;
    // when the short question has no language clue, follow the interface.
    const answerLanguage = detectAnswerLanguage(question, locale);
    const answerIsEnglish =
      answerLanguage === "en" || (answerLanguage === "other" && locale === "en");
    if (results.length === 0) {
      return answerIsEnglish
        ? `I found no matching entries in the catalogue search for “${question}”. This does not prove the full catalogue has none. Try broader terms such as “ide”, “design system” or “agent”; search works without AI and never invents results.`
        : `Não encontrei correspondências para “${question}” na pesquisa do catálogo. Isto não prova que o catálogo completo não tenha recursos sobre o tema. Tenta termos mais gerais, como “ide”, “design system” ou “agente”; a pesquisa funciona sem IA e não inventa resultados.`;
    }
    const universalLines = universal.length
      ? answerIsEnglish
        ? `\n\nAlso in the same catalogue:\n\n${universal.map((entry) => `· ${entry.name} (${entry.kind}) — ${entry.meta}`).join("\n")}`
        : `\n\nTambém no mesmo catálogo:\n\n${universal.map((entry) => `· ${entry.name} (${entry.kind}) — ${entry.meta}`).join("\n")}`
      : "";
    return answerIsEnglish
      ? `Local search mode — the AI did not answer, so this answer comes from the catalogue. I found ${results.length} catalogue resources matching your question:\n\n${results
          .map((r) => `· ${r.name} — ${r.summaryEn}`)
          .join("\n")}${universalLines}\n\nOpen each entry for price, licence, platforms and verification state.`
      : `Modo de pesquisa local — a IA não respondeu, por isso esta resposta vem da pesquisa no catálogo. Encontrei ${results.length} recursos que correspondem à tua pergunta:\n\n${results
          .map((r) => `· ${r.name} — ${r.summary}`)
          .join("\n")}${universalLines}\n\nAbre cada ficha para ver preço, licença, plataformas e estado de verificação.`;
  }

  async function send(text: string) {
    const question = text.trim();
    if (!question || streaming) return;
    setExternalPrompt(false);

    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", content: question };
    const assistantId = crypto.randomUUID();
    setMessages((prev) => [...prev, userMsg, { id: assistantId, role: "assistant", content: "" }]);
    writeField(textareaRef, setInput, "");
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const sourcesPromise = localSearch(question);
    const recommendationsPromise: Promise<RecommendationBundle | undefined> = fetch(
      `/api/recommend?q=${encodeURIComponent(question)}&limit=6${profile?.freeOnly ? "&freeOnly=1" : ""}`,
      { headers: { "x-ddx-locale": locale } },
    )
      .then(async (response) => (response.ok ? ((await response.json()) as RecommendationBundle) : undefined))
      .catch(() => undefined);
    const architectPromise: Promise<ArchitectPlan | undefined> = fetch(
      `/api/architect?q=${encodeURIComponent(question)}&locale=${locale}${profile?.freeOnly ? "&budget=free" : ""}`,
    )
      .then(async (response) =>
        response.ok ? (((await response.json()) as { plan?: ArchitectPlan }).plan ?? undefined) : undefined,
      )
      .catch(() => undefined);
    const history = [...messages, userMsg]
      .filter((m) => !m.error)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json", "x-ddx-locale": locale },
        body: JSON.stringify({
          locale,
          messages: history,
          profile: profile
            ? {
                level: profile.level,
                goal: profile.goal,
                freeOnly: profile.freeOnly,
                interests: profile.interests,
              }
            : undefined,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { message?: string } | null;
        const [lookup, recommendations, architect] = await Promise.all([
          sourcesPromise,
          recommendationsPromise,
          architectPromise,
        ]);
        const results = lookup.resources;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: `${data?.message ?? (response.status === 429 ? (en ? "Too many requests. Try again in a moment or use catalogue search." : "Demasiados pedidos. Tenta novamente em instantes ou usa a pesquisa no catálogo.") : en ? "The assistant is unavailable." : "O assistente está indisponível.")}\n\n${
                    architect ? architect.answer : localAnswer(results, question, lookup.universal)
                  }`,
                  recommendations,
                  architect,
                  localResults: results,
                  localUniversal: lookup.universal,
                  error: response.status !== 503,
                }
              : m,
          ),
        );
        setUnavailable(response.status === 503);
        return;
      }

      setUnavailable(false);
      const reader = response.body?.getReader();
      if (!reader) throw new Error("no stream");
      const decoder = new TextDecoder();
      let streamed = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const delta = decoder.decode(value, { stream: true });
        if (delta) {
          streamed += delta;
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + delta } : m)),
          );
        }
      }
      const [lookup, recommendations, architect] = await Promise.all([
        sourcesPromise,
        recommendationsPromise,
        architectPromise,
      ]);
      const sources = lookup.resources;
      const retrieved = [...sources, ...(recommendations?.resources ?? [])];
      const correction = absenceCorrection(streamed, question, retrieved, locale);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: streamed ? streamed + correction : m.content,
                sources,
                recommendations,
                architect,
                localUniversal: lookup.universal,
              }
            : m,
        ),
      );
      setJustDone(true);
    } catch (error) {
      const aborted = error instanceof DOMException && error.name === "AbortError";
      if (!aborted) setUnavailable(true);
      const [lookup, recommendations, architect] = await Promise.all([
        sourcesPromise,
        recommendationsPromise,
        architectPromise,
      ]);
      const results = lookup.resources;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: aborted
                  ? en ? "Request cancelled." : "Pedido cancelado."
                  : `${en ? "Could not reach the assistant." : "Não foi possível contactar o assistente."}\n\n${
                      architect ? architect.answer : localAnswer(results, question, lookup.universal)
                    }`,
                recommendations,
                architect,
                localResults: results,
                localUniversal: lookup.universal,
                error: true,
              }
            : m,
        ),
      );
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  function stop() {
    abortRef.current?.abort();
    setStreaming(false);
  }

  /** Opens the review step; it writes nothing by itself. */
  function reviewInWorkspace(message: Msg) {
    const resources = message.sources?.length
      ? message.sources
      : (message.recommendations?.resources ?? []);
    if (resources.length === 0 && !message.architect) return;
    const question = [...messages].reverse().find((m) => m.role === "user")?.content ?? "Pesquisa do assistente";
    const workspaceItems = readWorkspace().projects.flatMap((project) => project.items);
    const existingSlugs = workspaceItems
      .map((item) => item.slug)
      .filter((slug): slug is string => Boolean(slug));
    const existingTitles = workspaceItems.map((item) => item.title);
    setDraftMessageId(message.id);
    setDraft(
      buildAssistantDraft({ question, plan: message.architect, resources, locale, existingSlugs, existingTitles }),
    );
  }

  /** Writes the confirmed project once, through the same store the page reads. */
  function confirmDraft(input: { name: string; summary: string; items: DraftItem[] }) {
    const messageId = draftMessageId;
    setDraft(null);
    setDraftMessageId(null);
    if (input.items.length === 0) return;
    try {
      let state = createProject(readWorkspace(), { name: input.name, summary: input.summary });
      const projectId = state.projects[state.projects.length - 1]?.id;
      if (!projectId) return;
      for (const item of input.items) {
        state = addItem(state, projectId, {
          kind: item.kind,
          title: item.title,
          slug: item.slug,
          url: item.url,
          note: item.note,
        });
      }
      commitWorkspace(state);
      if (messageId) setSavedProjects((current) => ({ ...current, [messageId]: projectId }));
    } catch {
      /* storage unavailable: the dialog is already closed and nothing was lost */
    }
  }

  function togglePersist() {
    const next = !persist;
    setPersist(next);
    try {
      if (next) localStorage.setItem(PERSIST_KEY, "1");
      else {
        localStorage.removeItem(PERSIST_KEY);
        localStorage.removeItem(HISTORY_KEY);
      }
    } catch {
      /* storage unavailable */
    }
  }

  function clearHistory() {
    setMessages([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      /* storage unavailable */
    }
  }

  const providerMode = status.mode === "provider";
  const limits = status.limits;
  const perTenMinutes = limits?.perTenMinutes ?? 4;
  const perDay = limits?.perDay ?? 12;
  const globalPerMinute = limits?.globalPerMinute ?? 2;
  const globalPerDay = limits?.globalPerDay ?? 75;
  const maxOutputTokens = status.maxOutputTokens ?? 600;
  const sharedLimits = limits?.store === "shared";
  const orbState: OrbState = streaming
    ? "thinking"
    : unavailable
      ? "offline"
      : input.trim().length > 0
        ? "listening"
        : justDone
          ? "done"
          : "idle";

  const lastQuestion = [...messages].reverse().find((message) => message.role === "user")?.content ?? "";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <p className="kicker">DevDocX AI</p>
          <h1 className="page-title display mt-2 text-[calc(32px*var(--ts))] leading-none sm:text-[calc(40px*var(--ts))]">
            <RevealText
              text={en ? "Ask the catalogue, not the void." : "Pergunta ao catálogo, não ao vazio."}
              accent={en ? "catalogue" : "catálogo"}
            />
          </h1>
          <p className="mt-2 max-w-[64ch] text-[calc(15px*var(--ts))] leading-relaxed text-fg-muted">
            {en
              ? "The assistant searches real resources before answering and only receives the data of those resources. It runs no commands, installs nothing and invents no URLs."
              : "O assistente pesquisa recursos reais antes de responder e recebe apenas os dados desses recursos. Não executa comandos, não instala nada e não inventa URLs."}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 sm:hidden">
            <Badge tone={providerMode ? "accent" : "neutral"}>
              <span
                className={clsx(
                  "mr-1 inline-block h-1.5 w-1.5 rounded-full",
                  providerMode ? "bg-accent live-dot" : "bg-fg-faint",
                )}
              />
              {status.mode === "unknown"
                ? en ? "checking…" : "a verificar…"
                : providerMode
                  ? `${en ? "AI active" : "IA ativa"} · ${status.model ?? "—"}`
                  : en ? "catalogue search (no AI)" : "pesquisa no catálogo (sem IA)"}
            </Badge>
          </div>
        </div>
        <div className="hidden flex-col items-end gap-1.5 sm:flex">
          <div className="flex items-center gap-3">
            <MatrixOrb state={orbState} size={64} />
            <Badge tone={providerMode ? "accent" : "neutral"}>
              <span
                className={clsx(
                  "mr-1 inline-block h-1.5 w-1.5 rounded-full",
                  providerMode ? "bg-accent live-dot" : "bg-fg-faint",
                )}
              />
              {status.mode === "unknown"
                ? en ? "checking…" : "a verificar…"
                : providerMode
                  ? `${en ? "AI active" : "IA ativa"} · ${status.model ?? "—"}`
                  : en ? "catalogue search (no AI)" : "pesquisa no catálogo (sem IA)"}
            </Badge>
          </div>
          <span className="mt-1 max-w-[320px] rounded-lg border border-line bg-surface/70 px-2.5 py-1.5 text-right text-[calc(14px*var(--ts))] leading-relaxed text-fg">
            {providerMode
              ? en
                ? "Generated answers can contain errors. Confirm against the official sources."
                : "Respostas geradas podem conter erros. Confirma nas fontes oficiais."
              : en
                ? "No provider configured: answers come from catalogue search, with no generation."
                : "Sem fornecedor configurado: respostas vêm da pesquisa do catálogo, sem geração."}
          </span>
        </div>
      </div>

      <div className="mt-3 grid gap-4 sm:mt-6 lg:grid-cols-[1fr_280px]">
        <div className="assistant-shell flex flex-col overflow-hidden rounded-2xl border border-line bg-surface/60">
          <div ref={threadRef} className="assistant-thread min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
            {messages.length === 0 && (
              <div className="py-6">
                <div className="mx-auto max-w-[560px] text-center">
                  <Sparkles size={18} className="mx-auto text-accent" />
                  <p className="mt-3 text-[calc(15px*var(--ts))] leading-relaxed text-fg-muted">
                    {en
                      ? "Start with a question. The assistant searches the catalogue first, then answers and shows the resources and sources behind each answer."
                      : "Começa por uma pergunta. O assistente pesquisa primeiro no catálogo, responde e mostra os recursos e as fontes por trás de cada resposta."}
                  </p>
                </div>
                <div className="mx-auto mt-6 grid max-w-[640px] gap-4 sm:grid-cols-3">
                  {SUGGESTIONS.map((group) => {
                    const Icon = group.icon;
                    return (
                      <div key={group.label}>
                        <p className="mb-1.5 flex items-center gap-1 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                          <Icon size={10} className="text-accent" /> {en ? group.labelEn : group.label}
                        </p>
                        <div className="grid gap-1.5">
                          {(en ? group.promptsEn : group.prompts).map((s) => (
                            <button
                              key={s}
                              onClick={() => send(s)}
                              className="pressable min-h-11 rounded-lg border border-line bg-surface/50 px-3 py-2.5 text-left text-[calc(15px*var(--ts))] leading-snug text-fg-muted transition hover:border-accent/40 hover:text-fg"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-md bg-accent/15 px-3.5 py-2 text-[calc(15px*var(--ts))] leading-relaxed text-fg">
                    {m.content}
                  </p>
                </div>
              ) : (
                <div key={m.id} data-message-id={m.id} className="space-y-2.5">
                  <div className="flex items-center gap-1.5 text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                    <Cpu size={11} /> DevDocX
                    {m.error && <span className="text-warn">· {en ? "local fallback" : "fallback local"}</span>}
                  </div>

                  {m.content.length === 0 && streaming ? (
                    <div className="space-y-2" aria-live="polite" aria-label={en ? "Generating answer" : "A gerar resposta"}>
                      <p className="shimmer-line h-2.5 w-3/4 rounded bg-surface-3" />
                      <p className="shimmer-line h-2.5 w-2/3 rounded bg-surface-3" />
                      <p className="text-[calc(14px*var(--ts))] text-fg-muted">{en ? "searching the catalogue…" : "a consultar o catálogo…"}</p>
                    </div>
                  ) : (
                    <AnswerBody content={m.content} sources={m.sources} recommendations={m.recommendations} />
                  )}

                  {streaming && m === messages[messages.length - 1] && m.content.length > 0 && (
                    <span className="stream-caret" aria-hidden="true" />
                  )}

                  {m.architect && (
                    <ArchitectPlanView plan={m.architect} compact />
                  )}

                  {m.recommendations && (
                    <RecommendationBlock
                      bundle={m.recommendations}
                      locale={locale}
                      exclude={
                        m.architect
                          ? [...m.architect.technologies, ...m.architect.tools].map((tech) => tech.slug)
                          : []
                      }
                    />
                  )}

                  {m.localUniversal && m.localUniversal.length > 0 && (
                    <div className="pt-1">
                      <p className="mb-1.5 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
                        {en ? "APIs, SDKs, services, communities and ideas" : "APIs, SDKs, serviços, comunidades e ideias"}
                      </p>
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {m.localUniversal.map((entry) => (
                          <Link
                            key={entry.ref}
                            href={entry.href}
                            className="flex flex-col gap-0.5 rounded-xl border border-line bg-surface/55 px-2.5 py-2 transition hover:border-accent/40"
                          >
                            <span className="text-[calc(15px*var(--ts))] text-fg">{entry.name}</span>
                            <span className="font-mono text-[calc(11.5px*var(--ts))] text-fg-faint">
                              {entry.kind} · {entry.meta}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <SourceList message={m} locale={locale} />

                  {m.content.length > 60 && !streaming && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {m.sources && m.sources.length >= 2 && (
                        <Link
                          href={`/compare?items=${m.sources.slice(0, 2).map((source) => source.slug).join(",")}`}
                          className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[calc(14px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
                        >
                          <GitCompareArrows size={11} /> {en ? "Compare the first two" : "Comparar as duas primeiras"}
                        </Link>
                      )}
                      {savedProjects[m.id] ? (
                        <Link
                          href={`/workspace?project=${savedProjects[m.id]}`}
                          className="inline-flex items-center gap-1 rounded-full border border-accent/40 px-3 py-1.5 text-[calc(14px*var(--ts))] text-accent transition hover:border-accent"
                        >
                          <Check size={11} /> {en ? "Open in Workspace" : "Abrir no Workspace"}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => reviewInWorkspace(m)}
                          className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[calc(14px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
                        >
                          <BookmarkPlus size={11} /> {en ? "Save to Workspace" : "Guardar no Workspace"}
                        </button>
                      )}
                      <Link
                        href={`/vision?idea=${encodeURIComponent(lastQuestion || m.content.slice(0, 120))}`}
                          className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[calc(14px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
                      >
                        <Wand2 size={11} /> {en ? "Create plan" : "Criar plano"}
                      </Link>
                      <Link
                        href="/nexus"
                          className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[calc(14px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
                      >
                        <Waypoints size={11} /> Nexus
                      </Link>
                    </div>
                  )}
                </div>
              ),
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="border-t border-line bg-surface/40 p-3"
          >
            {externalPrompt && (
              <div
                role="group"
                aria-label={en ? "Question from a link" : "Pergunta vinda de uma ligação"}
                className="mb-2 flex flex-wrap items-center gap-2 rounded-lg border border-warn/40 bg-warn/10 px-3 py-2 text-[calc(12px*var(--ts))] text-fg-muted"
              >
                <TriangleAlert size={12} className="shrink-0" />
                <span className="min-w-0 flex-1">
                  {en
                    ? "This question came from a link. Nothing is sent until you confirm."
                    : "Esta pergunta veio de uma ligação. Nada é enviado até confirmares."}
                </span>
                <button
                  type="button"
                  onClick={() => send(input)}
                  className="rounded-full border border-accent/40 px-2.5 py-1 text-accent transition hover:border-accent"
                >
                  {en ? "Send question" : "Enviar pergunta"}
                </button>
              </div>
            )}
            <div className="ddx-glass composer-glow rounded-xl border border-line px-3 py-2 focus-within:border-accent/50" data-tour="assistant-composer">
              <div className="flex items-end gap-2">
                <textarea
                  ref={textareaRef}
                  defaultValue={initialQuestion}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  rows={1}
                  placeholder={en ? "Ask about tools, alternatives or stacks…" : "Pergunta sobre ferramentas, alternativas ou stacks…"}
                  aria-label={en ? "Message to the assistant" : "Mensagem para o assistente"}
                  className="max-h-[132px] min-h-[30px] flex-1 resize-none bg-transparent py-1.5 text-[calc(15px*var(--ts))] outline-none placeholder:text-fg-faint"
                />
                {streaming ? (
                  <button
                    type="button"
                    onClick={stop}
                    className="mb-0.5 inline-flex h-8 items-center gap-1 rounded-lg bg-surface-3 px-2.5 text-[calc(12px*var(--ts))] text-fg-muted"
                  >
                    <Square size={10} /> {en ? "stop" : "parar"}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="send-orb mb-0.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-ink disabled:opacity-40"
                    aria-label={en ? "Send" : "Enviar"}
                  >
                    <ArrowUp size={15} />
                  </button>
                )}
              </div>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[calc(12px*var(--ts))] text-fg-faint">
              <span>{en ? "Enter sends · Shift+Enter for a new line" : "Enter envia · Shift+Enter nova linha"}</span>
              <span>{en ? "It runs no commands and invents no links" : "Não executa comandos nem inventa ligações"}</span>
            </div>
          </form>
        </div>

        <aside className="space-y-3">
          <div className="rounded-xl border border-line bg-surface p-3.5">
            <h2 className="kicker mb-2">{en ? "In this conversation" : "Nesta conversa"}</h2>
            <ul className="space-y-2 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
              <li>
                · {(() => {
                  const count = messages.filter((m) => m.role === "user").length;
                  return `${count} ${en ? (count === 1 ? "question" : "questions") : count === 1 ? "pergunta" : "perguntas"}`;
                })()}
              </li>
              <li>
                · {(() => {
                  const count = new Set(
                    messages.flatMap((message) =>
                      presentedResources(message).references.map((source) => source.slug.toLowerCase()),
                    ),
                  ).size;
                  return `${count} ${en ? (count === 1 ? "reference shown" : "references shown") : count === 1 ? "referência apresentada" : "referências apresentadas"}`;
                })()}
              </li>
              <li>· {streaming ? (en ? "answering…" : "a responder…") : en ? "ready for the next one" : "pronta para a próxima"}</li>
            </ul>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={togglePersist}
                aria-pressed={persist}
                className={clsx(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))]",
                  persist ? "border-accent/40 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg",
                )}
              >
                <BookmarkPlus size={11} /> {persist ? (en ? "History on" : "Histórico ligado") : en ? "Save history" : "Guardar histórico"}
              </button>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-warn/40 hover:text-warn"
                >
                  <Trash2 size={11} /> {en ? "Clear" : "Limpar"}
                </button>
              )}
            </div>
            <p className="mt-2 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
              {en
                ? "Off by default. When on, it stays only in this browser and you can delete it at any time."
                : "Desligado por omissão. Quando ligado, fica só neste browser e podes apagar a qualquer momento."}
            </p>
          </div>

          <div className="rounded-xl border border-line bg-surface p-3.5">
            <h2 className="kicker mb-2">{en ? "What it does" : "O que faz"}</h2>
            <ul className="space-y-2 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
              <li>· {en ? "Searches the local catalogue: tools, APIs, components, effects and prompts." : "Pesquisa o catálogo local: ferramentas, APIs, componentes, efeitos e prompts."}</li>
              <li>· {en ? "Explains and compares using the catalogue data it received, and says when a result is missing." : "Explica e compara com os dados do catálogo que recebeu e diz quando não encontra um resultado."}</li>
              <li>· {en ? "Uses the AI provider when one is configured; otherwise it answers only from local search." : "Usa o fornecedor de IA quando está configurado; caso contrário, responde só com a pesquisa local."}</li>
              <li>· {en ? "Saves a project to Workspace only after you confirm; actions are local links validated by the catalogue." : "Guarda um projeto no Workspace só depois de confirmares; as ações são links locais validados pelo catálogo."}</li>
            </ul>
          </div>

          <div className="rounded-xl border border-line bg-surface p-3.5">
            <h2 className="kicker mb-2">{en ? "Limits" : "Limites"}</h2>
            <ul className="space-y-2 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
              <li>· {en ? `Per visitor (IP): ${perTenMinutes} questions in 10 minutes and ${perDay} per day.` : `Por visitante (IP): ${perTenMinutes} perguntas em 10 minutos e ${perDay} por dia.`}</li>
              <li>
                ·{" "}
                {en
                  ? `Across the service: ${globalPerMinute} answers per minute and ${globalPerDay} per day${sharedLimits ? " (shared counter)." : " per instance (no shared counter)."}`
                  : `No total do serviço: ${globalPerMinute} respostas por minuto e ${globalPerDay} por dia${sharedLimits ? " (contador partilhado)." : " por instância (sem contador partilhado)."}`}
              </li>
              <li>· {en ? `Short answers: up to ${maxOutputTokens} tokens (about 450 words).` : `Respostas curtas: até ${maxOutputTokens} tokens (cerca de 450 palavras).`}</li>
              <li>
                ·{" "}
                {en
                  ? "When a limit is reached, catalogue search still answers without AI."
                  : "Quando um limite é atingido, a pesquisa no catálogo continua a responder sem IA."}
              </li>
              <li>· {en ? "Cancel at any time; the request is also aborted on the server." : "Cancela a qualquer momento; o pedido também é interrompido no servidor."}</li>
              <li>· {en ? "Without an AI provider: catalogue search only." : "Sem fornecedor de IA: só pesquisa no catálogo."}</li>
            </ul>
          </div>

          <div className="rounded-xl border border-line bg-surface p-3.5">
            <h2 className="kicker mb-2">{en ? "What it does not do" : "O que não faz"}</h2>
            <ul className="space-y-2 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
              <li>· {en ? "It runs no commands, installs no software and changes no files." : "Não executa comandos, não instala software e não altera ficheiros."}</li>
              <li>· {en ? "It does not open arbitrary URLs or invent links." : "Não abre URLs arbitrárias nem inventa ligações."}</li>
              <li>· {en ? "It stores no conversations on the server; history stays in this browser only when you enable it." : "Não guarda conversas no servidor; o histórico fica neste browser só quando o ligas."}</li>
              <li>· {en ? "It does not decide permissions or approve changes on its own." : "Não decide permissões nem aprova alterações por conta própria."}</li>
            </ul>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-line bg-surface p-3 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
            <TriangleAlert size={12} className="mt-0.5 shrink-0" />
            <span>
              {en
                ? "Prices and licences change. The resource record shows the verification date; confirm before deciding."
                : "Preços e licenças mudam. A ficha do recurso mostra a data de verificação; confirma antes de decidir."}
            </span>
          </div>
        </aside>
      </div>

      {draft && (
        <AssistantProjectDialog
          draft={draft}
          locale={locale}
          onClose={() => {
            setDraft(null);
            setDraftMessageId(null);
          }}
          onConfirm={confirmDraft}
        />
      )}
    </div>
  );
}
