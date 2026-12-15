import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Wand2 } from "lucide-react";
import { Badge } from "@/components/ui";
import { PromptStudio } from "@/components/prompt-studio";
import { Journey } from "@/components/journey";
import { HeroMotif } from "@/components/hero-motif";
import { RevealText } from "@/components/reveal-text";
import { PROMPTS } from "@/lib/prompts";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    description:
      "Compõe um prompt estruturado com o teu projeto, stack, requisitos e skills — localmente, sem enviar dados para servidores.",
    back: "Biblioteca de prompts",
    local: "nada sai deste browser",
    title: "As tuas decisões, num prompt que se pode verificar.",
    accent: "se pode verificar",
    intro:
      "Escolhe um template, descreve o projeto e o que não pode ser tocado. A composição é feita localmente com regras determinísticas: não é uma resposta de um modelo, e podes editar tudo antes de copiar.",
    storage:
      "Os rascunhos ficam em localStorage e podem ser apagados em qualquer momento. Não coloques segredos, tokens ou dados pessoais no prompt: se precisares de os referir, usa nomes de variáveis de ambiente.",
    templates: "templates",
  },
  en: {
    description:
      "Compose a structured prompt with your project, stack, requirements and skills — locally, without sending data to a server.",
    back: "Prompt library",
    local: "nothing leaves this browser",
    title: "Your decisions, in a prompt that can be verified.",
    accent: "can be verified",
    intro:
      "Choose a template, describe the project and what must not be touched. The composition runs locally with deterministic rules: it is not a model response, and you can edit everything before copying.",
    storage:
      "Drafts live in localStorage and can be deleted at any time. Do not put secrets, tokens or personal data in the prompt: if you need to mention them, use environment variable names.",
    templates: "templates",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return { title: "Prompt Studio", description: COPY[locale].description };
}

export default async function PromptStudioPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8">
      <Link href="/prompts" className="inline-flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint hover:text-fg">
        <ArrowLeft size={12} /> {copy.back}
      </Link>

      <header className="relative isolate mt-5 border-b border-line pb-6">
        <HeroMotif variant="prompt" />
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">
            <Wand2 size={10} /> Prompt Studio
          </Badge>
          <Badge tone="outline">{PROMPTS.length} {copy.templates}</Badge>
          <Badge tone="outline">{copy.local}</Badge>
        </div>
        <h1 className="page-title display mt-3 max-w-[24ch] text-[calc(34px*var(--ts))] leading-[1.03] sm:text-[calc(46px*var(--ts))]">
          <RevealText text={copy.title} accent={copy.accent} />
        </h1>
        <p className="mt-3 max-w-[66ch] text-[calc(13.5px*var(--ts))] leading-relaxed text-fg-muted">
          {copy.intro}
        </p>
      </header>

      <Journey current="studio" />

      <div className="mt-6">
        <PromptStudio />
      </div>

      <p className="mt-5 max-w-[72ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">
        {copy.storage}
      </p>
    </div>
  );
}
