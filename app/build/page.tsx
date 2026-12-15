import type { Metadata } from "next";
import Link from "next/link";
import { VISUAL_STYLES } from "@/lib/styles";
import { getServerLocale } from "@/lib/locale-server";
import { BuildClient } from "./build-client";

const COPY = {
  pt: {
    title: "Criar projeto — da ideia ao Workspace",
    description:
      "Descreve uma ideia, define requisitos e recebe um plano de projeto com tecnologias reais do catálogo, arquitetura e tarefas. Tudo local, sem executar comandos.",
    kicker: "Criar projeto",
    heading: "Uma ideia deixa de ser uma ideia quando tem um plano.",
    lead:
      "Cinco passos: ideia, requisitos, tecnologias, plano e tarefas. Cada tecnologia vem do catálogo e explica por que foi escolhida. O plano fica neste browser até o guardares no Workspace.",
    planFirst: "Só queres estudar a ideia primeiro?",
    planLink: "Gerar um plano com provas no Build My Vision",
  },
  en: {
    title: "Build project — from idea to Workspace",
    description:
      "Describe an idea, set requirements and get a project plan with real catalogue technologies, architecture and tasks. All local, with no commands run.",
    kicker: "Create project",
    heading: "An idea stops being an idea when it has a plan.",
    lead:
      "Five steps: idea, requirements, technologies, plan and tasks. Every technology comes from the catalogue and explains why it was chosen. The plan stays in this browser until you save it to the Workspace.",
    planFirst: "Want to study the idea first?",
    planLink: "Generate a plan with proof in Build My Vision",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const copy = COPY[await getServerLocale()];
  return { title: copy.title, description: copy.description };
}

export default async function BuildPage({ searchParams }: { searchParams: Promise<{ idea?: string }> }) {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const { idea } = await searchParams;
  const initialIdea = typeof idea === "string" ? idea.slice(0, 200) : "";
  const styles = VISUAL_STYLES.map((style) => ({ id: style.id, name: style.name }));

  return (
    <div>
      <section className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[1120px] px-5 py-9">
          <p className="kicker">{copy.kicker}</p>
          <h1 className="t-page mt-2 max-w-[24ch]">{copy.heading}</h1>
          <p className="t-body mt-3 max-w-[66ch]">{copy.lead}</p>
          <p className="mt-3 flex flex-wrap items-center gap-1.5 text-[calc(12px*var(--ts))] text-fg-faint">
            {copy.planFirst}{" "}
            <Link href={`/vision${initialIdea ? `?idea=${encodeURIComponent(initialIdea)}` : ""}`} className="text-accent hover:underline">
              {copy.planLink}
            </Link>
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-[1120px] px-5 py-8">
        <BuildClient initialIdea={initialIdea} styles={styles} />
      </div>
    </div>
  );
}
