import type { Metadata } from "next";
import { getServerLocale } from "@/lib/locale-server";

const ENTRIES = [
  {
    pt: ["Contas e sincronização", "Favoritos e coleções são locais. Não há login, sync nem coleções públicas partilháveis neste momento."],
    en: ["Accounts and synchronisation", "Favourites and collections are local. There is no login, no sync and no shareable public collection at the moment."],
  },
  {
    pt: ["Privacidade e IA", "Pesquisa, filtros, favoritos, progresso e preferências ficam no browser. O DevDocX não usa analytics nem tracking. Quando envias uma pergunta ao assistente, o texto dessa pergunta (e o contexto mínimo do catálogo) é enviado ao fornecedor de IA configurado no servidor — atualmente a Groq — para gerar a resposta. Sem chave configurada, o assistente não gera resposta e a pesquisa local continua a funcionar."],
    en: ["Privacy and AI", "Search, filters, favourites, progress and preferences stay in the browser. DevDocX uses no analytics or tracking. When you send a question to the assistant, that question text (and the minimal catalogue context) is sent to the AI provider configured on the server — currently Groq — to generate the answer. Without a configured key the assistant returns no generated answer and local search keeps working."],
  },
  {
    pt: ["DevDocX Radar", "Não está implementado. Sem uma fonte de novidades com datas verificáveis, uma página de “tendências” seria conteúdo inventado."],
    en: ["DevDocX Radar", "Not implemented. Without a news source with verifiable dates, a “trending” page would be invented content."],
  },
  {
    pt: ["Instalação automática", "A versão web copia comandos oficiais. Não instala software, e a PWA não tem permissões para isso."],
    en: ["Automatic installation", "The web version copies official commands. It does not install software, and the PWA has no permission to do so."],
  },
  {
    pt: ["Aplicação desktop (Tauri)", "Não implementada. A arquitetura está preparada, mas não há código de shell nativo."],
    en: ["Desktop app (Tauri)", "Not implemented. The architecture is prepared, but there is no native shell code."],
  },
  {
    pt: ["Skills: visualização de SKILL.md", "Não redistribuímos ficheiros de terceiros por razões de licença. Ligamos à fonte oficial e mostramos compatibilidade declarada."],
    en: ["Skills: viewing SKILL.md", "We do not redistribute third-party files for licence reasons. We link to the official source and show declared compatibility."],
  },
  {
    pt: ["Métricas de popularidade", "Não existem. Sem medir downloads ou estrelas de forma consistente, qualquer número seria fabricado."],
    en: ["Popularity metrics", "None. Without consistent download or star measurements, any number would be fabricated."],
  },
  {
    pt: ["Testes end-to-end", "A suite Playwright cobre navegação, idioma, temas, efeitos, vídeo e acessibilidade nos três motores. Fluxos que exigem contas externas ou uma GPU física continuam fora do alcance automatizado."],
    en: ["End-to-end tests", "The Playwright suite covers navigation, language, themes, effects, video and accessibility in three engines. Flows that need external accounts or a physical GPU remain outside automated reach."],
  },
  {
    pt: ["Verificação semântica", "O verificador confirma reachability HTTP. Não confirma que o produto ainda faz o que a descrição diz."],
    en: ["Semantic verification", "The checker confirms HTTP reachability. It does not confirm the product still does what its description says."],
  },
  {
    pt: ["Preços", "Alguns planos mudam sem aviso. Campos não confirmados ficam como “preço desconhecido” em vez de estimativa."],
    en: ["Prices", "Some plans change without notice. Unconfirmed fields stay as “unknown price” instead of an estimate."],
  },
  {
    pt: ["Idioma", "A interface está em português de Portugal e inglês, com traduções revistas e versionadas. Conteúdo de terceiros (nomes de produtos, documentação oficial, README de skills) mantém o idioma original de propósito."],
    en: ["Language", "The interface ships in European Portuguese and English, with reviewed, versioned translations. Third-party content (product names, official documentation, skill READMEs) intentionally keeps its original language."],
  },
  {
    pt: ["Desempenho gráfico", "As medições de WebGL neste ambiente usam renderização por software (SwiftShader). Os números de FPS não representam uma GPU física, e a interface reduz efeitos quando o browser pede movimento reduzido."],
    en: ["Graphics performance", "WebGL measurements in this environment use software rendering (SwiftShader). The FPS figures do not represent a physical GPU, and the interface reduces effects when the browser requests reduced motion."],
  },
] as const;

const COPY = {
  pt: {
    title: "Limitações conhecidas",
    description: "O que o DevDocX ainda não faz, o que não foi testado e o que é deliberadamente omisso.",
    kicker: "Documentação · Limitações",
    heading: "O que ainda não existe.",
    intro: "Esta lista é atualizada à medida que o projeto avança. Preferimos uma limitação declarada a uma funcionalidade simulada.",
    tail: "Encontraste algo incorreto? Abre um issue no repositório ou usa o link de reporte na ficha do recurso.",
  },
  en: {
    title: "Known limitations",
    description: "What DevDocX does not do yet, what has not been tested and what is deliberately omitted.",
    kicker: "Documentation · Limitations",
    heading: "What does not exist yet.",
    intro: "This list is updated as the project moves. We prefer a stated limitation to a simulated feature.",
    tail: "Found something incorrect? Open an issue in the repository or use the report link on the resource record.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function LimitationsPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];

  return (
    <div className="mx-auto max-w-[820px] px-5 py-10">
      <p className="kicker">{copy.kicker}</p>
      <h1 className="display mt-2 text-[32px] sm:text-[40px]">{copy.heading}</h1>
      <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">{copy.intro}</p>

      <ul className="mt-6 space-y-2 text-[12.5px] leading-relaxed text-fg-muted">
        {ENTRIES.map((entry) => {
          const [title, body] = entry[locale];
          return (
            <li key={title} className="rounded-lg border border-line bg-surface p-3">
              <p className="font-medium text-fg">{title}</p>
              <p className="mt-1">{body}</p>
            </li>
          );
        })}
      </ul>

      <p className="mt-8 text-[11.5px] text-fg-faint">{copy.tail}</p>
    </div>
  );
}
