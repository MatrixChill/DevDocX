import type { Metadata } from "next";
import Link from "next/link";
import { CATALOG_STATS } from "@/lib/catalog";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "Documentação",
    description: "Arquitetura, metodologia de curadoria, fontes e limitações conhecidas do DevDocX.",
    kicker: "Documentação",
    heading: "Como o DevDocX funciona.",
    intro:
      "Um catálogo só é útil se for honesto sobre o que sabe. Estas páginas explicam o modelo de dados, o processo de curadoria, as fontes usadas e o que ainda não está implementado.",
    docs: [
      { href: "/docs/catalog", title: "Curadoria e estados", body: "Pipeline descoberto → verificado → publicado, e o que cada estado significa." },
      { href: "/docs/sources", title: "Fontes e licenças", body: "Origem dos dados, atribuições e licenças de terceiros." },
      { href: "/docs/architecture", title: "Arquitetura", body: "Decisões técnicas, alternativas consideradas e custos operacionais." },
      { href: "/docs/ai", title: "Configurar a IA", body: "Fornecedores suportados, variáveis de ambiente e limites." },
      { href: "/docs/limitations", title: "Limitações conhecidas", body: "O que não foi implementado ou testado, sem eufemismos." },
      { href: "/stacks", title: "Stack Builder", body: "Como as stacks são derivadas de regras sobre o catálogo." },
    ],
    stats: { resources: "Recursos", links: "Links ok", categories: "Categorias", updated: "Atualizado" },
  },
  en: {
    title: "Documentation",
    description: "Architecture, curation method, sources and known limitations of DevDocX.",
    kicker: "Documentation",
    heading: "How DevDocX works.",
    intro:
      "A catalogue is only useful when it is honest about what it knows. These pages explain the data model, the curation process, the sources used and what is not implemented yet.",
    docs: [
      { href: "/docs/catalog", title: "Curation and states", body: "The discovered → verified → published pipeline, and what each state means." },
      { href: "/docs/sources", title: "Sources and licences", body: "Where the data comes from, attributions and third-party licences." },
      { href: "/docs/architecture", title: "Architecture", body: "Technical decisions, alternatives considered and running costs." },
      { href: "/docs/ai", title: "Configure the AI", body: "Supported providers, environment variables and limits." },
      { href: "/docs/limitations", title: "Known limitations", body: "What was not implemented or tested, without euphemisms." },
      { href: "/stacks", title: "Stack Builder", body: "How stacks are derived from rules over the catalogue." },
    ],
    stats: { resources: "Resources", links: "Links ok", categories: "Categories", updated: "Updated" },
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function DocsPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];

  return (
    <div className="mx-auto max-w-[860px] px-5 py-10">
      <p className="kicker">{copy.kicker}</p>
      <h1 className="display mt-2 text-[34px] sm:text-[42px]">{copy.heading}</h1>
      <p className="mt-3 text-[13.5px] leading-relaxed text-fg-muted">{copy.intro}</p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {copy.docs.map((doc) => (
          <Link key={doc.href} href={doc.href} className="rounded-lg border border-line bg-surface p-4 transition hover:border-line-strong">
            <h2 className="text-[13.5px] font-semibold">{doc.title}</h2>
            <p className="mt-1 text-[11.5px] leading-relaxed text-fg-muted">{doc.body}</p>
          </Link>
        ))}
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-4 rounded-lg border border-line bg-surface p-4 sm:grid-cols-4">
        <div><dt className="text-[10px] uppercase tracking-wide text-fg-faint">{copy.stats.resources}</dt><dd className="mt-1 font-mono text-lg">{CATALOG_STATS.total}</dd></div>
        <div><dt className="text-[10px] uppercase tracking-wide text-fg-faint">{copy.stats.links}</dt><dd className="mt-1 font-mono text-lg">{CATALOG_STATS.linkVerified}</dd></div>
        <div><dt className="text-[10px] uppercase tracking-wide text-fg-faint">{copy.stats.categories}</dt><dd className="mt-1 font-mono text-lg">{CATALOG_STATS.categories}</dd></div>
        <div><dt className="text-[10px] uppercase tracking-wide text-fg-faint">{copy.stats.updated}</dt><dd className="mt-1 font-mono text-[12px]">{CATALOG_STATS.updatedAt}</dd></div>
      </dl>
    </div>
  );
}
