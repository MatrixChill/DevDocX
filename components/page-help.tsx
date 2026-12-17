"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, HelpCircle, Sparkles, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { TourLauncher } from "@/components/guided-tour";

/**
 * Contextual help. Every answer here is local, written for this catalogue and
 * derived from what the page actually does — no model call, no tracking, no
 * knowledge of who is asking. The AI button is offered only as a deeper step.
 */
type HelpEntry = {
  title: string;
  lead: string;
  actions: string[];
  terms: string[];
};

const HELP: { match: (path: string) => boolean; entry: HelpEntry }[] = [
  {
    match: (p) => p === "/",
    entry: {
      title: "Estás na página inicial",
      lead: "Escolhe o que queres fazer e o site leva-te ao sítio certo. Não precisas de saber termos técnicos para começar.",
      actions: [
        "Usa a pesquisa para descrever um objetivo em linguagem normal.",
        "Os atalhos da página inicial levam-te a aprender, encontrar ferramentas, criar um projeto ou melhorar o design.",
        "O botão ⌘K / Ctrl K abre a pesquisa em qualquer página. A roda dentada abre as definições.",
      ],
      terms: ["ide", "open-source", "cli"],
    },
  },
  {
    match: (p) => p.startsWith("/explore") || p.startsWith("/free"),
    entry: {
      title: "Estás no catálogo",
      lead: "Cada cartão mostra o preço, a licença e o estado de verificação. Preço e licença são coisas diferentes: uma ferramenta open source pode exigir uma API paga.",
      actions: [
        "Começa pelos filtros essenciais: preço, licença e sistema operativo.",
        "Abre «Mais filtros» para estilo, funcionalidades e ecossistema.",
        "Guarda com o coração para voltares depois em Guardados › Favoritos.",
      ],
      terms: ["open-source", "freemium", "api"],
    },
  },
  {
    match: (p) => p.startsWith("/start") || p.startsWith("/tutorials"),
    entry: {
      title: "Estás numa área de aprendizagem",
      lead: "As trilhas encadeiam recursos reais na ordem em que fazem sentido. O progresso fica no teu browser.",
      actions: [
        "Segue os passos pela ordem; cada um diz o que fazer e como confirmar.",
        "Marca o passo como concluído para retomar mais tarde.",
        "Se algo falhar, consulta a secção de erros comuns antes de mudar de ferramenta.",
      ],
      terms: ["terminal", "git", "repositorio"],
    },
  },
  {
    match: (p) => p.startsWith("/prompts"),
    entry: {
      title: "Estás na biblioteca de prompts",
      lead: "Cada prompt tem objetivo, restrições e critérios de aceitação. Preenche as variáveis e copia o resultado para o teu agente.",
      actions: [
        "Escolhe um prompt pela categoria ou pela situação em que o usarias.",
        "Preenche as variáveis; a pré-visualização atualiza à medida que escreves.",
        "Copia ou descarrega em Markdown. Os prompts estão revistos, não testados com um modelo.",
      ],
      terms: ["agente", "prompt", "skill"],
    },
  },
  {
    match: (p) => p.startsWith("/design"),
    entry: {
      title: "Estás no Design Explorer",
      lead: "Os estilos são descritos pelo que são e pelo que exigem. «Nativo» e «aproximação web» são estados diferentes e estão assinalados.",
      actions: [
        "Filtra por aparência, não por nome: cada estilo tem uma amostra visual.",
        "Lê as limitações antes de escolher: contraste e desempenho são custos reais.",
        "Cada estilo liga a bibliotecas, componentes e prompts relacionados.",
      ],
      terms: ["liquid-glass", "css", "acessibilidade"],
    },
  },
  {
    match: (p) => p.startsWith("/stacks"),
    entry: {
      title: "Estás a montar um ambiente",
      lead: "Respondes a algumas perguntas e recebes uma lista ordenada: instalar primeiro, configurar depois, opcional no fim.",
      actions: [
        "Indica o sistema operativo e o que queres construir.",
        "Copia os comandos oficiais; nada é instalado pelo browser.",
        "Exporta a lista em Markdown ou JSON para guardares.",
      ],
      terms: ["runtime", "cli", "sdk"],
    },
  },
  {
    match: (p) => p.startsWith("/skills"),
    entry: {
      title: "Estás na área de skills",
      lead: "Uma skill é um conjunto de instruções que um agente carrega quando é relevante. Não é um plugin executável nem garantia de compatibilidade.",
      actions: [
        "Confirma a origem e a licença antes de instalar.",
        "Lê o SKILL.md: instruções que pedem permissões excessivas devem ser rejeitadas.",
        "Filtra por agente compatível e por objetivo.",
      ],
      terms: ["skill", "agente", "mcp"],
    },
  },
  {
    match: (p) => p.startsWith("/assistant"),
    entry: {
      title: "Estás no DevDocX AI",
      lead: "O assistente responde com recursos deste catálogo e diz quando não sabe. Quando o usas, a pergunta segue para o fornecedor de IA configurado no servidor; a pesquisa e as trilhas continuam locais.",
      actions: [
        "Descreve o objetivo em linguagem normal.",
        "Pede alternativas gratuitas ou comparações quando existirem dados.",
        "Confirma sempre a licença e o preço na fonte oficial antes de decidir.",
      ],
      terms: ["modelo", "token", "api"],
    },
  },
  {
    match: (p) => p.startsWith("/library"),
    entry: {
      title: "Estás na biblioteca universal",
      lead: "A Biblioteca reúne demonstrações, 3D, inspiração e vídeo. Os teus favoritos ficam em Guardados — não são a mesma coisa.",
      actions: [
        "Filtra por tipo, área e tipo de preview para encontrares o que precisas.",
        "Cada ficha diz se a demonstração é própria, autorizada ou se o preview está pendente.",
        "Guarda um recurso com o coração para o encontrares depois em Guardados › Favoritos.",
      ],
      terms: ["componente", "efeito", "licenca"],
    },
  },
  {
    match: (p) => p.startsWith("/workspace"),
    entry: {
      title: "Estás no teu Workspace",
      lead: "Os projetos e as tarefas são teus e ficam neste browser. Não há conta nem sincronização.",
      actions: [
        "Cria um projeto a partir de um plano em Build My Project.",
        "Marca as tarefas à medida que as terminas; o progresso fica guardado.",
        "Exporta o projeto antes de limpares os dados locais nas preferências.",
      ],
      terms: ["projeto", "tarefa", "workspace"],
    },
  },
  {
    match: (p) => p.startsWith("/compare"),
    entry: {
      title: "Estás no comparador",
      lead: "A comparação mostra atributos verificáveis. Quando os dados não chegam, o DevDocX não declara um vencedor.",
      actions: [
        "Adiciona ferramentas da mesma categoria para uma leitura justa.",
        "Lê preço, licença e plataformas em colunas separadas.",
        "Usa as alternativas sugeridas para completar a comparação.",
      ],
      terms: ["licenca", "open-source", "freemium"],
    },
  },
  {
    match: (p) => p.startsWith("/settings") || p.startsWith("/favorites"),
    entry: {
      title: "Estás nas tuas preferências",
      lead: "Tudo o que guardas fica neste browser. Não há conta nem sincronização. A única exceção é a pergunta que envias ao assistente: esse texto é enviado ao fornecedor de IA configurado.",
      actions: [
        "Ajusta o tamanho do texto e a transparência sem alterar o layout.",
        "Exporta as preferências para as levares para outro dispositivo.",
        "Reinicia o tutorial ou a personalização quando quiseres.",
      ],
      terms: ["local-storage", "acessibilidade"],
    },
  },
  {
    match: (p) => p.startsWith("/glossary"),
    entry: {
      title: "Estás no glossário",
      lead: "Termos explicados em português simples, com a utilização real no contexto do desenvolvimento.",
      actions: [
        "Pesquisa o termo que ouviste e não entendeste.",
        "Cada entrada tem uma explicação curta e um exemplo quando ajuda.",
        "Os termos aparecem sublinhados ao longo do site e abrem a definição.",
      ],
      terms: ["sdk", "api", "cli"],
    },
  },
];

const HELP_EN: HelpEntry[] = [
  {
    title: "You are on the home page",
    lead: "Choose what you want to do and the site takes you to the right place. You do not need to know technical terms to start.",
    actions: [
      "Use search to describe a goal in plain language.",
      "The shortcuts on the home page take you to learning, tools, building a project or improving design.",
      "The ⌘K / Ctrl K shortcut opens search on any page. The gear opens settings.",
    ],
    terms: ["ide", "open-source", "cli"],
  },
  {
    title: "You are in the catalogue",
    lead: "Every card shows price, licence and verification status. Price and licence are different things: an open-source tool may still require a paid API.",
    actions: [
      "Start with the essential filters: price, licence and operating system.",
      "Open “More filters” for style, features and ecosystem.",
      "Save with the heart and come back later in Saved › Favourites.",
    ],
    terms: ["open-source", "freemium", "api"],
  },
  {
    title: "You are in a learning area",
    lead: "Trails chain real resources in the order that makes sense. Progress stays in your browser.",
    actions: [
      "Follow the steps in order; each one says what to do and how to confirm it.",
      "Mark a step as complete so you can resume later.",
      "If something fails, read the common errors section before switching tools.",
    ],
    terms: ["terminal", "git", "repositorio"],
  },
  {
    title: "You are in the prompt library",
    lead: "Every prompt has a goal, constraints and acceptance criteria. Fill in the variables and copy the result into your agent.",
    actions: [
      "Pick a prompt by category or by the situation where you would use it.",
      "Fill in the variables; the preview updates as you type.",
      "Copy or download as Markdown. The prompts are reviewed, not tested against a model.",
    ],
    terms: ["agente", "prompt", "skill"],
  },
  {
    title: "You are in the Design Explorer",
    lead: "Styles are described by what they are and what they require. “Native” and “web approximation” are different states and are labelled.",
    actions: [
      "Filter by appearance, not by name: every style has a visual sample.",
      "Read the limitations before choosing: contrast and performance are real costs.",
      "Every style links to related libraries, components and prompts.",
    ],
    terms: ["liquid-glass", "css", "acessibilidade"],
  },
  {
    title: "You are assembling an environment",
    lead: "Answer a few questions and get an ordered list: install first, configure next, optional at the end.",
    actions: [
      "State your operating system and what you want to build.",
      "Copy the official commands; nothing is installed by the browser.",
      "Export the list as Markdown or JSON to keep it.",
    ],
    terms: ["runtime", "cli", "sdk"],
  },
  {
    title: "You are in the skills area",
    lead: "A skill is a set of instructions an agent loads when it is relevant. It is not an executable plugin, nor a guarantee of compatibility.",
    actions: [
      "Confirm the origin and licence before installing.",
      "Read SKILL.md: instructions that ask for excessive permissions should be rejected.",
      "Filter by compatible agent and by goal.",
    ],
    terms: ["skill", "agente", "mcp"],
  },
  {
    title: "You are in DevDocX AI",
    lead: "The assistant answers with resources from this catalogue and says when it does not know. When you use it, the question goes to the AI provider configured on the server; search and trails remain local.",
    actions: [
      "Describe the goal in plain language.",
      "Ask for free alternatives or comparisons when the data exists.",
      "Always confirm the licence and price at the official source before deciding.",
    ],
    terms: ["modelo", "token", "api"],
  },
  {
    title: "You are in the universal library",
    lead: "The Library gathers demos, 3D, inspiration and video. Your favourites live in Saved — they are not the same thing.",
    actions: [
      "Filter by kind, area and preview type to find what you need.",
      "Each item says whether the demo is ours, authorised, or still pending.",
      "Save an item with the heart to find it later in Saved › Favourites.",
    ],
    terms: ["component", "effect", "licenca"],
  },
  {
    title: "You are in your Workspace",
    lead: "Your projects and tasks stay in this browser. There is no account and no sync.",
    actions: [
      "Create a project from a plan in Build My Project.",
      "Tick tasks as you finish them; progress is kept.",
      "Export the project before clearing local data in preferences.",
    ],
    terms: ["projeto", "tarefa", "workspace"],
  },
  {
    title: "You are in the comparison view",
    lead: "The comparison shows verifiable attributes. When the data is not enough, DevDocX does not declare a winner.",
    actions: [
      "Add tools from the same category for a fair reading.",
      "Read price, licence and platforms in separate columns.",
      "Use the suggested alternatives to complete the comparison.",
    ],
    terms: ["licenca", "open-source", "freemium"],
  },
  {
    title: "You are in your preferences",
    lead: "Everything you save stays in this browser. There is no account and no sync. The only exception is the question you send to the assistant: that text goes to the configured AI provider.",
    actions: [
      "Adjust text size and transparency without changing the layout.",
      "Export your preferences to move them to another device.",
      "Restart the tour or personalisation whenever you want.",
    ],
    terms: ["local-storage", "acessibilidade"],
  },
  {
    title: "You are in the glossary",
    lead: "Terms explained in plain language, with how they are actually used in development.",
    actions: [
      "Search for the term you heard and did not understand.",
      "Each entry has a short explanation and an example when it helps.",
      "Terms are underlined across the site and open the definition.",
    ],
    terms: ["sdk", "api", "cli"],
  },
];

const FALLBACK: HelpEntry = {
  title: "Precisas de ajuda nesta página?",
  lead: "Esta secção faz parte do catálogo. Se algo não estiver claro, a explicação local e o glossário resolvem a maioria das dúvidas sem sair do site.",
  actions: [
    "Abre o glossário para termos que não conheces.",
    "Usa a pesquisa (⌘K / Ctrl K) para descrever o que procuras.",
    "O assistente pode aprofundar, mas a pesquisa funciona sem ele.",
  ],
  terms: ["open-source", "ide", "cli"],
};

const FALLBACK_EN: HelpEntry = {
  title: "Need help on this page?",
  lead: "This section is part of the catalogue. If something is unclear, the local explanation and the glossary answer most questions without leaving the site.",
  actions: [
    "Open the glossary for terms you do not know.",
    "Use search (⌘K / Ctrl K) to describe what you are looking for.",
    "The assistant can go deeper, but search works without it.",
  ],
  terms: ["open-source", "ide", "cli"],
};

export function PageHelp({ pathname }: { pathname: string }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const setOpen = (value: boolean) => setOpenFor(value ? pathname : null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const helpIndex = HELP.findIndex((item) => item.match(pathname));
  const entry = en
    ? (helpIndex >= 0 ? HELP_EN[helpIndex] ?? FALLBACK_EN : FALLBACK_EN)
    : (HELP[helpIndex]?.entry ?? FALLBACK);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenFor(null);
        trigger.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    panel.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="fixed bottom-6 right-6 z-40 hidden lg:block">
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label={en ? "Help for this page" : "Ajuda desta página"}
          tabIndex={-1}
          className="ddx-glass ddx-help-panel anim-in absolute bottom-14 right-0 w-[min(360px,calc(100vw-2rem))] rounded-2xl p-4 shadow-2xl outline-none"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="t-card">{entry.title}</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={en ? "Close help" : "Fechar ajuda"}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-fg-faint hover:text-fg"
            >
              <X size={14} />
            </button>
          </div>
          <p className="t-small mt-1.5">{entry.lead}</p>
          <ul className="mt-3 space-y-1.5">
            {entry.actions.map((action) => (
              <li key={action} className="flex gap-2 text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                {action}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3">
            {entry.terms.map((term) => (
              <Link
                key={term}
                href={`/glossary#${term}`}
                className="rounded-full border border-line px-2.5 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:border-accent/40 hover:text-fg"
              >
                {en ? `What is “${term}”?` : `O que é «${term}»?`}
              </Link>
            ))}
          </div>
          <Link
            href={`/assistant?q=${encodeURIComponent(
              en
                ? `Explain this page: ${entry.title}. Answer as if I were just starting.`
                : `Explica esta página: ${entry.title}. Responde como se eu estivesse a começar.`,
            )}`}
            className="mt-3 inline-flex items-center gap-1.5 text-[calc(13px*var(--ts))] font-medium text-accent hover:underline"
          >
            <Sparkles size={13} /> {en ? "Go deeper with the assistant" : "Aprofundar com o assistente"}
            <ArrowRight size={12} />
          </Link>
          <div className="mt-3 border-t border-line pt-3">
            <TourLauncher compact />
          </div>
        </div>
      )}

      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={en ? "Need help? Open this page's explanation" : "Precisas de ajuda? Abrir a explicação desta página"}
        className="glass-chip ml-auto flex h-11 items-center gap-1.5 rounded-full border border-line-strong px-3.5 text-[calc(13px*var(--ts))] font-medium text-fg shadow-lg transition hover:border-accent/40 hover:text-fg"
      >
        <HelpCircle size={16} className="text-accent" />
        <span className="hidden sm:inline">{en ? "Need help?" : "Precisas de ajuda?"}</span>
      </button>
    </div>
  );
}
