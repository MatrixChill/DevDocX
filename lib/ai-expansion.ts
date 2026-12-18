import type { Bilingual } from "@/lib/ai-security";
import type { AiDemoId } from "@/lib/ai-demos";

/**
 * Curated AI profiles for the researched platforms.
 *
 * Every profile gives a beginner explanation, examples, requirements, price,
 * free-tier limits, card requirement, an interactive local demo and related
 * catalogue entries. Facts were checked on the official sites on 2026-12-17;
 * the UI always tells the reader to confirm current values at the source.
 */
export type AiCardRequirement = "no" | "paid-only" | "varies" | "unknown";

export type AiProfile = {
  slug: string;
  beginner: Bilingual;
  examples: Bilingual[];
  requirements: Bilingual;
  pricing: Bilingual;
  freeTier: Bilingual;
  card: AiCardRequirement;
  cardNote: Bilingual;
  demo: AiDemoId;
  demoHint: Bilingual;
  alternatives: string[];
  logoNote?: Bilingual;
  safetyNote?: Bilingual;
  verifiedAt: string;
  sources: string[];
};

export const AI_PROFILES: Record<string, AiProfile> = {
  openrouter: {
    slug: "openrouter",
    beginner: {
      pt: "Uma única conta e chave de API para chamar muitos modelos. Alguns modelos têm uma variante gratuita para experimentar; os restantes pagam-se por consumo.",
      en: "One account and API key to call many models. Some models have a free variant for experiments; the rest are billed by usage.",
    },
    examples: [
      {
        pt: "Testar o mesmo prompt em dois modelos e comparar respostas, latência e custo.",
        en: "Test the same prompt on two models and compare answers, latency and cost.",
      },
      {
        pt: "Usar modelos :free em protótipos pessoais, respeitando 20 pedidos/minuto e 50/dia.",
        en: "Use :free models in personal prototypes, respecting 20 requests/minute and 50/day.",
      },
      {
        pt: "Ligar o teu próprio fornecedor (BYOK) e manter uma só camada de acesso.",
        en: "Connect your own provider (BYOK) and keep a single access layer.",
      },
    ],
    requirements: {
      pt: "Web e chave de API; conta necessária para obter a chave. Limites, disponibilidade e política de dados variam por modelo e fornecedor.",
      en: "Web and an API key; an account is needed to get the key. Limits, availability and data policy vary per model and provider.",
    },
    pricing: {
      pt: "Free: 0 €, com 25+ modelos gratuitos e 4 fornecedores. Standard pay-as-you-go: preço de lista do fornecedor + 5,5% na compra de créditos; Business 8%; Enterprise sob medida.",
      en: "Free: €0, with 25+ free models and 4 providers. Standard pay-as-you-go: provider list price + 5.5% when buying credits; Business 8%; Enterprise custom.",
    },
    freeTier: {
      pt: "20 pedidos/minuto e 50/dia no plano Free; sobe para 1000/dia depois de comprar pelo menos US$ 10 em créditos. Tentativas falhadas contam para o limite diário.",
      en: "20 requests/minute and 50/day on the Free plan; rises to 1,000/day after buying at least $10 in credits. Failed attempts count towards the daily cap.",
    },
    card: "paid-only",
    cardNote: {
      pt: "O plano Free não tem opções de pagamento. Créditos pagos aceitam cartão, AliPay ou crypto (USDC).",
      en: "The Free plan has no payment options. Paid credits accept cards, AliPay or crypto (USDC).",
    },
    demo: "api-radar",
    demoHint: {
      pt: "Compara o plano gratuito com os outros fornecedores no radar de APIs do API Hub.",
      en: "Compare the free plan with other providers in the API Hub radar.",
    },
    alternatives: ["gambiarraapi", "groq", "hugging-face"],
    logoNote: {
      pt: "Logótipo local do catálogo (SVG Logos, CC0); a marca pertence ao titular.",
      en: "Local catalogue logo (SVG Logos, CC0); the mark belongs to its owner.",
    },
    verifiedAt: "2026-12-17",
    sources: ["https://openrouter.ai/pricing", "https://openrouter.ai/docs/api-reference/limits"],
  },
  "hugging-face": {
    slug: "hugging-face",
    beginner: {
      pt: "O Hub onde a comunidade publica modelos, datasets e demos (Spaces). Podes pesquisar e descarregar recursos, alojar os teus e chamar modelos por Inference Providers.",
      en: "The Hub where the community publishes models, datasets and demos (Spaces). You can browse and download resources, host your own and call models through Inference Providers.",
    },
    examples: [
      {
        pt: "Descarregar um modelo aberto e corrê-lo localmente com Ollama ou LM Studio.",
        en: "Download an open model and run it locally with Ollama or LM Studio.",
      },
      {
        pt: "Publicar um Space com uma demo Gradio e testar a API de inferência.",
        en: "Publish a Gradio demo Space and try the inference API.",
      },
      {
        pt: "Consultar a licença de um dataset antes de o usar num projeto.",
        en: "Check a dataset's licence before using it in a project.",
      },
    ],
    requirements: {
      pt: "Conta gratuita e browser; Git para repositórios; bibliotecas oficiais em Python e JavaScript. Para modelos locais, hardware próprio ou Spaces com GPU.",
      en: "Free account and browser; Git for repositories; official Python and JavaScript libraries. For local models, your own hardware or GPU Spaces.",
    },
    pricing: {
      pt: "Conta gratuita; PRO US$ 9/mês; Team US$ 20/utilizador/mês; Enterprise US$ 500/utilizador/mês (ou sob medida). Armazenamento público US$ 12/TB/mês e privado US$ 18/TB/mês; hardware e inferência por consumo.",
      en: "Free account; PRO $9/month; Team $20/user/month; Enterprise $500/user/month (or custom). Public storage $12/TB/month and private $18/TB/month; hardware and inference billed by usage.",
    },
    freeTier: {
      pt: "Repositórios públicos, CPU Basic e ZeroGPU com quotas gratuitas. Inference Providers não inclui créditos mensais no plano gratuito: é preciso comprar créditos ou passar a PRO, que inclui US$ 2/mês.",
      en: "Public repositories, CPU Basic and ZeroGPU with free quotas. Inference Providers includes no monthly credits on the free plan: buy credits or upgrade to PRO, which includes $2/month.",
    },
    card: "paid-only",
    cardNote: {
      pt: "Sem cartão para criar conta e usar repositórios públicos; créditos, PRO, Team, hardware e planos pagos exigem pagamento.",
      en: "No card to create an account and use public repositories; credits, PRO, Team, hardware and paid plans require payment.",
    },
    demo: "api-radar",
    demoHint: {
      pt: "Vê como o Hub e os Inference Providers aparecem no radar de APIs, com o cartão indicado.",
      en: "See how the Hub and Inference Providers appear in the API radar, with the card requirement shown.",
    },
    alternatives: ["openrouter", "ollama", "gambiarraapi"],
    verifiedAt: "2026-12-17",
    sources: ["https://huggingface.co/pricing", "https://huggingface.co/docs/inference-providers/pricing"],
  },
  ollama: {
    slug: "ollama",
    beginner: {
      pt: "Programa que descarrega e corre modelos abertos no teu computador e expõe uma API local. Os dados ficam na tua máquina; a nuvem é um serviço separado e opcional.",
      en: "A program that downloads and runs open models on your computer and exposes a local API. Data stays on your machine; the cloud is a separate, optional service.",
    },
    examples: [
      {
        pt: "Correr um modelo local e testar a API em http://localhost:11434/api/chat.",
        en: "Run a local model and test the API at http://localhost:11434/api/chat.",
      },
      {
        pt: "Ligar o Ollama a agentes de código compatíveis ou ao Open WebUI.",
        en: "Connect Ollama to compatible coding agents or Open WebUI.",
      },
      {
        pt: "Usar a nuvem pay-as-you-go apenas quando o hardware local não chega.",
        en: "Use pay-as-you-go cloud only when local hardware is not enough.",
      },
    ],
    requirements: {
      pt: "Windows, macOS, Linux ou Docker; RAM/VRAM suficiente para o modelo. A API local usa por omissão a porta 11434. A nuvem exige conta.",
      en: "Windows, macOS, Linux or Docker; enough RAM/VRAM for the model. The local API defaults to port 11434. Cloud use needs an account.",
    },
    pricing: {
      pt: "Software local gratuito e ilimitado (MIT). Nuvem pay-as-you-go por tokens, sem taxa de serviço; Pro US$ 20/mês, Max US$ 100/mês, Team US$ 500/mês e Enterprise sob medida.",
      en: "Local software is free and unlimited (MIT). Cloud is pay-as-you-go per token with no service fee; Pro $20/month, Max $100/month, Team $500/month and Enterprise custom.",
    },
    freeTier: {
      pt: "Correr modelos no teu hardware é sempre ilimitado. Na nuvem, o pay-as-you-go não tem subscrição e permite 3 pedidos concorrentes; Pro e Max têm limites de concorrência e créditos mensais próprios.",
      en: "Running models on your hardware is always unlimited. In the cloud, pay-as-you-go has no subscription and allows 3 concurrent requests; Pro and Max have their own concurrency limits and monthly credits.",
    },
    card: "paid-only",
    cardNote: {
      pt: "Sem cartão para correr modelos localmente; planos pagos e créditos de nuvem exigem pagamento.",
      en: "No card to run models locally; paid plans and cloud credits require payment.",
    },
    demo: "local-fit",
    demoHint: {
      pt: "Usa o estimador de encaixe para ver se o modelo cabe na tua RAM ou VRAM antes de o descarregares.",
      en: "Use the fit estimator to see whether the model fits your RAM or VRAM before downloading it.",
    },
    alternatives: ["lm-studio", "llama-cpp", "jan"],
    verifiedAt: "2026-12-17",
    sources: ["https://ollama.com/pricing", "https://github.com/ollama/ollama"],
  },
  "lm-studio": {
    slug: "lm-studio",
    beginner: {
      pt: "Aplicação desktop para descarregar e conversar com modelos locais sem terminal, com servidor local opcional compatível com OpenAI. O plano Free chega para uso local.",
      en: "A desktop app to download and chat with local models without a terminal, with an optional OpenAI-compatible local server. The Free plan is enough for local use.",
    },
    examples: [
      {
        pt: "Experimentar um modelo quantizado e comparar respostas com outro modelo local.",
        en: "Try a quantised model and compare answers with another local model.",
      },
      {
        pt: "Ativar o servidor local e ligar uma extensão de editor ou um agente.",
        en: "Enable the local server and connect an editor extension or agent.",
      },
      {
        pt: "Usar a transcrição offline e o Bionic Agent incluídos no plano Free.",
        en: "Use offline transcription and the Bionic Agent included in the Free plan.",
      },
    ],
    requirements: {
      pt: "Windows, macOS ou Linux; RAM/VRAM adequada ao modelo; sem conta obrigatória para uso local. Os planos de nuvem e o LM Link exigem conta.",
      en: "Windows, macOS or Linux; RAM/VRAM suited to the model; no account required for local use. Cloud plans and LM Link require an account.",
    },
    pricing: {
      pt: "Free: US$ 0, com modelos locais e Bionic Agent. Bionic+ US$ 20/mês e Pro US$ 100/mês acrescentam modelos alojados nos EUA, pesquisa web e limites maiores; organizações têm planos próprios.",
      en: "Free: $0, with local models and Bionic Agent. Bionic+ $20/month and Pro $100/month add US-hosted models, web search and higher limits; organisations have their own plans.",
    },
    freeTier: {
      pt: "Modelos locais com llama.cpp e MLX, Bionic Agent, transcrição offline, LM Link até 5 dispositivos e pesquisa web limitada.",
      en: "Local models with llama.cpp and MLX, Bionic Agent, offline transcription, LM Link for up to 5 devices and limited web search.",
    },
    card: "paid-only",
    cardNote: {
      pt: "Sem cartão no plano Free e no uso local; Bionic+ e Pro exigem pagamento.",
      en: "No card on the Free plan and local use; Bionic+ and Pro require payment.",
    },
    demo: "local-fit",
    demoHint: {
      pt: "Calcula a memória estimada antes de escolher o modelo e a quantização no LM Studio.",
      en: "Estimate memory before choosing the model and quantisation in LM Studio.",
    },
    alternatives: ["ollama", "jan", "gpt4all"],
    verifiedAt: "2026-12-17",
    sources: ["https://lmstudio.ai/pricing", "https://lmstudio.ai/docs"],
  },
  "prompt-engineering-guide": {
    slug: "prompt-engineering-guide",
    beginner: {
      pt: "Guia aberto, em formato de site e repositório, que explica prompting desde o básico até RAG, agentes, riscos e prompting adversarial, com papers e cadernos.",
      en: "An open guide, as a site and repository, explaining prompting from basics to RAG, agents, risks and adversarial prompting, with papers and notebooks.",
    },
    examples: [
      {
        pt: "Estudar a diferença entre zero-shot, few-shot e prompting por cadeia de pensamento.",
        en: "Study the difference between zero-shot, few-shot and chain-of-thought prompting.",
      },
      {
        pt: "Consultar a secção de riscos e prompting adversarial antes de desenhar um assistente.",
        en: "Read the risks and adversarial prompting section before designing an assistant.",
      },
      {
        pt: "Usar os cadernos e papers como base de estudo, citando o projeto.",
        en: "Use the notebooks and papers as study material, citing the project.",
      },
    ],
    requirements: {
      pt: "Browser para o guia; Node 18+ e pnpm apenas para correr o site localmente. O repositório está em inglês e tem traduções comunitárias.",
      en: "A browser for the guide; Node 18+ and pnpm only to run the site locally. The repository is in English with community translations.",
    },
    pricing: {
      pt: "Gratuito e open source (MIT). Os cursos e serviços da DAIR.AI Academy são opcionais e pagos.",
      en: "Free and open source (MIT). DAIR.AI Academy courses and services are optional and paid.",
    },
    freeTier: {
      pt: "Acesso completo ao guia, repositório, papers, cadernos e traduções comunitárias, sem conta nem cartão.",
      en: "Full access to the guide, repository, papers, notebooks and community translations, with no account or card.",
    },
    card: "no",
    cardNote: {
      pt: "Sem pagamento para aceder ao guia ou ao repositório; cursos opcionais têm preço próprio.",
      en: "No payment to access the guide or repository; optional courses have their own price.",
    },
    demo: "prompt-workbench",
    demoHint: {
      pt: "Aplica uma técnica do guia no Prompt Workbench e vê a checklist de qualidade do prompt.",
      en: "Apply a technique from the guide in the Prompt Workbench and check the prompt quality checklist.",
    },
    alternatives: ["anthropic-prompt-library", "awesome-chatgpt-prompts", "fabric"],
    logoNote: {
      pt: "Técnica/guia sem marca em conjunto aberto licenciado; o catálogo mostra um monograma, não um logótipo inventado.",
      en: "A guide/technique with no mark in an open licensed set; the catalogue shows a monogram, not an invented logo.",
    },
    verifiedAt: "2026-12-17",
    sources: ["https://www.promptingguide.ai/", "https://github.com/dair-ai/Prompt-Engineering-Guide"],
  },
  promptfoo: {
    slug: "promptfoo",
    beginner: {
      pt: "Ferramenta de linha de comandos e biblioteca para testar prompts e aplicações LLM como se fossem código: defines casos, asserções e providers, e vês o que falha. Também faz red teaming e testa servidores MCP.",
      en: "A command-line tool and library to test prompts and LLM applications like code: define cases, assertions and providers, and see what fails. It also does red teaming and tests MCP servers.",
    },
    examples: [
      {
        pt: "Comparar dois prompts ou dois modelos no mesmo conjunto de testes versionado.",
        en: "Compare two prompts or two models on the same versioned test set.",
      },
      {
        pt: "Correr `promptfoo eval` e `promptfoo view` localmente antes de um commit.",
        en: "Run `promptfoo eval` and `promptfoo view` locally before a commit.",
      },
      {
        pt: "Gerar um relatório de red teaming com casos de injeção, fugas de dados e uso de ferramentas.",
        en: "Generate a red-team report with injection, data-leak and tool-use cases.",
      },
    ],
    requirements: {
      pt: "Node.js com npm/npx (ou Python/Homebrew); CI/CD opcional; chaves dos fornecedores que escolheres. Existem integrações com OpenAI, Anthropic, Ollama e outros.",
      en: "Node.js with npm/npx (or Python/Homebrew); optional CI/CD; keys for whichever providers you choose. Integrations include OpenAI, Anthropic, Ollama and others.",
    },
    pricing: {
      pt: "Community gratuito para sempre (MIT), executado localmente ou self-hosted. Enterprise e On-Premise têm preço personalizado e funcionalidades de equipa, monitorização e SSO.",
      en: "Community free forever (MIT), run locally or self-hosted. Enterprise and On-Premise are custom-priced with team, monitoring and SSO features.",
    },
    freeTier: {
      pt: "Todas as avaliações, fornecedores e integrações; red teaming até 10 000 probes/mês; suporte comunitário; sem cartão para a versão local.",
      en: "All evaluations, providers and integrations; red teaming up to 10,000 probes/month; community support; no card for the local version.",
    },
    card: "no",
    cardNote: {
      pt: "Sem cartão para o Community local/self-hosted. Enterprise e On-Premise são contratados por orçamento.",
      en: "No card for the local/self-hosted Community tool. Enterprise and On-Premise are arranged through a quote.",
    },
    demo: "eval-planner",
    demoHint: {
      pt: "Gera um plano de testes e um esboço YAML a partir dos riscos OWASP 2026 no planeador de avaliação.",
      en: "Generate a test plan and YAML sketch from the OWASP 2026 risks in the evaluation planner.",
    },
    alternatives: ["ragas", "deepeval", "owasp-genai-security-project"],
    logoNote: {
      pt: "Sem marca em Simple Icons nem em SVG Logos; o catálogo usa um monograma e não apresenta um logótipo não oficial.",
      en: "No mark in Simple Icons or SVG Logos; the catalogue uses a monogram and does not present an unofficial logo.",
    },
    verifiedAt: "2026-12-17",
    sources: [
      "https://www.promptfoo.dev/pricing",
      "https://www.promptfoo.dev/",
      "https://github.com/promptfoo/promptfoo",
    ],
  },
  gambiarraapi: {
    slug: "gambiarraapi",
    beginner: {
      pt: "Um catálogo independente, em português do Brasil, que reúne serviços de IA com alguma forma de acesso gratuito. Serve para descobrir por onde começar, não para fornecer chaves nem créditos.",
      en: "An independent Portuguese-language directory of AI services with some form of free access. It helps you find where to start; it does not provide keys or credits.",
    },
    examples: [
      {
        pt: "Filtrar serviços por modalidade (Dinheiro, Créditos ou Free Plan) antes de criar contas.",
        en: "Filter services by benefit type (money, credits or free plan) before creating accounts.",
      },
      {
        pt: "Confirmar a data de atualização e abrir a página oficial de cada API antes de confiar num limite.",
        en: "Check the update date and open each API's official page before relying on a limit.",
      },
      {
        pt: "Usar a distinção entre saldo em dinheiro e créditos internos para não comparar valores incompatíveis.",
        en: "Use the distinction between cash balance and internal credits to avoid comparing incompatible values.",
      },
    ],
    requirements: {
      pt: "Apenas navegador. O catálogo está em português do Brasil. Não fornece APIs, chaves ou créditos: cada serviço externo tem contrato, limites, termos e requisitos próprios.",
      en: "Browser only. The catalogue is in Brazilian Portuguese. It does not provide APIs, keys or credits: every external service has its own contract, limits, terms and requirements.",
    },
    pricing: {
      pt: "Gratuito para consultar; o projeto não vende APIs nem intermedeia acesso ou créditos.",
      en: "Free to browse; the project does not sell APIs or intermediate access or credits.",
    },
    freeTier: {
      pt: "48 serviços e 459 modelos listados em 17/12/2026, com filtros por modalidade, categoria, modelo, velocidade, dificuldade e tutorial. Cada ficha indica a data de atualização; valores e limites mudam com frequência.",
      en: "48 services and 459 models listed on 17/12/2026, filterable by benefit type, category, model, speed, difficulty and tutorial. Each entry shows its update date; values and limits change often.",
    },
    card: "no",
    cardNote: {
      pt: "Sem cadastro nem cartão para navegar no catálogo; cada API externa pode exigir conta, cartão ou verificação própria.",
      en: "No sign-up or card to browse the catalogue; each external API may require its own account, card or verification.",
    },
    demo: "api-radar",
    demoHint: {
      pt: "Compara o teu próprio radar de APIs locais, com modalidade, chave e cartão, e abre o catálogo GambiarraAPI como fonte externa.",
      en: "Compare your own local API radar, with access type, key and card, and open GambiarraAPI as an external source.",
    },
    alternatives: ["openrouter", "hugging-face", "groq"],
    logoNote: {
      pt: "Sem marca em conjunto aberto licenciado; o catálogo mostra um monograma e não inventa um logótipo oficial.",
      en: "No mark in an open licensed set; the catalogue shows a monogram and does not invent an official logo.",
    },
    safetyNote: {
      pt: "A área «Jailbreaks» do site publica prompts operacionais dirigidos a modelos reais. O DevDocX não a reproduz, não a recomenda e explica apenas classificação e defesa com dados fictícios em /security/ai.",
      en: "The site's 'Jailbreaks' area publishes operational prompts aimed at real models. DevDocX does not reproduce or recommend it and only explains classification and defence with fictional data at /security/ai.",
    },
    verifiedAt: "2026-12-17",
    sources: ["https://gambiarraapi.cloud/faq", "https://gambiarraapi.cloud/apis"],
  },
  "gambiarra-llm-club": {
    slug: "gambiarra-llm-club",
    beginner: {
      pt: "Clube comunitário brasileiro para quem gosta de correr LLMs localmente, inspirado no Homebrew Computer Club. Valoriza criatividade e engenho com hardware modesto, desafios criativos e encontros presenciais no Recife.",
      en: "A Brazilian community club for people who run local LLMs, inspired by the Homebrew Computer Club. It values creativity and ingenuity on modest hardware, with creative challenges and in-person meetings in Recife.",
    },
    examples: [
      {
        pt: "Participar em desafios como Bot-a-Bot, Tradução Infinita ou Batalha de Gambiarras.",
        en: "Join challenges such as Bot-a-Bot, Infinite Translation or the Contraption Battle.",
      },
      {
        pt: "Levar o teu setup e modelo local a um encontro para trocar configurações e prompts.",
        en: "Bring your setup and local model to a meeting to swap configurations and prompts.",
      },
      {
        pt: "Estudar os relatórios dos encontros e a arena open source para organizar uma sessão na tua comunidade.",
        en: "Read the meeting reports and the open-source arena to organise a session in your community.",
      },
    ],
    requirements: {
      pt: "Qualquer hardware, curiosidade e espírito maker. Os encontros divulgados são presenciais no Porto Digital, Recife, com inscrição própria; o site está em português do Brasil.",
      en: "Any hardware, curiosity and a maker spirit. Listed meetings take place in person at Porto Digital, Recife, with separate registration; the site is in Brazilian Portuguese.",
    },
    pricing: {
      pt: "Acesso comunitário gratuito; não há subscrição declarada. Os encontros presenciais têm inscrição à parte no Sympla e podem ter condições próprias.",
      en: "Community access is free; no subscription is declared. In-person meetings have separate registration on Sympla and may have their own terms.",
    },
    freeTier: {
      pt: "Site, manifesto, desafios, relatórios e troca de conhecimento. O repositório do site não declara licença própria; a plataforma Gambiarra Arena é MIT.",
      en: "Site, manifesto, challenges, reports and knowledge sharing. The website repository declares no licence of its own; the Gambiarra Arena platform is MIT.",
    },
    card: "unknown",
    cardNote: {
      pt: "Sem cartão indicado para o site; as inscrições nos encontros dependem do Sympla e podem exigir conta ou pagamento — confirma no evento.",
      en: "No card is indicated for the site; meeting registration depends on Sympla and may require an account or payment — check the event.",
    },
    demo: "arena-vote",
    demoHint: {
      pt: "Experimenta uma votação cega com respostas sintéticas, inspirada nas competições criativas do clube.",
      en: "Try blind voting with synthetic answers, inspired by the club's creative competitions.",
    },
    alternatives: ["gambiarra-arena", "ollama", "lm-studio"],
    logoNote: {
      pt: "Sem marca em conjunto aberto licenciado; o catálogo usa um monograma próprio.",
      en: "No mark in an open licensed set; the catalogue uses its own monogram.",
    },
    verifiedAt: "2026-12-17",
    sources: ["https://gambiarra.club/llms.txt", "https://gambiarra.club/", "https://github.com/filipecalegario/gambiarra-llm-club-website"],
  },
  "gambiarra-arena": {
    slug: "gambiarra-arena",
    beginner: {
      pt: "Plataforma open source para organizar competições ao vivo em rede local com LLMs a correr nos computadores dos participantes. Tem telão, streaming de tokens, votação do público por QR code e placar.",
      en: "An open-source platform to run live local-network competitions with LLMs running on participants' computers. It has a big screen, token streaming, audience voting by QR code and a scoreboard.",
    },
    examples: [
      {
        pt: "Arrancar tudo com `docker compose up` e abrir a arena em localhost:5173.",
        en: "Start everything with `docker compose up` and open the arena at localhost:5173.",
      },
      {
        pt: "Ligar clientes com runners Ollama ou LM Studio e um cliente mock para testar a sessão.",
        en: "Connect clients with Ollama or LM Studio runners and a mock client to rehearse the session.",
      },
      {
        pt: "Exportar resultados e conduzir a cerimónia de premiação do último lugar ao primeiro.",
        en: "Export results and run the award ceremony from last place to first.",
      },
    ],
    requirements: {
      pt: "Docker e Docker Compose, ou Node.js 20+ e pnpm 8+; porta 3000 no servidor e 5173 no telão; Ollama ou LM Studio são opcionais. A documentação cobre rate limiting em LAN.",
      en: "Docker and Docker Compose, or Node.js 20+ and pnpm 8+; port 3000 on the server and 5173 on the big screen; Ollama or LM Studio are optional. Docs cover LAN rate limiting.",
    },
    pricing: {
      pt: "Gratuito e open source (MIT). Não existem planos pagos nem serviços obrigatórios.",
      en: "Free and open source (MIT). There are no paid plans or mandatory services.",
    },
    freeTier: {
      pt: "Todo o código e funcionalidades, incluindo backend Node.js/TypeScript e alternativo em Python/FastAPI. Custos apenas de hardware local; Ollama/LM Studio opcionais.",
      en: "All code and features, including the Node.js/TypeScript backend and a Python/FastAPI alternative. Only local hardware costs; Ollama/LM Studio optional.",
    },
    card: "no",
    cardNote: {
      pt: "Sem cartão nem conta: é software local. Serviços externos não são necessários.",
      en: "No card or account: it is local software. External services are not required.",
    },
    demo: "arena-vote",
    demoHint: {
      pt: "Experimenta o fluxo de votação cega e revelação de resultados com respostas sintéticas.",
      en: "Try the blind-voting and results-reveal flow with synthetic answers.",
    },
    alternatives: ["gambiarra-llm-club", "ollama", "lm-studio"],
    logoNote: {
      pt: "Sem marca em conjunto aberto licenciado; o catálogo usa um monograma próprio.",
      en: "No mark in an open licensed set; the catalogue uses its own monogram.",
    },
    verifiedAt: "2026-12-17",
    sources: ["https://github.com/gambiarraclub/gambiarra-arena"],
  },
  "owasp-genai-security-project": {
    slug: "owasp-genai-security-project",
    beginner: {
      pt: "Projeto aberto da OWASP que explica os riscos de segurança de aplicações com IA generativa e como os mitigar. O Top 10 para aplicações LLM 2026 é o ponto de partida mais direto.",
      en: "An open OWASP project explaining security risks in generative-AI applications and how to mitigate them. The 2026 Top 10 for LLM Applications is the most direct starting point.",
    },
    examples: [
      {
        pt: "Mapear um assistente contra o Top 10 2026 antes de o colocar em produção.",
        en: "Map an assistant against the 2026 Top 10 before putting it into production.",
      },
      {
        pt: "Usar as orientações de agentes e o Agent Control Standard para limitar permissões e ações.",
        en: "Use the agent guidance and the Agent Control Standard to limit permissions and actions.",
      },
      {
        pt: "Combinar o Top 10 com red teaming em Promptfoo e com o laboratório local do DevDocX.",
        en: "Combine the Top 10 with Promptfoo red teaming and DevDocX's local lab.",
      },
    ],
    requirements: {
      pt: "Browser; conhecimento básico de arquitetura de aplicações e LLM. O material oficial está em inglês; o DevDocX resume em português europeu e pratica com dados fictícios.",
      en: "A browser; basic application architecture and LLM concepts. Official material is in English; DevDocX summarises it in European Portuguese and practises with fictional data.",
    },
    pricing: {
      pt: "Gratuito e aberto. O conteúdo do site está sob CC BY-SA 4.0, salvo indicação em contrário.",
      en: "Free and open. Site content is under CC BY-SA 4.0 unless stated otherwise.",
    },
    freeTier: {
      pt: "Top 10 para aplicações LLM 2026, Securing Agentic Applications V2, Agent Control Standard, iniciativas de red teaming, governança, privacidade e dados; sem conta nem cartão.",
      en: "2026 Top 10 for LLM Applications, Securing Agentic Applications V2, the Agent Control Standard, and red-teaming, governance, privacy and data initiatives; no account or card.",
    },
    card: "no",
    cardNote: {
      pt: "Sem pagamento, conta ou cartão para consultar e descarregar os guias.",
      en: "No payment, account or card to read and download the guides.",
    },
    demo: "injection-sim",
    demoHint: {
      pt: "Abre o simulador local de prompt injection com cenários fictícios e defesas em camadas.",
      en: "Open the local prompt injection simulator with fictional scenarios and layered defences.",
    },
    alternatives: ["promptfoo", "ragas", "prompt-engineering-guide"],
    safetyNote: {
      pt: "Uso educativo e defensivo. O laboratório do DevDocX não contém payloads operacionais para serviços reais e usa apenas um segredo e domínios fictícios.",
      en: "Educational and defensive use. The DevDocX lab contains no operational payloads for real services and uses only a fictional secret and reserved domains.",
    },
    logoNote: {
      pt: "Ícone OWASP obtido de Simple Icons (CC0) e guardado localmente; a marca pertence à OWASP Foundation.",
      en: "OWASP icon from Simple Icons (CC0), stored locally; the mark belongs to the OWASP Foundation.",
    },
    verifiedAt: "2026-12-17",
    sources: [
      "https://genai.owasp.org/",
      "https://genai.owasp.org/top-10-for-llm-applications-2026",
      "https://github.com/GenAI-Security-Project/GenAI-LLM-Top10",
    ],
  },
};

export function aiProfileFor(slug: string): AiProfile | undefined {
  return AI_PROFILES[slug];
}

export const AI_PROFILE_SLUGS = Object.keys(AI_PROFILES);

export const AI_CARD_LABELS: Record<AiCardRequirement, Bilingual> = {
  no: { pt: "Sem cartão", en: "No card" },
  "paid-only": { pt: "Cartão só em planos pagos", en: "Card only for paid plans" },
  varies: { pt: "Depende do serviço", en: "Depends on the service" },
  unknown: { pt: "Cartão não confirmado", en: "Card not confirmed" },
};
