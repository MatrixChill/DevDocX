import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { StartGuide } from "@/components/start-guide";
import { IntentPhrases } from "@/components/intent-phrases";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "Começar por aqui",
    description:
      "Oito passos para ir de «nunca programei» a um primeiro projeto publicado: área, linguagem, ferramentas, Git, IA e publicação.",
    kicker: "Guia para iniciantes",
    heading: "Do zero ao primeiro projeto publicado.",
    intro:
      "Oito passos, cerca de duas horas e meia no total. Cada um diz o que fazer, porque importa, como confirmar que funcionou e o que tentar se algo falhar. Podes parar e retomar quando quiseres.",
    trail: "Prefiro uma trilha temática",
    known: "Já sei o que procuro",
  },
  en: {
    title: "Start here",
    description:
      "Eight steps from “I have never coded” to a first published project: area, language, tools, Git, AI and deployment.",
    kicker: "Beginner guide",
    heading: "From zero to your first published project.",
    intro:
      "Eight steps, about two and a half hours in total. Each one says what to do, why it matters, how to confirm it worked and what to try if something fails. You can stop and resume whenever you want.",
    trail: "I would rather follow a themed trail",
    known: "I already know what I am looking for",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function StartPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];

  return (
    <div>
      <section data-route="learn" className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[900px] px-5 py-9">
          <p className="kicker flex items-center gap-1.5">
            <Compass size={12} className="text-accent" /> {copy.kicker}
          </p>
          <h1 className="t-hero mt-2 max-w-[24ch]">{copy.heading}</h1>
          <p className="t-body mt-3 max-w-[64ch]">{copy.intro}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/tutorials"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line-strong px-3.5 text-[calc(13.5px*var(--ts))] transition hover:border-accent/50"
            >
              {copy.trail} <ArrowRight size={13} />
            </Link>
            <Link
              href="/explore"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-[calc(13.5px*var(--ts))] text-fg-muted transition hover:text-fg"
            >
              {copy.known}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[900px] px-5 py-8">
        <div className="mb-8">
          <IntentPhrases locale={locale} />
        </div>
        <StartGuide />
      </div>
    </div>
  );
}
