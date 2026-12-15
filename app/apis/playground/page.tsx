import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FlaskConical, ShieldCheck } from "lucide-react";
import { ApiPlayground } from "@/components/apis/api-playground";
import { getServerLocale } from "@/lib/locale-server";
import { PLAYGROUND_ENDPOINTS } from "@/lib/api-playground";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  return {
    title: en ? "API Playground" : "API Playground",
    description: en
      ? "Send read-only requests to approved public APIs, inspect the real JSON response and generate integration code."
      : "Envia pedidos de leitura a APIs públicas aprovadas, inspeciona a resposta JSON real e gera código de integração.",
    alternates: { canonical: "/apis/playground" },
  };
}

export default async function PlaygroundPage({ searchParams }: { searchParams: Promise<{ endpoint?: string }> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const { endpoint } = await searchParams;

  return (
    <main className="mx-auto max-w-[1180px] px-5 py-10 sm:py-14">
      <Link href="/apis" className="inline-flex items-center gap-1 text-[12px] text-fg-muted hover:text-fg">
        <ArrowLeft size={12} /> API Hub
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><FlaskConical size={10} /> {en ? "read-only" : "apenas leitura"}</span>
        <span className="badge">{PLAYGROUND_ENDPOINTS.length} {en ? "approved endpoints" : "endpoints aprovados"}</span>
        <span className="badge"><ShieldCheck size={10} /> allow list</span>
      </div>
      <h1 className="hero-type mt-3 max-w-[22ch] text-[clamp(2rem,4.4vw,3rem)]">
        {en ? "A real request, with the guard rails visible." : "Um pedido real, com as proteções à vista."}
      </h1>
      <p className="mt-3 max-w-[72ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
        {en
          ? "This is not an open proxy. You pick one of the approved read-only endpoints, edit only its documented parameters, and the DevDocX server calls that host with a timeout and a size cap. Authenticated or write operations are shown as local examples, never executed here."
          : "Isto não é um proxy aberto. Escolhes um dos endpoints de leitura aprovados, editas apenas os parâmetros documentados, e o servidor do DevDocX chama esse host com timeout e limite de tamanho. Operações autenticadas ou de escrita aparecem como exemplos locais, nunca são executadas aqui."}
      </p>

      <div className="mt-6">
        <ApiPlayground locale={locale} initialEndpoint={endpoint} />
      </div>

      <p className="mt-6 max-w-[80ch] text-[11px] leading-relaxed text-fg-faint">
        {en
          ? "Responses come from the vendor at request time and are labelled as real. Nothing here is a recorded fixture. The shared limits of public instances (GitHub, MusicBrainz, Nominatim) apply and are stated in each API entry."
          : "As respostas vêm do fornecedor no momento do pedido e são identificadas como reais. Nada aqui é uma gravação. Aplicam-se os limites partilhados das instâncias públicas (GitHub, MusicBrainz, Nominatim), indicados em cada ficha."}
      </p>
    </main>
  );
}
