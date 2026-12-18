import type { Metadata } from "next";
import { getServerLocale } from "@/lib/locale-server";

const DECISIONS = [
  {
    pt: {
      title: "Catálogo versionado como fonte de verdade",
      choice: "Ficheiros TypeScript versionados, carregados em build.",
      why: "Funciona offline, sem conta, sem base de dados e com diffs revisíveis. Um catálogo de recursos muda pouco e beneficia de revisão por PR.",
      alternative: "Postgres + CMS desde o início. Descartado por custo operacional e por tornar a contribuição mais difícil.",
    },
    en: {
      title: "A versioned catalogue as the source of truth",
      choice: "Versioned TypeScript files, loaded at build time.",
      why: "It works offline, without an account or a database, and every change is reviewable as a diff. A resource catalogue changes slowly and benefits from PR review.",
      alternative: "Postgres + CMS from day one. Rejected for operational cost and because it makes contributing harder.",
    },
  },
  {
    pt: {
      title: "Next.js App Router com server components",
      choice: "Renderização no servidor para páginas de catálogo; client components só onde há interação.",
      why: "Menos JavaScript enviado ao browser e URLs partilháveis para todos os filtros.",
      alternative: "SPA pura. Descartada por SEO, first paint e consumo em mobile.",
    },
    en: {
      title: "Next.js App Router with server components",
      choice: "Server rendering for catalogue pages; client components only where interaction lives.",
      why: "Less JavaScript sent to the browser and shareable URLs for every filter.",
      alternative: "A plain SPA. Rejected for SEO, first paint and mobile cost.",
    },
  },
  {
    pt: {
      title: "URL como estado dos filtros",
      choice: "Filtros e vista vivem em search params.",
      why: "Partilha direta, histórico do browser correto e zero estado escondido.",
      alternative: "Estado global em memória. Descartada porque quebra links partilháveis.",
    },
    en: {
      title: "The URL is the filter state",
      choice: "Filters and view live in search params.",
      why: "Direct sharing, correct browser history and no hidden state.",
      alternative: "Global in-memory state. Rejected because it breaks shared links.",
    },
  },
  {
    pt: {
      title: "Favoritos em localStorage",
      choice: "Sem conta, sem sincronização.",
      why: "O catálogo público não deve exigir registo. O custo é não haver sync entre dispositivos — assumido explicitamente.",
      alternative: "Contas desde o dia um. Adiado até existir uma funcionalidade que o justifique.",
    },
    en: {
      title: "Favourites in localStorage",
      choice: "No account, no synchronisation.",
      why: "A public catalogue should not require signing up. The cost is no cross-device sync — stated explicitly.",
      alternative: "Accounts from day one. Postponed until a feature justifies them.",
    },
  },
  {
    pt: {
      title: "IA com recuperação no servidor",
      choice: "O servidor escolhe os recursos e injeta-os no prompt; o modelo nunca recebe ferramentas com acesso à rede.",
      why: "Elimina SSRF, reduz alucinação de URLs e mantém as chaves fora do browser.",
      alternative: "Tool calling livre com fetch. Descartado pelo risco de exfiltração e de chamadas a endereços internos.",
    },
    en: {
      title: "AI with server-side retrieval",
      choice: "The server selects resources and injects them into the prompt; the model never receives tools with network access.",
      why: "It removes SSRF, reduces URL hallucination and keeps keys out of the browser.",
      alternative: "Free tool calling with fetch. Rejected for exfiltration risk and calls to internal addresses.",
    },
  },
  {
    pt: {
      title: "Sem Tailwind config, tokens em CSS",
      choice: "Tailwind v4 com @theme e variáveis CSS para três temas.",
      why: "Menos configuração, temas trocáveis em runtime e um único lugar para contraste e cor.",
      alternative: "styled-components ou CSS-in-JS. Descartado por custo de runtime.",
    },
    en: {
      title: "No Tailwind config; tokens in CSS",
      choice: "Tailwind v4 with @theme and CSS variables for three themes.",
      why: "Less configuration, themes switchable at runtime and a single place for contrast and colour.",
      alternative: "styled-components or CSS-in-JS. Rejected for runtime cost.",
    },
  },
  {
    pt: {
      title: "Verificação de links como script",
      choice: "Script Node com concorrência limitada; resultados alimentam o estado da ficha.",
      why: "Reprodutível em CI, sem serviço externo e com relatório versionado.",
      alternative: "Serviço de monitorização pago. Desnecessário nesta escala.",
    },
    en: {
      title: "Link checking as a script",
      choice: "A Node script with bounded concurrency; results feed each record's state.",
      why: "Reproducible in CI, with no external service and a versioned report.",
      alternative: "A paid monitoring service. Unnecessary at this scale.",
    },
  },
];

const LAYERS = {
  pt: `app/           rotas, metadata, API routes
components/    UI e shell (client só onde necessário)
lib/data/      catálogo (uma linha por recurso)
lib/catalog.ts normalização, índices, relações
lib/search.ts  scoring textual e filtros
lib/styles.ts  conteúdo do Design Explorer
scripts/       descoberta, verificação, estatísticas`,
  en: `app/           routes, metadata, API routes
components/    UI and shell (client only where needed)
lib/data/      catalogue (one row per resource)
lib/catalog.ts normalisation, indexes, relations
lib/search.ts  text scoring and filters
lib/styles.ts  Design Explorer content
scripts/       discovery, verification, statistics`,
};

const COPY = {
  pt: {
    title: "Arquitetura e decisões técnicas",
    description: "Stack, decisões, alternativas consideradas e limites operacionais do DevDocX.",
    kicker: "Documentação · Arquitetura",
    heading: "Decisões, não modas.",
    intro:
      "Stack: Next.js 16, React 19, TypeScript estrito, Tailwind CSS 4, Zod, Vitest. Sem base de dados obrigatória e sem dependências pagas para o catálogo funcionar.",
    labels: { choice: "Escolha", why: "Porquê", alternative: "Alternativa" },
    layers: "Camadas",
    limits: "Limites operacionais",
    limitsList: [
      "· O limite da IA usa Upstash partilhado em produção e falha fechado para a pesquisa local se a quota não puder ser confirmada; em desenvolvimento local sem Upstash usa memória por instância.",
      "· Não há base de dados de utilizadores; logo, não há autorização multi-tenant a testar.",
      "· A PWA serve cache do shell; o catálogo é estático e funciona offline depois da primeira visita.",
      "· Tauri fica preparado como evolução, não implementado.",
    ],
  },
  en: {
    title: "Architecture and technical decisions",
    description: "Stack, decisions, alternatives considered and operating limits of DevDocX.",
    kicker: "Documentation · Architecture",
    heading: "Decisions, not fashions.",
    intro:
      "Stack: Next.js 16, React 19, strict TypeScript, Tailwind CSS 4, Zod, Vitest. No mandatory database and no paid dependency required for the catalogue to work.",
    labels: { choice: "Choice", why: "Why", alternative: "Alternative" },
    layers: "Layers",
    limits: "Operating limits",
    limitsList: [
      "· The AI limit uses shared Upstash in production and fails closed to local search when the quota cannot be confirmed; local development without Upstash uses per-instance memory.",
      "· There is no user database, so there is no multi-tenant authorisation to test.",
      "· The PWA caches the shell; the catalogue is static and works offline after the first visit.",
      "· Tauri is prepared as a future step, not implemented.",
    ],
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function ArchitecturePage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];

  return (
    <div className="mx-auto max-w-[820px] px-5 py-10">
      <p className="kicker">{copy.kicker}</p>
      <h1 className="display mt-2 text-[32px] sm:text-[40px]">{copy.heading}</h1>
      <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">{copy.intro}</p>

      <div className="mt-8 space-y-3">
        {DECISIONS.map((decision) => {
          const d = decision[locale];
          return (
            <section key={d.title} className="rounded-lg border border-line bg-surface p-4">
              <h2 className="text-[13.5px] font-semibold">{d.title}</h2>
              <dl className="mt-2 space-y-1.5 text-[12px] leading-relaxed">
                <div className="flex gap-2"><dt className="w-24 shrink-0 text-fg-faint">{copy.labels.choice}</dt><dd className="text-fg-muted">{d.choice}</dd></div>
                <div className="flex gap-2"><dt className="w-24 shrink-0 text-fg-faint">{copy.labels.why}</dt><dd className="text-fg-muted">{d.why}</dd></div>
                <div className="flex gap-2"><dt className="w-24 shrink-0 text-fg-faint">{copy.labels.alternative}</dt><dd className="text-fg-muted">{d.alternative}</dd></div>
              </dl>
            </section>
          );
        })}
      </div>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.layers}</h2>
      <pre className="mt-2 overflow-x-auto rounded-lg border border-line bg-surface p-3 font-mono text-[12px] leading-relaxed text-fg-muted">{LAYERS[locale]}</pre>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.limits}</h2>
      <ul className="mt-2 space-y-1.5 text-[12.5px] text-fg-muted">
        {copy.limitsList.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}
