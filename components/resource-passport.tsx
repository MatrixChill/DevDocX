"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check, CircleAlert, FolderPlus, HelpCircle, Sparkles } from "lucide-react";
import type { PassportEntry } from "@/lib/passport";
import { addItem, commitWorkspace, createProject, readWorkspace } from "@/lib/workspace";
import { useI18n } from "@/lib/i18n";

/**
 * Practical passport plus contextual help. The questions open the assistant
 * with the resource already in the question, so no one has to retype context.
 */
export function ResourcePassport({
  slug,
  name,
  url,
  entry,
  alternatives,
}: {
  slug: string;
  name: string;
  url: string;
  entry: PassportEntry;
  alternatives: { slug: string; name: string }[];
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const [saved, setSaved] = useState<string | null>(null);

  const questions = [
    {
      pt: `Onde posso utilizar ${name}?`,
      en: `Where can I use ${name}?`,
    },
    {
      pt: `Explica-me ${name} de forma mais simples.`,
      en: `Explain ${name} in simpler terms.`,
    },
    {
      pt: `${name} funciona no meu sistema operativo? Responde sem assumir.`,
      en: `Does ${name} run on my operating system? Answer without assuming.`,
    },
    {
      pt: `Que alternativa gratuita existe a ${name}?`,
      en: `What free alternative exists for ${name}?`,
    },
  ];

  function startProject() {
    let state = createProject(readWorkspace(), {
      name: name.slice(0, 200),
      summary: en ? `Started from the ${name} record.` : `Iniciado a partir da ficha ${name}.`,
    });
    const projectId = state.projects[state.projects.length - 1]?.id;
    if (!projectId) return;
    state = addItem(state, projectId, {
      kind: "tool",
      title: name,
      slug,
      url,
      note: entry.what[locale],
    });
    state = addItem(state, projectId, {
      kind: "task",
      title: entry.firstStep[locale].slice(0, 200),
      done: false,
    });
    commitWorkspace(state);
    setSaved(projectId);
  }

  const rows: { label: string; value: string }[] = [
    { label: en ? "What it is" : "O que é", value: entry.what[locale] },
    { label: en ? "What it is for" : "Para que serve", value: entry.use[locale] },
    { label: en ? "When to use" : "Quando utilizar", value: entry.when[locale] },
    { label: en ? "When not to use" : "Quando não utilizar", value: entry.whenNot[locale] },
    { label: en ? "Difficulty" : "Dificuldade", value: entry.difficulty[locale] },
    { label: en ? "Requirements" : "Requisitos", value: entry.requirements[locale] },
    { label: en ? "Limits" : "Limitações", value: entry.limits[locale] },
    { label: en ? "Example" : "Exemplo", value: entry.example[locale] },
  ];

  return (
    <section className="rounded-xl border border-accent/20 bg-accent/[0.03] p-4" aria-label={en ? "Resource passport" : "Passaporte do recurso"}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="kicker">{en ? "Practical passport" : "Passaporte prático"}</h2>
        <span className="text-[calc(11px*var(--ts))] text-fg-faint">
          {en ? "Editorial guidance, not a benchmark" : "Orientação editorial, não um benchmark"}
        </span>
      </div>

      <dl className="mt-2.5 divide-y divide-line">
        {rows.map((row) => (
          <div key={row.label} className="grid gap-1 py-2 sm:grid-cols-[140px_1fr] sm:gap-3">
            <dt className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">{row.label}</dt>
            <dd className="text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-2 rounded-lg border border-ok/25 bg-ok/[0.05] px-3 py-2.5">
        <p className="flex items-center gap-1 text-[calc(11.5px*var(--ts))] font-semibold text-ok">
          <Check size={11} /> {en ? "First step" : "Primeiro passo"}
        </p>
        <p className="mt-0.5 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{entry.firstStep[locale]}</p>
      </div>

      {alternatives.length > 0 && (
        <div className="mt-2.5">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
            {en ? "Alternatives in the catalogue" : "Alternativas no catálogo"}
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {alternatives.map((item) => (
              <Link
                key={item.slug}
                href={`/resources/${item.slug}`}
                className="rounded-full border border-line px-2 py-0.5 text-[calc(12px*var(--ts))] text-fg-muted hover:border-accent/40 hover:text-fg"
              >
                {item.name} <ArrowUpRight size={10} className="inline" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 border-t border-line pt-3">
        <p className="flex items-center gap-1.5 text-[calc(12px*var(--ts))] font-semibold">
          <HelpCircle size={12} className="text-accent" /> {en ? "Ask about this record" : "Perguntar sobre esta ficha"}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {questions.map((question) => (
            <Link
              key={question.pt}
              href={`/assistant?q=${encodeURIComponent(question[locale])}`}
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[calc(11.5px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
            >
              <Sparkles size={10} className="text-accent" /> {question[locale]}
            </Link>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={startProject}
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-accent px-2.5 text-[calc(12px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
          >
            {saved ? <Check size={12} /> : <FolderPlus size={12} />}
            {saved ? (en ? "Project created" : "Projeto criado") : en ? "Start a project with this" : "Começar um projeto com isto"}
          </button>
          {saved && (
            <Link
              href={`/workspace?project=${saved}`}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted hover:border-accent/40 hover:text-fg"
            >
              {en ? "Open Workspace" : "Abrir Workspace"} <ArrowUpRight size={11} />
            </Link>
          )}
          <span className="flex items-center gap-1 text-[calc(11px*var(--ts))] text-fg-faint">
            <CircleAlert size={10} /> {en ? "The assistant answers from the catalogue; confirm price and licence." : "O assistente responde pelo catálogo; confirma preço e licença."}
          </span>
        </div>
      </div>
    </section>
  );
}
