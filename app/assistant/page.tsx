import type { Metadata } from "next";
import { AssistantClient } from "./assistant-client";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "DevDocX AI — assistente do catálogo",
    description:
      "Assistente com IA e pesquisa no catálogo real: encontra alternativas gratuitas, compara ferramentas e monta stacks. Quando o limite diário termina, continua em modo de pesquisa determinística.",
  },
  en: {
    title: "DevDocX AI — catalogue assistant",
    description:
      "AI assistant with retrieval over the real catalogue: it finds free alternatives, compares tools and assembles stacks. When the daily limit ends, deterministic catalogue search keeps working.",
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
