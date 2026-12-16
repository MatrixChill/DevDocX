import type { Metadata } from "next";
import { getServerLocale } from "@/lib/locale-server";

const COPY = {
  pt: {
    title: "Configurar a DevDocX AI",
    description: "Fornecedores suportados, variáveis de ambiente, limites e comportamento sem chave.",
    kicker: "Documentação · IA",
    heading: "Um fornecedor, ou nenhum.",
    intro:
      "O assistente usa Groq como primeira opção (endpoint compatível com a API de chat completions da OpenAI) e aceita qualquer outro fornecedor compatível. Sem chave configurada, a aplicação não finge que tem IA: entra em modo de pesquisa do catálogo.",
    variables: "Variáveis",
    varsNote:
      "As chaves ficam apenas no servidor. Nunca são enviadas ao browser, nunca são registadas em logs e não existem no bundle do cliente.",
    receives: "O que o modelo recebe",
    receivesList: [
      "1. A pergunta do utilizador.",
      "2. Até 8 recursos do catálogo, pré-selecionados pelo servidor com a mesma pesquisa usada na UI.",
      "3. Regras fixas: não inventar URLs, separar preço de licença, admitir ignorância.",
    ],
    tools:
      "O modelo não tem ferramentas com acesso à rede, ao sistema de ficheiros ou a variáveis de ambiente. Não pode escolher que URL abrir. A resposta é transmitida em streaming e pode ser cancelada; o cancelamento aborta também o pedido ao fornecedor.",
    limits: "Limites e falhas",
    limitsList: [
      "· 4 pedidos por 10 minutos e 12 por dia por IP; 2 respostas por minuto e 40 por dia no total.",
      "· O contador global usa Redis partilhado quando configurado; a Vercel WAF e os limites da conta Groq aplicam-se sempre entre instâncias.",
      "· Respostas limitadas a 600 tokens por omissão (máximo configurável: 1200).",
      "· Timeout de 30 s para o fornecedor.",
      "· Erro do fornecedor devolve 502 e a UI cai para pesquisa local, mantendo o catálogo utilizável.",
      "· 429 do fornecedor é propagado com mensagem clara, sem repetição automática; quando o limite diário acaba, a pesquisa local continua.",
      "· Streaming é texto simples: não há HTML injetado nem execução de conteúdo do modelo.",
    ],
    costs: "Custos",
    costsBody:
      "Cada resposta consome tokens do fornecedor escolhido. O plano gratuito da Groq não pede cartão e tem limites fixos por minuto e por dia; o DevDocX não ativa planos pagos nem cobranças automáticas. Com modelos locais (Ollama, LM Studio, vLLM) configurados com um endpoint compatível, o custo marginal é o teu hardware.",
  },
  en: {
    title: "Configure DevDocX AI",
    description: "Supported providers, environment variables, limits and behaviour without a key.",
    kicker: "Documentation · AI",
    heading: "One provider, or none.",
    intro:
      "The assistant uses Groq as its first option (an endpoint compatible with OpenAI's chat completions API) and accepts any other compatible provider. Without a configured key the app does not pretend to have AI: it falls back to catalogue search.",
    variables: "Variables",
    varsNote:
      "Keys stay on the server. They are never sent to the browser, never written to logs and never included in the client bundle.",
    receives: "What the model receives",
    receivesList: [
      "1. The user's question.",
      "2. Up to 8 catalogue resources, preselected by the server with the same search the UI uses.",
      "3. Fixed rules: do not invent URLs, keep price and licence separate, admit ignorance.",
    ],
    tools:
      "The model has no tools with access to the network, the filesystem or environment variables. It cannot choose which URL to open. The answer is streamed and can be cancelled; cancelling also aborts the request to the provider.",
    limits: "Limits and failures",
    limitsList: [
      "· 4 requests per 10 minutes and 12 per day per IP; 2 answers per minute and 40 per day overall.",
      "· The global counter uses shared Redis when configured; the Vercel WAF and the Groq account limits always apply across instances.",
      "· Answers are limited to 600 tokens by default (configurable maximum: 1200).",
      "· 30 s timeout for the provider.",
      "· A provider error returns 502 and the UI falls back to local search, keeping the catalogue usable.",
      "· A 429 from the provider is surfaced with a clear message and no automatic retry; when the daily limit ends, local search keeps working.",
      "· Streaming is plain text: no HTML is injected and model output is never executed.",
    ],
    costs: "Costs",
    costsBody:
      "Each answer consumes tokens from the chosen provider. Groq's free plan needs no card and has fixed per-minute and per-day limits; DevDocX does not enable paid plans or automatic charges. With local models (Ollama, LM Studio, vLLM) behind a compatible endpoint, the marginal cost is your hardware.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function AiDocsPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];

  return (
    <div className="mx-auto max-w-[820px] px-5 py-10">
      <p className="kicker">{copy.kicker}</p>
      <h1 className="display mt-2 text-[32px] sm:text-[40px]">{copy.heading}</h1>
      <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">{copy.intro}</p>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.variables}</h2>
      <pre className="mt-2 overflow-x-auto rounded-lg border border-line bg-surface p-3 font-mono text-[11px] leading-relaxed text-fg-muted">{`# primary option (Groq)
GROQ_API_KEY=...
GROQ_MODEL=openai/gpt-oss-120b
GROQ_FALLBACK_MODEL=openai/gpt-oss-20b
AI_MAX_TOKENS=600
AI_DISABLED=0
TRUST_PROXY=1

# optional shared limiter (Upstash Redis REST, free plan, no card)
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...

# alternative: any OpenAI-compatible endpoint
AI_API_KEY=...
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini

# accepted alias:
OPENAI_API_KEY=...`}</pre>
      <p className="mt-2 text-[11px] text-fg-faint">{copy.varsNote}</p>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.receives}</h2>
      <ol className="mt-2 space-y-1.5 text-[12.5px] text-fg-muted">
        {copy.receivesList.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
      <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">{copy.tools}</p>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.limits}</h2>
      <ul className="mt-2 space-y-1.5 text-[12.5px] text-fg-muted">
        {copy.limitsList.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      <h2 className="mt-8 text-[15px] font-semibold">{copy.costs}</h2>
      <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">{copy.costsBody}</p>
    </div>
  );
}
