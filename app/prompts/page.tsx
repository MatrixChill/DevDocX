import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search, Sparkles } from "lucide-react";
import { PROMPTS, PROMPT_CATEGORIES, PROMPT_COMPAT_LABELS } from "@/lib/prompts";
import { PROMPT_PICKS } from "@/lib/curation";
import { PROMPT_EVIDENCE } from "@/lib/prompt-evidence";
import { getServerLocale } from "@/lib/locale-server";
import {
  PROMPT_CATEGORY_LABELS_EN,
  PROMPT_COMPAT_LABELS_EN,
  PROMPT_LEVEL_LABELS_EN,
  promptFor,
} from "@/lib/editorial";
import { Badge } from "@/components/ui";
import { RevealText } from "@/components/reveal-text";

export const dynamic = "force-dynamic";

const CATEGORY_EN: Record<string, string> = {
  web: "Websites",
  design: "Design",
  glass: "Liquid Glass",
  frontend: "Frontend",
  backend: "Backend",
  fullstack: "Full stack",
  mobile: "Mobile",
  csharp: "C# / .NET",
  python: "Python",
  agents: "Agents",
  quality: "Quality",
  testing: "Testing",
  security: "Defensive security",
  devops: "DevOps",
  docs: "Documentation",
  automation: "Automation",
  data: "Data",
  learn: "Learning",
};

const LEVEL_EN: Record<string, string> = {
  iniciante: "beginner",
  intermédio: "intermediate",
  avançado: "advanced",
};

const COPY = {
  pt: {
    title: "Prompts",
    description:
      "Biblioteca de prompts originais do DevDocX para design, frontend, backend, testes, segurança e agentes — com variáveis e Prompt Studio local.",
    badge: "DevDocX Prompts",
    count: (count: number) => `${count} prompts originais`,
    reviewed: "revistos; 11 avaliados por modelo; 1 compilado e testado",
    heading: "Prompts que pedem trabalho verificável.",
    accent: "verificável",
    intro:
      "Cada prompt define contexto, restrições, critérios de aceitação e entregáveis. Preenche as variáveis, copia o resultado ou abre o Prompt Studio para o adaptar ao teu projeto.",
    search: "Procurar um prompt…",
    searchLabel: "Procurar um prompt",
    studio: "Abrir Prompt Studio",
    all: "Todos",
    pickKicker: "Escolha editorial",
    pickTitle: "Três prompts para começar pelo problema certo",
    pickBody:
      "Escolhidos pela clareza dos critérios de aceitação, não por serem os mais longos. O resto da biblioteca continua disponível abaixo.",
    pick: "seleção",
    emptyTitle: "Nenhum prompt com estes filtros.",
    emptyBody: "Limpa a pesquisa ou escolhe outra categoria.",
    emptyAction: "Ver todos os prompts",
    editorial:
      "Estes prompts foram escritos para o DevDocX e revistos editorialmente. Onze foram avaliados individualmente por openai/gpt-oss-20b via Groq a 6 de dezembro de 2026; os restantes não têm avaliação por modelo. Um prompt de componente acessível foi executado num projeto isolado: o código gerado compilou em `strict` e passou um teste Chromium de teclado e ARIA, após duas correções do modelo. Os outros dez têm apenas revisão textual: não os apresentamos como compilados ou testados. Os nove prompts 0.38 têm revisão editorial. Em 0.39, três deles (desktop, jogos e vídeo) e três prompts anteriores foram executados com openai/gpt-oss-120b para rever clareza, restrições e critérios. Essa geração não valida o código, a compilação ou a execução do resultado; por isso `tested` continua falso. Não incluem instruções para desativar proteções nem exigências impossíveis de verificar.",
  },
  en: {
    title: "Prompts",
    description:
      "DevDocX original prompt library for design, frontend, backend, testing, security and agents — with variables and a local Prompt Studio.",
    badge: "DevDocX Prompts",
    count: (count: number) => `${count} original prompts`,
    reviewed: "edited; 11 model-reviewed; 1 compiled and tested",
    heading: "Prompts that ask for verifiable work.",
    accent: "verifiable",
    intro:
      "Every prompt defines context, constraints, acceptance criteria and deliverables. Fill the variables, copy the result or open Prompt Studio to adapt it to your project.",
    search: "Search for a prompt…",
    searchLabel: "Search for a prompt",
    studio: "Open Prompt Studio",
    all: "All",
    pickKicker: "Editorial pick",
    pickTitle: "Three prompts to start from the right problem",
    pickBody:
      "Chosen for clear acceptance criteria, not for being the longest. The rest of the library remains available below.",
    pick: "selection",
    emptyTitle: "No prompt matches these filters.",
    emptyBody: "Clear the search or choose another category.",
    emptyAction: "See every prompt",
    editorial:
      "These prompts were written for DevDocX and reviewed editorially. Eleven were individually reviewed by openai/gpt-oss-20b via Groq on 6 December 2026; the rest have no model review. One accessible-component prompt was run in an isolated project: the generated code compiled in `strict` and passed a Chromium keyboard and ARIA test, after two model corrections. The other ten only have a text review, so we do not present them as compiled or tested. The nine 0.38 prompts are editorially reviewed. In 0.39, three of them (desktop, games and video) and three earlier prompts were run with openai/gpt-oss-120b to review clarity, constraints and acceptance criteria. That generation does not validate the code, compilation or execution of the result, so `tested` stays false. They contain no instructions for disabling safeguards or requirements that cannot be verified.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function PromptsPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; q?: string }>;
}) {
  const { categoria, q } = await searchParams;
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const query = (q ?? "").trim().toLowerCase();
  const localizedPrompts = PROMPTS.map((prompt) => promptFor(prompt, locale));
  const filtered = localizedPrompts.filter((prompt) => {
    if (categoria && prompt.category !== categoria) return false;
    if (!query) return true;
    return `${prompt.title} ${prompt.summary} ${prompt.goal}`.toLowerCase().includes(query);
  });

  return (
    <div>
      <section data-route="prompts" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-10 sm:py-12">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">
              <Sparkles size={10} /> {copy.badge}
            </Badge>
            <Badge tone="outline">{copy.count(PROMPTS.length)}</Badge>
            <Badge tone="outline">{copy.reviewed}</Badge>
            <Badge tone="outline">{Object.keys(PROMPT_EVIDENCE).length}/{PROMPTS.length} {locale === "en" ? "with model evidence" : "com evidência de modelo"}</Badge>
          </div>
          <h1 className="page-title display mt-4 max-w-[22ch] text-[calc(38px*var(--ts))] leading-[1.02] sm:text-[calc(52px*var(--ts))]">
            <RevealText text={copy.heading} accent={copy.accent} />
          </h1>
          <p className="mt-4 max-w-[64ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <form action="/prompts" className="relative">
              {categoria && <input type="hidden" name="categoria" value={categoria} />}
              <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-faint" />
              <input
                type="search"
                name="q"
                defaultValue={q ?? ""}
                placeholder={copy.search}
                aria-label={copy.searchLabel}
                className="h-9 w-[240px] rounded-lg border border-line bg-surface pl-8 pr-3 text-[calc(12px*var(--ts))] outline-none placeholder:text-fg-faint focus:border-accent/50"
              />
            </form>
            <Link
              href="/prompts/studio"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-[calc(12px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
            >
              {copy.studio} <ArrowRight size={12} />
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            <Link
              href="/prompts"
              className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
                !categoria ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg"
              }`}
            >
              {copy.all}
            </Link>
            {PROMPT_CATEGORIES.map((category) => (
              <Link
                key={category.id}
                href={`/prompts?categoria=${category.id}`}
                className={`rounded-full border px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${
                  categoria === category.id
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-line text-fg-muted hover:text-fg"
                }`}
              >
                {locale === "en" ? PROMPT_CATEGORY_LABELS_EN[category.id] ?? CATEGORY_EN[category.id] ?? category.label : category.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 py-8">
        {!categoria && !query && (
          <section className="mb-6 rounded-xl border border-line bg-surface/40 p-4" aria-labelledby="prompts-escolha">
            <p className="kicker">{copy.pickKicker}</p>
            <h2 id="prompts-escolha" className="mt-1 text-[calc(16px*var(--ts))] font-semibold">
              {copy.pickTitle}
            </h2>
            <p className="mt-1 max-w-[70ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {copy.pickBody}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {PROMPT_PICKS.flatMap((pick) => {
                const prompt = localizedPrompts.find((candidate) => candidate.slug === pick.slug);
                if (!prompt) return [];
                return [
                  <Link
                    key={prompt.slug}
                    href={`/prompts/${prompt.slug}`}
                    className="rounded-lg border border-line bg-surface p-3 transition hover:border-accent/40"
                  >
                    <span className="font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-accent">
                      {copy.pick}
                    </span>
                    <p className="mt-1 text-[calc(12px*var(--ts))] font-semibold leading-snug">
                      {prompt.title}
                    </p>
                    <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                      {locale === "en" ? pick.reasonEn : pick.reason}
                    </p>
                  </Link>,
                ];
              })}
            </div>
          </section>
        )}
        <p className="mb-3 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
          {filtered.length} {filtered.length === 1 ? "prompt" : "prompts"}
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((prompt) => {
            const category = PROMPT_CATEGORIES.find((item) => item.id === prompt.category);
            return (
              <Link
                key={prompt.slug}
                href={`/prompts/${prompt.slug}`}
                className="group surface-card flex flex-col rounded-xl p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.14em] text-accent">
                    {locale === "en" ? PROMPT_CATEGORY_LABELS_EN[prompt.category] ?? CATEGORY_EN[prompt.category] ?? category?.label : category?.label ?? prompt.category}
                  </span>
                  <span className="text-fg-faint">·</span>
                  <span className="font-mono text-[calc(11.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                    {locale === "en" ? PROMPT_LEVEL_LABELS_EN[prompt.level] ?? LEVEL_EN[prompt.level] : prompt.level}
                  </span>
                </div>
                <h2 className="mt-2 text-[calc(15px*var(--ts))] font-semibold leading-snug">
                  {prompt.title}
                </h2>
                <p className="mt-1.5 flex-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {prompt.summary}
                </p>
                <p className="mt-3 flex items-center justify-between border-t border-line pt-2.5 font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                  <span>{prompt.compat.map((c) => (locale === "en" ? PROMPT_COMPAT_LABELS_EN[c] : PROMPT_COMPAT_LABELS[c])).join(" · ")}</span>
                  <ArrowUpRight size={12} className="transition group-hover:text-accent" />
                </p>
              </Link>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-xl border border-line bg-surface/40 p-8 text-center">
            <p className="text-[calc(13px*var(--ts))] font-medium">{copy.emptyTitle}</p>
            <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-muted">{copy.emptyBody}</p>
            <Link href="/prompts" className="mt-3 inline-flex text-[calc(12px*var(--ts))] text-accent hover:underline">
              {copy.emptyAction}
            </Link>
          </div>
        )}

        <p className="mt-6 max-w-[70ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">{copy.editorial}</p>
      </section>
    </div>
  );
}
