import type { Metadata } from "next";
import { ToolboxClient } from "./toolbox-client";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "DevDocX Toolbox — utilitários locais",
    description:
      "JSON, Base64, UUID, hashes, cores, timestamps, JWT e regex — processados no teu browser, sem envio de dados ao servidor.",
    heading: "Utilitários que não saem do browser.",
    intro:
      "Tudo aqui é processado localmente em JavaScript. Tokens JWT, JSON com dados de clientes ou hashes nunca viajam para o servidor do DevDocX — não existe endpoint para eles.",
  },
  en: {
    title: "DevDocX Toolbox — local utilities",
    description:
      "JSON, Base64, UUID, hashes, colours, timestamps, JWT and regex — processed in your browser, with no data sent to the server.",
    heading: "Utilities that never leave the browser.",
    intro:
      "Everything here is processed locally in JavaScript. JWT tokens, JSON with client data and hashes never travel to the DevDocX server — there is no endpoint for them.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const copy = COPY[await getServerLocale()];
  return { title: copy.title, description: copy.description };
}

export default async function ToolboxPage() {
  const copy = COPY[await getServerLocale()];
  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8">
      <p className="kicker">DevDocX Toolbox</p>
      <h1 className="display mt-2 text-[calc(32px*var(--ts))] sm:text-[calc(40px*var(--ts))]">{copy.heading}</h1>
      <p className="mt-2 max-w-[66ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
      <ToolboxClient />
    </div>
  );
}
