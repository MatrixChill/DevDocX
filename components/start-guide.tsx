"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Clock, RotateCcw, ShieldCheck } from "lucide-react";
import clsx from "clsx";
import { useI18n } from "@/lib/i18n";
import { resetStartProgress, toggleStartStep, useStartProgress } from "@/lib/start-progress";

type Localized = { pt: string; en: string };

type Step = {
  id: string;
  title: Localized;
  minutes: number;
  what: Localized;
  why: Localized;
  do: { text: Localized; href?: string; label?: Localized }[];
  verify: Localized;
  ifError: Localized;
};

const STEPS: Step[] = [
  {
    id: "01",
    title: { pt: "Perceber o que é programação", en: "Understand what programming is" },
    minutes: 15,
    what: {
      pt: "Um programa é uma lista de instruções que o computador executa por ordem. Escrever código é traduzir uma intenção para passos que não deixam dúvidas.",
      en: "A program is a list of instructions the computer runs in order. Writing code means turning an intention into steps that leave no room for ambiguity.",
    },
    why: {
      pt: "Sem esta ideia, todos os comandos parecem magia. Com ela, um erro passa a ser apenas uma instrução que não correspondia ao que querias.",
      en: "Without this idea every command looks like magic. With it, an error becomes just an instruction that did not match what you wanted.",
    },
    do: [
      {
        text: { pt: "Lê as entradas «Algoritmo» e «Runtime» no glossário.", en: "Read the “Algorithm” and “Runtime” entries in the glossary." },
        href: "/glossary",
        label: { pt: "Abrir glossário", en: "Open glossary" },
      },
      {
        text: {
          pt: "Escreve, em três linhas, o que gostarias que um programa fizesse por ti esta semana.",
          en: "Write, in three lines, what you would like a program to do for you this week.",
        },
      },
    ],
    verify: {
      pt: "Consegues explicar a alguém, em duas frases, a diferença entre escrever código e executar código.",
      en: "You can explain to someone, in two sentences, the difference between writing code and running code.",
    },
    ifError: {
      pt: "Se a explicação ainda não sair, não avances: relê o glossário e tenta explicar por escrito, sem termos técnicos.",
      en: "If the explanation does not come yet, do not move on: reread the glossary and try to explain it in writing, without technical terms.",
    },
  },
  {
    id: "02",
    title: { pt: "Escolher uma área", en: "Choose an area" },
    minutes: 10,
    what: {
      pt: "Frontend (o que se vê), backend (o que guarda e decide), dados, mobile, jogos ou design de interfaces. São portas diferentes para o mesmo ofício.",
      en: "Frontend (what you see), backend (what stores and decides), data, mobile, games or interface design. They are different doors into the same craft.",
    },
    why: {
      pt: "A área define as ferramentas e a linguagem que fazem sentido aprender primeiro. Mudar depois é normal, mas começar em três ao mesmo tempo não resulta.",
      en: "The area decides which tools and language make sense to learn first. Changing later is normal, but starting three at once does not work.",
    },
    do: [
      {
        text: {
          pt: "Vê as categorias do catálogo e anota as duas que te interessam mais.",
          en: "Browse the catalogue categories and note the two that interest you most.",
        },
        href: "/explore",
        label: { pt: "Ver categorias", en: "See categories" },
      },
      {
        text: { pt: "Lê o resumo das trilhas disponíveis.", en: "Read the summary of the available trails." },
        href: "/tutorials",
        label: { pt: "Ver trilhas", en: "See trails" },
      },
    ],
    verify: {
      pt: "Tens uma área principal escrita. «Ainda não sei» também é uma resposta válida: nesse caso, começa por websites.",
      en: "You have one main area written down. “I am not sure yet” is also a valid answer: in that case, start with websites.",
    },
    ifError: {
      pt: "Se todas parecerem igualmente distantes, escolhe a que produz algo visível mais depressa — normalmente frontend.",
      en: "If they all feel equally distant, pick the one that produces something visible fastest — usually frontend.",
    },
  },
  {
    id: "03",
    title: { pt: "Escolher uma linguagem", en: "Choose a language" },
    minutes: 15,
    what: {
      pt: "Uma linguagem é a sintaxe com que escreves as instruções. JavaScript serve o browser; Python é direto para automação e dados; C# é comum em aplicações e jogos com Unity.",
      en: "A language is the syntax you use to write instructions. JavaScript runs in the browser; Python is direct for automation and data; C# is common in applications and Unity games.",
    },
    why: {
      pt: "Não existe a melhor linguagem, existe a mais adequada ao que queres construir agora. A segunda é sempre mais fácil que a primeira.",
      en: "There is no best language, only the one that fits what you want to build now. The second is always easier than the first.",
    },
    do: [
      {
        text: {
          pt: "Compara opções reais no catálogo por linguagem.",
          en: "Compare real options in the catalogue by language.",
        },
        href: "/explore?q=javascript",
        label: { pt: "Ver JavaScript", en: "See JavaScript" },
      },
      {
        text: {
          pt: "Se o objetivo for C#, começa pelo ambiente completo.",
          en: "If C# is the goal, start from the complete environment.",
        },
        href: "/stacks",
        label: { pt: "Montar ambiente", en: "Build the environment" },
      },
    ],
    verify: {
      pt: "Consegues escrever o nome da linguagem escolhida e uma razão concreta para essa escolha.",
      en: "You can write down the name of the chosen language and one concrete reason for that choice.",
    },
    ifError: {
      pt: "Se estiveres indeciso entre duas, escolhe a que tem mais recursos marcados como gratuitos no catálogo.",
      en: "If you are torn between two, pick the one with more resources marked as free in the catalogue.",
    },
  },
  {
    id: "04",
    title: { pt: "Instalar as ferramentas necessárias", en: "Install the necessary tools" },
    minutes: 20,
    what: {
      pt: "Um editor para escrever código, o runtime da linguagem para o executar e um terminal para correr comandos. Só isto.",
      en: "An editor to write code, the language runtime to execute it and a terminal to run commands. Only that.",
    },
    why: {
      pt: "Instalar de mais é a forma mais comum de desistir na primeira semana. Três programas bem configurados chegam para meses.",
      en: "Installing too much is the most common way to give up in the first week. Three well-configured programs are enough for months.",
    },
    do: [
      {
        text: {
          pt: "Escolhe um editor e instala apenas a partir do site oficial.",
          en: "Choose an editor and install it only from the official site.",
        },
        href: "/explore?q=editor%20de%20c%C3%B3digo",
        label: { pt: "Ver editores", en: "See editors" },
      },
      {
        text: {
          pt: "Instala o runtime da linguagem que escolheste (Node.js para JavaScript, .NET SDK para C#, Python para Python).",
          en: "Install the runtime for the language you chose (Node.js for JavaScript, the .NET SDK for C#, Python for Python).",
        },
      },
      {
        text: {
          pt: "Abre o terminal e confirma a versão com o comando indicado na ficha da ferramenta.",
          en: "Open the terminal and confirm the version with the command shown on the tool's record.",
        },
      },
    ],
    verify: {
      pt: "O terminal responde com um número de versão, não com «comando não encontrado».",
      en: "The terminal answers with a version number, not with “command not found”.",
    },
    ifError: {
      pt: "Reinicia o terminal depois de instalar. Se continuar a falhar, confirma que o instalador terminou e que o caminho foi adicionado às variáveis de ambiente.",
      en: "Restart the terminal after installing. If it still fails, confirm the installer finished and the path was added to the environment variables.",
    },
  },
  {
    id: "05",
    title: { pt: "Criar o primeiro projeto", en: "Create the first project" },
    minutes: 30,
    what: {
      pt: "Uma pasta com o mínimo que corre: um ficheiro de código, um comando para o executar e um resultado visível.",
      en: "A folder with the minimum that runs: one code file, one command to execute it and one visible result.",
    },
    why: {
      pt: "Ver algo a funcionar é o que transforma teoria em prática. O primeiro projeto não precisa de ser útil — precisa de ser teu.",
      en: "Seeing something work is what turns theory into practice. The first project does not need to be useful — it needs to be yours.",
    },
    do: [
      {
        text: {
          pt: "Segue a trilha do primeiro site, que encadeia os passos por ordem.",
          en: "Follow the first-website trail, which chains the steps in order.",
        },
        href: "/tutorials/frontend-primeiro-site",
        label: { pt: "Abrir trilha", en: "Open trail" },
      },
      {
        text: {
          pt: "Altera uma cor, um texto e um tamanho. Confirma que a página muda.",
          en: "Change a colour, a piece of text and a size. Confirm the page changes.",
        },
      },
    ],
    verify: {
      pt: "Abres o projeto no browser e vês a tua alteração, não a versão original.",
      en: "You open the project in the browser and see your change, not the original version.",
    },
    ifError: {
      pt: "Se a página estiver em branco, abre a consola do browser (F12). O primeiro erro indica o ficheiro e a linha — lê essa linha antes de mudar mais nada.",
      en: "If the page is blank, open the browser console (F12). The first error names the file and line — read that line before changing anything else.",
    },
  },
  {
    id: "06",
    title: { pt: "Aprender a utilizar Git", en: "Learn to use Git" },
    minutes: 20,
    what: {
      pt: "Git guarda versões do teu projeto. Um commit é uma fotografia do estado do código com uma mensagem.",
      en: "Git keeps versions of your project. A commit is a snapshot of the code's state with a message.",
    },
    why: {
      pt: "Permite voltar atrás quando algo quebra e é a base de qualquer colaboração. Sem Git, um erro apaga trabalho.",
      en: "It lets you go back when something breaks and it is the basis of any collaboration. Without Git, one mistake deletes work.",
    },
    do: [
      {
        text: {
          pt: "Confirma que o Git está instalado: o terminal deve responder com uma versão.",
          en: "Confirm Git is installed: the terminal should answer with a version.",
        },
        href: "/explore?q=git",
        label: { pt: "Ver Git no catálogo", en: "See Git in the catalogue" },
      },
      {
        text: {
          pt: "Inicializa o repositório na pasta do projeto e faz o primeiro commit com uma mensagem clara.",
          en: "Initialise the repository in the project folder and make the first commit with a clear message.",
        },
      },
    ],
    verify: {
      pt: "O comando que mostra o estado do repositório indica que não há alterações por guardar.",
      en: "The command that shows the repository state reports no changes waiting to be saved.",
    },
    ifError: {
      pt: "Se o Git pedir configuração de nome e email, define-os uma vez. É local, não é um registo numa conta.",
      en: "If Git asks for a name and email, set them once. It is local, not an account registration.",
    },
  },
  {
    id: "07",
    title: { pt: "Utilizar inteligência artificial como apoio", en: "Use artificial intelligence as support" },
    minutes: 15,
    what: {
      pt: "Um assistente pode explicar um erro, sugerir uma abordagem e revisar código. Não substitui perceber o que aceitas.",
      en: "An assistant can explain an error, suggest an approach and review code. It does not replace understanding what you accept.",
    },
    why: {
      pt: "Usada com critério, encurta a distância entre «não sei» e «aprendi». Usada sem critério, produz código que não consegues manter.",
      en: "Used with judgement, it shortens the distance between “I don't know” and “I learned”. Used without it, it produces code you cannot maintain.",
    },
    do: [
      {
        text: {
          pt: "Abre o assistente e pede uma explicação do último erro, colando a mensagem.",
          en: "Open the assistant and ask for an explanation of the last error, pasting the message.",
        },
        href: "/assistant",
        label: { pt: "Abrir DevDocX AI", en: "Open DevDocX AI" },
      },
      {
        text: {
          pt: "Pede uma revisão do ficheiro mais pequeno do projeto e compara com o que tinhas.",
          en: "Ask for a review of the project's smallest file and compare it with what you had.",
        },
      },
    ],
    verify: {
      pt: "Consegues explicar, por palavras tuas, o que a sugestão mudou e porquê.",
      en: "You can explain, in your own words, what the suggestion changed and why.",
    },
    ifError: {
      pt: "Se a resposta for genérica, falta contexto: indica a linguagem, o objetivo e o erro completo.",
      en: "If the answer is generic, context is missing: state the language, the goal and the full error.",
    },
  },
  {
    id: "08",
    title: { pt: "Publicar o primeiro projeto", en: "Publish the first project" },
    minutes: 20,
    what: {
      pt: "Publicar é colocar o projeto num endereço que outra pessoa consegue abrir. Para um site estático, é mais simples do que parece.",
      en: "Publishing means putting the project at an address someone else can open. For a static site it is simpler than it sounds.",
    },
    why: {
      pt: "Um link partilhável muda a conversa: deixas de ter um exercício e passas a ter algo que existe.",
      en: "A shareable link changes the conversation: you no longer have an exercise, you have something that exists.",
    },
    do: [
      {
        text: {
          pt: "Escolhe um serviço de alojamento com plano gratuito real e liga o repositório.",
          en: "Choose a hosting service with a real free plan and connect the repository.",
        },
        href: "/explore?q=alojamento",
        label: { pt: "Ver alojamento", en: "See hosting" },
      },
      {
        text: {
          pt: "Confirma o endereço publicado numa janela privada, sem sessão iniciada.",
          en: "Confirm the published address in a private window, signed out.",
        },
      },
    ],
    verify: {
      pt: "O endereço abre noutro dispositivo e mostra a versão mais recente do projeto.",
      en: "The address opens on another device and shows the latest version of the project.",
    },
    ifError: {
      pt: "Se a build falhar no serviço, corre a mesma build na tua máquina: o erro local é mais fácil de ler.",
      en: "If the build fails on the service, run the same build on your machine: the local error is easier to read.",
    },
  },
];

const UI = {
  pt: {
    progress: "Passos concluídos",
    reset: "reiniciar",
    next: "A seguir:",
    finished: "Concluíste os oito passos. O próximo projeto já é contigo — e o catálogo fica aqui.",
    about: "cerca de",
    minutes: "min",
    done: "Concluído",
    mark: "Marcar como concluído",
    what: "O que vamos fazer",
    why: "Porque é importante",
    steps: "Passos",
    open: "abrir",
    verify: "Como confirmar:",
    ifError: "Se aparecer um erro:",
    footer:
      "Esta página não instala nada nem consegue inspecionar o teu computador. Todas as verificações são manuais, e o progresso fica apenas neste browser.",
  },
  en: {
    progress: "Completed steps",
    reset: "reset",
    next: "Next:",
    finished: "You finished all eight steps. The next project is yours — and the catalogue stays here.",
    about: "about",
    minutes: "min",
    done: "Done",
    mark: "Mark as done",
    what: "What we will do",
    why: "Why it matters",
    steps: "Steps",
    open: "open",
    verify: "How to confirm:",
    ifError: "If an error appears:",
    footer:
      "This page installs nothing and cannot inspect your computer. Every check is manual, and progress stays only in this browser.",
  },
} as const;

export function StartGuide() {
  const { locale } = useI18n();
  const { done, ready } = useStartProgress();
  const copy = UI[locale];

  const percent = Math.round((done.length / STEPS.length) * 100);
  const next = STEPS.find((step) => !done.includes(step.id));

  return (
    <div>
      <div className="sticky top-16 z-20 -mx-5 mb-6 border-b border-line bg-bg/92 px-5 py-3 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="h-2 min-w-[120px] flex-1 overflow-hidden rounded-full bg-surface-3"
            role="progressbar"
            aria-valuenow={done.length}
            aria-valuemin={0}
            aria-valuemax={STEPS.length}
            aria-label={copy.progress}
          >
            <span className="block h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${percent}%` }} />
          </div>
          <p className="font-mono text-[calc(12.5px*var(--ts))] tabular-nums text-fg-muted">
            {done.length}/{STEPS.length} · {percent}%
          </p>
          {done.length > 0 && (
            <button
              type="button"
              onClick={resetStartProgress}
              className="inline-flex items-center gap-1 text-[calc(12.5px*var(--ts))] text-fg-faint hover:text-danger"
            >
              <RotateCcw size={12} /> {copy.reset}
            </button>
          )}
        </div>
        {ready && next && (
          <p className="mt-1.5 text-[calc(13px*var(--ts))] text-fg-muted">
            {copy.next} <a href={`#passo-${next.id}`} className="text-accent hover:underline">{next.title[locale]}</a>
          </p>
        )}
        {ready && !next && <p className="mt-1.5 text-[calc(13px*var(--ts))] text-accent">{copy.finished}</p>}
      </div>

      <ol className="space-y-4">
        {STEPS.map((step) => {
          const complete = done.includes(step.id);
          return (
            <li
              key={step.id}
              id={`passo-${step.id}`}
              className={clsx(
                "scroll-mt-36 rounded-2xl border p-5 transition",
                complete ? "border-accent/30 bg-accent/[0.04]" : "border-line bg-surface/50",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    className={clsx(
                      "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-[calc(13px*var(--ts))]",
                      complete ? "border-accent bg-accent text-accent-ink" : "border-line-strong text-fg-muted",
                    )}
                    aria-hidden="true"
                  >
                    {complete ? <Check size={16} /> : step.id}
                  </span>
                  <div>
                    <h2 className="t-card">{step.title[locale]}</h2>
                    <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
                      <Clock size={11} /> {copy.about} {step.minutes} {copy.minutes}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleStartStep(step.id)}
                  aria-pressed={complete}
                  className={clsx(
                    "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[calc(13px*var(--ts))] transition",
                    complete
                      ? "border-accent/40 bg-accent/10 text-accent"
                      : "border-line text-fg-muted hover:border-line-strong hover:text-fg",
                  )}
                >
                  {complete ? <Check size={13} /> : null}
                  {complete ? copy.done : copy.mark}
                </button>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div>
                  <p className="kicker">{copy.what}</p>
                  <p className="t-small mt-1">{step.what[locale]}</p>
                  <p className="kicker mt-3">{copy.why}</p>
                  <p className="t-small mt-1">{step.why[locale]}</p>
                </div>
                <div>
                  <p className="kicker">{copy.steps}</p>
                  <ul className="mt-1.5 space-y-1.5">
                    {step.do.map((item) => (
                      <li key={item.text.pt} className="flex gap-2 text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
                        <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                        <span>
                          {item.text[locale]}
                          {item.href && (
                            <Link
                              href={item.href}
                              className="ml-1 inline-flex items-center gap-0.5 align-baseline text-accent hover:underline"
                            >
                              {item.label?.[locale] ?? copy.open} <ArrowUpRight size={11} />
                            </Link>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <p className="rounded-xl border border-ok/25 bg-ok/[0.05] px-3 py-2.5 text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
                  <span className="font-medium text-ok">{copy.verify} </span>
                  {step.verify[locale]}
                </p>
                <p className="rounded-xl border border-warn/25 bg-warn/[0.05] px-3 py-2.5 text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
                  <span className="font-medium text-warn">{copy.ifError} </span>
                  {step.ifError[locale]}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-5 flex items-start gap-2 rounded-xl border border-line bg-surface/40 px-4 py-3 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-faint">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-ok" />
        {copy.footer}
      </p>
    </div>
  );
}
