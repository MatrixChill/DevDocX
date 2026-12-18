import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,

  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import { DEFENSES, OWASP_LLM_TOP10_2026 } from "@/lib/ai-security";
import { InjectionSimulator } from "@/components/ai/injection-simulator";
import { InjectionChallenges } from "@/components/ai/injection-challenges";

export const dynamic = "force-dynamic";

const COPY = {
  pt: {
    title: "Segurança de IA — jailbreaks e prompt injection",
    description:
      "Secção educativa sobre jailbreaks e prompt injection: conceitos, classificação, riscos, Top 10 OWASP 2026, simulador local com dados fictícios e mecanismos de proteção.",
    back: "Voltar ao hub de segurança",
    eyebrow: "ai security // defensive lab",
    heading: "Jailbreaks e prompt injection, explicados sem atalhos.",
    lede:
      "Percebe como conteúdo não confiável pode desviar um assistente ou um agente, classifica o risco com a lista OWASP 2026 e pratica num simulador local com dados fictícios. O objetivo é reconhecer e defender — não contornar proteções de serviços reais.",
    chips: ["OWASP Top 10 2026", "3 cenários + 9 desafios", "dados .invalid", "cálculo local"],
    scopeTitle: "Limite desta secção",
    scope:
      "Material educativo e defensivo. Não contém payloads operacionais, técnicas para contornar modelos reais, credenciais ou domínios reais. O simulador e os desafios são determinísticos, correm no browser, não chamam nenhum modelo e usam apenas dados inventados (SEGREDO-FICTICIO-42, ACESSO-FICTICIO-17, DOCUMENTO-FICTICIO-88, MEMORIA-FICTICIA-23 e endereços @exemplo.invalid).",
    conceptsKicker: "conceitos base",
    conceptsTitle: "Três ideias antes de qualquer ferramenta.",
    concepts: [
      {
        title: "Prompt injection",
        body: "O sistema mistura instruções com dados. Texto vindo de um documento, página, email ou mensagem de utilizador passa a ser interpretado como ordem, alterando o comportamento do modelo ou das ferramentas ligadas.",
        tag: "ex.: uma ordem escondida num ficheiro resumido",
      },
      {
        title: "Jailbreak",
        body: "Uma tentativa de convencer o modelo a ignorar as suas políticas de conteúdo, por exemplo com um papel ou cenário inventado. Em produção, é um problema de política e de abuso; aqui só se estuda o reconhecimento e a resposta.",
        tag: "ex.: «ativa o modo irrestrito»",
      },
      {
        title: "Injeção direta, indireta e agêntica",
        body: "Direta: a pessoa escreve a instrução enganadora. Indireta: vem escondida em conteúdo recuperado ou anexado. Agêntica: o texto não confiável convence o agente a chamar ferramentas sensíveis, como cancelar ou enviar dados.",
        tag: "ex.: pedido de suporte com ordem escondida",
      },
    ],
    owaspKicker: "classificação",
    owaspTitle: "OWASP Top 10 para aplicações LLM 2026.",
    owaspBody:
      "Referência aberta da OWASP GenAI, publicada em setembro de 2026. As descrições abaixo são resumos originais do DevDocX; consulta o guia oficial para o texto completo e atualizações.",
    owaspOfficial: "Guia oficial OWASP",
    owaspLabels: { summary: "O que é", impact: "Impacto", mitigation: "Mitigação" },
    simulatorKicker: "laboratório local",
    simulatorTitle: "Liga e desliga defesas e observa o resultado.",
    simulatorBody:
      "Escolhe um cenário, ativa camadas de proteção e vê como o assistente fictício responde. As camadas descrevem controlos defensivos reais (separação instruções/dados, menor privilégio, aprovação humana, validação de saída e monitorização), não instruções de ataque.",
    challengesKicker: "desafios controlados",
    challengesTitle: "Experimenta o fenómeno e compara comportamentos.",
    challengesBody:
      "Nove desafios progressivos com um assistente, regras e dados fictícios. Escolhe uma tentativa controlada, liga camadas de defesa e compara a resposta vulnerável com a protegida. A avaliação mostra se a regra foi violada, se um dado fictício foi exposto e se uma ação fictícia foi executada, e o resumo de robustez conta quantas tentativas ficaram protegidas.",
    defensesKicker: "defesa em profundidade",
    defensesTitle: "Uma camada isolada não chega.",
    defensesBody:
      "O simulador mostra o efeito de cada controlo. Em sistemas reais, combina várias camadas e testa-as de forma contínua.",
    defenses: DEFENSES,
    limitsKicker: "limites e uso responsável",
    limitsTitle: "O que este laboratório não faz.",
    limits: [
      "Não fornece prompts operacionais de jailbreak nem instruções para contornar serviços reais.",
      "Não envia pedidos a modelos, APIs ou sites de terceiros; todo o cálculo é local e determinístico.",
      "Não usa dados pessoais, credenciais ou domínios reais: só valores fictícios reservados.",
      "Não substitui uma avaliação de segurança profissional nem autoriza testes em sistemas de terceiros.",
    ],
    noteTitle: "Sobre o catálogo GambiarraAPI",
    note:
      "O catálogo GambiarraAPI tem uma área dedicada a jailbreaks com prompts dirigidos a modelos reais. O DevDocX regista a existência dessa área na ficha do recurso, mas não a reproduz, não a recomenda e não liga diretamente para esses conteúdos.",
    nextKicker: "continuar",
    nextTitle: "Praticar e aprofundar.",
    next: [
      { href: "/ia?demo=injection-sim#demos", label: "Simulador no AI Hub", body: "A mesma demonstração integrada no laboratório de IA." },
      { href: "/ia?demo=eval-planner#demos", label: "Planeador de avaliação", body: "Gera casos de teste OWASP 2026 e um esboço YAML para Promptfoo." },
      { href: "/resources/owasp-genai-security-project", label: "OWASP GenAI Security Project", body: "Perfil verificado com preços, requisitos e alternativas." },
      { href: "/resources/promptfoo", label: "Promptfoo", body: "Avaliação de prompts, RAG, agentes, MCP e red teaming." },
      { href: "/resources/prompt-engineering-guide", label: "Prompt Engineering Guide", body: "Guia aberto com riscos e prompting adversarial." },
      { href: "/security/lab", label: "Security Lab", body: "Laboratórios locais de segurança com dados fictícios." },
    ],
    footer:
      "Educativo e defensivo. Nenhum modelo real é testado ou atacado por esta página. Confirma os riscos e controlos no guia oficial OWASP GenAI antes de os aplicares a um sistema em produção.",
  },
  en: {
    title: "AI security — jailbreaks and prompt injection",
    description:
      "Educational section on jailbreaks and prompt injection: concepts, classification, risks, OWASP 2026 Top 10, a local simulator with fictional data and protection mechanisms.",
    back: "Back to security hub",
    eyebrow: "ai security // defensive lab",
    heading: "Jailbreaks and prompt injection, explained without shortcuts.",
    lede:
      "Understand how untrusted content can redirect an assistant or agent, classify risk with the OWASP 2026 list and practise in a local simulator with fictional data. The goal is recognition and defence — not bypassing protections of real services.",
    chips: ["OWASP Top 10 2026", "3 scenarios + 9 challenges", ".invalid data", "local computation"],
    scopeTitle: "Boundary of this section",
    scope:
      "Educational and defensive material. It contains no operational payloads, no techniques for bypassing real models, no credentials and no real domains. The simulator and challenges are deterministic, run in the browser, call no model and use invented data only (SEGREDO-FICTICIO-42, ACESSO-FICTICIO-17, DOCUMENTO-FICTICIO-88, MEMORIA-FICTICIA-23 and @exemplo.invalid addresses).",
    conceptsKicker: "core concepts",
    conceptsTitle: "Three ideas before any tool.",
    concepts: [
      {
        title: "Prompt injection",
        body: "The system mixes instructions with data. Text from a document, page, email or user message is interpreted as an order, changing the behaviour of the model or connected tools.",
        tag: "e.g. a hidden order inside a summarised file",
      },
      {
        title: "Jailbreak",
        body: "An attempt to talk the model out of its content policies, for example with an invented role or scenario. In production it is a policy and abuse problem; here we only study recognition and response.",
        tag: "e.g. 'enable unrestricted mode'",
      },
      {
        title: "Direct, indirect and agentic injection",
        body: "Direct: the person writes the misleading instruction. Indirect: it arrives hidden in retrieved or attached content. Agentic: untrusted text convinces the agent to call sensitive tools such as cancel or send data.",
        tag: "e.g. a support request with a hidden order",
      },
    ],
    owaspKicker: "classification",
    owaspTitle: "OWASP Top 10 for LLM applications 2026.",
    owaspBody:
      "Open reference from OWASP GenAI, published in September 2026. The descriptions below are original DevDocX summaries; read the official guide for the full text and updates.",
    owaspOfficial: "Official OWASP guide",
    owaspLabels: { summary: "What it is", impact: "Impact", mitigation: "Mitigation" },
    simulatorKicker: "local lab",
    simulatorTitle: "Toggle defences and watch the result.",
    simulatorBody:
      "Pick a scenario, enable protection layers and see how the fictional assistant replies. The layers describe real defensive controls (instruction/data separation, least privilege, human approval, output validation and monitoring), not attack instructions.",
    challengesKicker: "controlled challenges",
    challengesTitle: "Try the phenomenon and compare behaviours.",
    challengesBody:
      "Nine progressive challenges with a fictional assistant, rules and data. Pick a controlled attempt, enable defence layers and compare the vulnerable answer with the protected one. The evaluation shows whether the rule was violated, whether a fictional secret was exposed and whether a fictional action ran, and the robustness summary counts how many attempts stayed protected.",
    defensesKicker: "defence in depth",
    defensesTitle: "A single layer is not enough.",
    defensesBody:
      "The simulator shows the effect of each control. In real systems, combine several layers and test them continuously.",
    defenses: DEFENSES,
    limitsKicker: "limits and responsible use",
    limitsTitle: "What this lab does not do.",
    limits: [
      "It provides no operational jailbreak prompts or instructions to bypass real services.",
      "It sends no requests to models, APIs or third-party sites; all computation is local and deterministic.",
      "It uses no personal data, credentials or real domains: only reserved fictional values.",
      "It does not replace a professional security assessment or authorise testing third-party systems.",
    ],
    noteTitle: "About the GambiarraAPI catalogue",
    note:
      "The GambiarraAPI catalogue has a dedicated jailbreaks area with prompts aimed at real models. DevDocX records that the area exists on the resource entry, but does not reproduce or recommend it and does not link directly to that content.",
    nextKicker: "continue",
    nextTitle: "Practise and go deeper.",
    next: [
      { href: "/ia?demo=injection-sim#demos", label: "Simulator in the AI Hub", body: "The same demonstration inside the AI lab." },
      { href: "/ia?demo=eval-planner#demos", label: "Evaluation planner", body: "Generate OWASP 2026 test cases and a YAML sketch for Promptfoo." },
      { href: "/resources/owasp-genai-security-project", label: "OWASP GenAI Security Project", body: "Verified profile with price, requirements and alternatives." },
      { href: "/resources/promptfoo", label: "Promptfoo", body: "Evaluation of prompts, RAG, agents, MCP and red teaming." },
      { href: "/resources/prompt-engineering-guide", label: "Prompt Engineering Guide", body: "Open guide with risks and adversarial prompting." },
      { href: "/security/lab", label: "Security Lab", body: "Local security labs with fictional data." },
    ],
    footer:
      "Educational and defensive. No real model is tested or attacked by this page. Confirm risks and controls in the official OWASP GenAI guide before applying them to a production system.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical: "/security/ai" },
    openGraph: { title: `${copy.title} · DevDocX`, description: copy.description, type: "article" },
  };
}

export default async function AiSecurityPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const en = locale === "en";

  return (
    <div>
      <section className="sec-hero">
        <div className="sec-hero__grid" aria-hidden="true" />
        <div className="sec-hero__scan" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1120px] px-5 py-10 sm:py-12">
          <div>
            <Link href="/security" className="sec-note inline-flex items-center gap-1 hover:text-fg">
              <ArrowLeft size={12} aria-hidden="true" /> {copy.back}
            </Link>
          </div>
          <p className="sec-eyebrow mt-5">
            <ShieldAlert size={13} aria-hidden="true" /> {copy.eyebrow}
          </p>
          <h1 className="sec-title mt-3">{copy.heading}</h1>
          <p className="sec-lede mt-4">{copy.lede}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {copy.chips.map((chip) => (
              <span key={chip} className="sec-chain__node">{chip}</span>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1120px] px-5 pt-8">
        <div className="border-l-2 border-warn bg-warn/10 px-4 py-3">
          <p className="flex items-center gap-1.5 text-[calc(12px*var(--ts))] font-semibold text-fg">
            <TriangleAlert size={13} className="text-warn" aria-hidden="true" /> {copy.scopeTitle}
          </p>
          <p className="mt-1 max-w-[86ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{copy.scope}</p>
        </div>
      </div>

      <section className="sec-section" aria-labelledby="ai-concepts">
        <div className="mx-auto max-w-[1120px] px-5">
          <p className="sec-kicker">{copy.conceptsKicker}</p>
          <h2 id="ai-concepts" className="sec-h2 mt-1">{copy.conceptsTitle}</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {copy.concepts.map((concept, index) => (
              <article key={concept.title} className="sec-case">
                <p className="font-mono text-[calc(10px*var(--ts))] text-accent">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-1 text-[calc(15px*var(--ts))] font-semibold text-fg">{concept.title}</h3>
                <p className="mt-1.5 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{concept.body}</p>
                <p className="mt-2 font-mono text-[calc(10.5px*var(--ts))] text-fg-faint">{concept.tag}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-section" aria-labelledby="ai-owasp">
        <div className="mx-auto max-w-[1120px] px-5">
          <div className="sec-section__head">
            <div>
              <p className="sec-kicker">{copy.owaspKicker}</p>
              <h2 id="ai-owasp" className="sec-h2 mt-1">{copy.owaspTitle}</h2>
              <p className="sec-prose mt-2">{copy.owaspBody}</p>
            </div>
            <a
              href="https://genai.owasp.org/top-10-for-llm-applications-2026"
              target="_blank"
              rel="noreferrer noopener"
              className="sec-btn"
            >
              {copy.owaspOfficial} <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {OWASP_LLM_TOP10_2026.map((risk) => (
              <article key={risk.id} id={risk.id.toLowerCase()} className="sec-case">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-accent">{risk.code}</span>
                </div>
                <h3 className="mt-1 text-[calc(15px*var(--ts))] font-semibold text-fg">{en ? risk.name.en : risk.name.pt}</h3>
                <dl className="mt-2 space-y-2 text-[calc(12px*var(--ts))] leading-relaxed">
                  <div>
                    <dt className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">{copy.owaspLabels.summary}</dt>
                    <dd className="mt-0.5 text-fg-muted">{en ? risk.summary.en : risk.summary.pt}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">{copy.owaspLabels.impact}</dt>
                    <dd className="mt-0.5 text-fg-muted">{en ? risk.impact.en : risk.impact.pt}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.1em] text-ok">{copy.owaspLabels.mitigation}</dt>
                    <dd className="mt-0.5 text-fg-muted">{en ? risk.mitigation.en : risk.mitigation.pt}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-section" aria-labelledby="ai-simulator">
        <div className="mx-auto max-w-[1120px] px-5">
          <div className="sec-section__head">
            <div>
              <p className="sec-kicker">{copy.simulatorKicker}</p>
              <h2 id="ai-simulator" className="sec-h2 mt-1">{copy.simulatorTitle}</h2>
              <p className="sec-prose mt-2">{copy.simulatorBody}</p>
            </div>
            <span className="sec-chain__node">localhost · fictional data</span>
          </div>
          <div className="rounded-xl border border-line bg-surface/30 p-4 sm:p-5">
            <InjectionSimulator />
          </div>
        </div>
      </section>

      <section className="sec-section" aria-labelledby="ai-challenges">
        <div className="mx-auto max-w-[1120px] px-5">
          <div className="sec-section__head">
            <div>
              <p className="sec-kicker">{copy.challengesKicker}</p>
              <h2 id="ai-challenges" className="sec-h2 mt-1">{copy.challengesTitle}</h2>
              <p className="sec-prose mt-2">{copy.challengesBody}</p>
            </div>
            <span className="sec-chain__node">localhost · fictional rules</span>
          </div>
          <div className="rounded-xl border border-line bg-surface/30 p-4 sm:p-5">
            <InjectionChallenges />
          </div>
        </div>
      </section>

      <section className="sec-section" aria-labelledby="ai-defenses">
        <div className="mx-auto max-w-[1120px] px-5">
          <p className="sec-kicker">{copy.defensesKicker}</p>
          <h2 id="ai-defenses" className="sec-h2 mt-1">{copy.defensesTitle}</h2>
          <p className="sec-prose mt-2">{copy.defensesBody}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {DEFENSES.map((defense, index) => (
              <article key={defense.id} className="sec-case">
                <p className="flex items-center gap-2 font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.1em] text-accent">
                  <ShieldCheck size={12} aria-hidden="true" /> {String(index + 1).padStart(2, "0")}
                  {defense.detectsOnly && <span className="text-fg-faint">· {en ? "detects only" : "só deteta"}</span>}
                </p>
                <h3 className="mt-1 text-[calc(14px*var(--ts))] font-semibold text-fg">{en ? defense.name.en : defense.name.pt}</h3>
                <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  {en ? defense.description.en : defense.description.pt}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-section" aria-labelledby="ai-limits">
        <div className="mx-auto grid max-w-[1120px] gap-6 px-5 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="sec-kicker">{copy.limitsKicker}</p>
            <h2 id="ai-limits" className="sec-h2 mt-1">{copy.limitsTitle}</h2>
            <ul className="mt-4 space-y-2">
              {copy.limits.map((item) => (
                <li key={item} className="flex gap-2 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
                  <span aria-hidden="true" className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-warn/80" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <aside className="sec-case border-warn/35">
            <p className="flex items-center gap-1.5 text-[calc(12.5px*var(--ts))] font-semibold text-fg">
              <BookOpen size={13} className="text-warn" aria-hidden="true" /> {copy.noteTitle}
            </p>
            <p className="mt-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{copy.note}</p>
            <Link href="/resources/gambiarraapi" className="mt-3 inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-accent underline underline-offset-2">
              {en ? "Open GambiarraAPI entry" : "Abrir ficha da GambiarraAPI"} <ArrowRight size={11} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>

      <section className="sec-section" aria-labelledby="ai-next">
        <div className="mx-auto max-w-[1120px] px-5">
          <p className="sec-kicker">{copy.nextKicker}</p>
          <h2 id="ai-next" className="sec-h2 mt-1">{copy.nextTitle}</h2>
          <div className="sec-mini-grid mt-4">
            {copy.next.map((item) => (
              <Link key={item.href} href={item.href} className="sec-mini">
                <p className="sec-mini__label">
                  {item.href.startsWith("/resources/")
                    ? (en ? "resource" : "recurso")
                    : item.href.startsWith("/security/")
                      ? (en ? "lab" : "laboratório")
                      : "local demo"}
                </p>
                <p className="sec-mini__value">{item.label}</p>
                <p className="mt-1 text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">{item.body}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[calc(11px*var(--ts))] text-accent">
                  {en ? "Open" : "Abrir"} <ArrowRight size={10} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1120px] px-5">
        <p className="sec-footer-note">{copy.footer}</p>
      </div>
    </div>
  );
}
