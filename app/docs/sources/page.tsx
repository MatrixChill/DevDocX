import type { Metadata } from "next";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "Fontes, atribuições e licenças",
    description: "De onde vêm os dados do catálogo DevDocX e que licenças se aplicam.",
    kicker: "Documentação · Fontes",
    heading: "De onde vêm os dados.",
    introPre: "A fonte primária de cada ficha é o site ou repositório oficial do próprio produto. Diretórios e listas serviram apenas para ",
    introStrong: "descoberta",
    introPost: ": nomes e URLs, nunca texto.",
    fmhyBodyPre: "O FMHY (",
    fmhyBodyMid: ") foi usado como fonte de descoberta para utilidades gerais. O repositório não declara uma licença de conteúdo aberta, por isso o DevDocX ",
    fmhyBodyStrong: "não reutiliza",
    fmhyBodyPost: " os seus textos, descrições ou estrutura. As descrições das fichas são escritas para este projeto.",
    excluded:
      "Também foram excluídos, por princípio, recursos cujo propósito principal é pirataria, contornar pagamentos, cheats ou distribuição de software não autorizado.",
    other: "Outras fontes de descoberta",
    otherList: [
      "· GitHub, GitLab e Codeberg (repositórios e tópicos).",
      "· awesome lists e diretórios de ferramentas gratuitas, apenas para nomes.",
      "· Documentação oficial de cada produto para licença, preço e comandos.",
      "· MDN, web.dev, W3C WAI e Apple HIG para referências técnicas e de materiais.",
    ],
    licences: "Licenças de terceiros",
    table: {
      content: "Conteúdo",
      licence: "Licença",
      use: "Uso",
    },
    rows: [
      ["Texto do catálogo DevDocX", "CC BY 4.0", "Reutilizável com atribuição"],
      ["Código DevDocX", "MIT", "Uso livre com aviso de copyright"],
      ["MDN Web Docs", "CC BY-SA 2.5", "Citado e ligado, não reproduzido"],
      ["Apple HIG", "Proprietária", "Referência e link"],
      ["Ícones Lucide", "ISC", "Dependência do projeto"],
      ["Fontes (Google Fonts)", "OFL", "Servidas pelo next/font"],
    ],
    structured: "Dados estruturados",
    structuredBody:
      "O catálogo vive em ficheiros TypeScript versionados no repositório, com uma linha por recurso e validação de categoria em tempo de build. Pode ser exportado e auditado por qualquer pessoa sem acesso à aplicação.",
  },
  en: {
    title: "Sources, attributions and licences",
    description: "Where the DevDocX catalogue data comes from and which licences apply.",
    kicker: "Documentation · Sources",
    heading: "Where the data comes from.",
    introPre: "The primary source for each record is the product's own official site or repository. Directories and lists were used only for ",
    introStrong: "discovery",
    introPost: ": names and URLs, never text.",
    fmhyBodyPre: "FMHY (",
    fmhyBodyMid: ") was used as a discovery source for general utilities. The repository does not declare an open content licence, so DevDocX ",
    fmhyBodyStrong: "does not reuse",
    fmhyBodyPost: " its text, descriptions or structure. Every record description is written for this project.",
    excluded:
      "Resources whose main purpose is piracy, bypassing payments, cheats or unauthorised software distribution were also excluded on principle.",
    other: "Other discovery sources",
    otherList: [
      "· GitHub, GitLab and Codeberg (repositories and topics).",
      "· awesome lists and free-tool directories, for names only.",
      "· Each product's official documentation for licence, price and commands.",
      "· MDN, web.dev, W3C WAI and Apple HIG for technical and material references.",
    ],
    licences: "Third-party licences",
    table: {
      content: "Content",
      licence: "Licence",
      use: "Use",
    },
    rows: [
      ["DevDocX catalogue text", "CC BY 4.0", "Reusable with attribution"],
      ["DevDocX code", "MIT", "Free use with copyright notice"],
      ["MDN Web Docs", "CC BY-SA 2.5", "Quoted and linked, not reproduced"],
      ["Apple HIG", "Proprietary", "Reference and link"],
      ["Lucide icons", "ISC", "Project dependency"],
      ["Fonts (Google Fonts)", "OFL", "Served by next/font"],
    ],
    structured: "Structured data",
    structuredBody:
      "The catalogue lives in versioned TypeScript files in the repository, with one row per resource and category validation at build time. Anyone can export and audit it without access to the running app.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function SourcesPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];

  return (
    <div className="mx-auto max-w-[820px] px-5 py-10">
      <p className="kicker">{copy.kicker}</p>
      <h1 className="display mt-2 text-[32px] sm:text-[40px]">{copy.heading}</h1>

      <div className="prose-tight mt-4 text-[13px]">
        <p>
          {copy.introPre}<strong>{copy.introStrong}</strong>{copy.introPost}
        </p>
      </div>

      <h2 className="mt-8 text-[15px] font-semibold">FMHY</h2>
      <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">
        {copy.fmhyBodyPre}
        <a href="https://fmhy.net" target="_blank" rel="noreferrer noopener" className="text-accent hover:underline">fmhy.net</a>,{" "}
        <a href="https://github.com/fmhy/edit" target="_blank" rel="noreferrer noopener" className="text-accent hover:underline">fmhy/edit</a>
        {copy.fmhyBodyMid}<strong>{copy.fmhyBodyStrong}</strong>{copy.fmhyBodyPost}
      </p>
      <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">{copy.excluded}</p>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.other}</h2>
      <ul className="mt-2 space-y-1.5 text-[12.5px] text-fg-muted">
        {copy.otherList.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.licences}</h2>
      <div className="mt-2 overflow-hidden rounded-lg border border-line">
        <table className="w-full text-left text-[11.5px]">
          <thead className="bg-surface-2 text-[10px] uppercase tracking-wide text-fg-faint">
            <tr>
              <th className="px-3 py-2">{copy.table.content}</th>
              <th className="px-3 py-2">{copy.table.licence}</th>
              <th className="px-3 py-2">{copy.table.use}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-fg-muted">
            {copy.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell) => (
                  <td key={cell} className="px-3 py-2">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.structured}</h2>
      <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">{copy.structuredBody}</p>
    </div>
  );
}
