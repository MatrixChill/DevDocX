import type { Metadata } from "next";
import { AssistantClient } from "./assistant-client";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "DevDocX AI — assistente do catálogo",
    description:
      "Assistente com pesquisa no catálogo real: encontra alternativas gratuitas, compara ferramentas e monta stacks. Funciona em modo de pesquisa quando não há fornecedor de IA.",
  },
  en: {
    title: "DevDocX AI — catalogue assistant",
    description:
      "An assistant with retrieval over the real catalogue: it finds free alternatives, compares tools and assembles stacks. It falls back to search mode when no AI provider is configured.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const copy = COPY[await getServerLocale()];
  return { title: copy.title, description: copy.description };
}

export default async function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const initialQuestion = typeof q === "string" ? q.slice(0, 400) : "";
  // A deep link only prepares the question. A Referer is not proof of intent —
  // it is absent on many navigations and can be set by the sender — so the
  // first send always needs one click from the visitor.
  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8">
      <AssistantClient initialQuestion={initialQuestion} />
    </div>
  );
}
