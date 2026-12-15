import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareClient } from "./compare-client";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "Comparador de ferramentas",
    description:
      "Compara até quatro recursos lado a lado: preço, licença, plataformas, instalação e estado de verificação.",
    heading: "Quatro ferramentas, uma tabela.",
    intro:
      "A comparação usa apenas atributos declarados no catálogo. Não executa testes de desempenho nem mede popularidade — e diz explicitamente quando um campo é desconhecido.",
  },
  en: {
    title: "Tool comparison",
    description:
      "Compare up to four resources side by side: price, licence, platforms, installation and verification status.",
    heading: "Four tools, one table.",
    intro:
      "The comparison uses only attributes declared in the catalogue. It runs no performance tests and measures no popularity — and it says explicitly when a field is unknown.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const copy = COPY[await getServerLocale()];
  return { title: copy.title, description: copy.description };
}

export default async function ComparePage() {
  const copy = COPY[await getServerLocale()];
  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8">
      <p className="kicker">DevDocX Compare</p>
      <h1 className="display mt-2 text-[calc(32px*var(--ts))] sm:text-[calc(40px*var(--ts))]">{copy.heading}</h1>
      <p className="mt-2 max-w-[68ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
      <Suspense fallback={<div className="mt-6 h-40 rounded-lg border border-dashed border-line-strong" />}>
        <CompareClient />
      </Suspense>
    </div>
  );
}
