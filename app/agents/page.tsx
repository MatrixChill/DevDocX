import type { Metadata } from "next";
import Link from "next/link";
import { AgentConfigurator } from "@/components/agents/agent-configurator";
import { getServerLocale } from "@/lib/locale-server";

export const metadata: Metadata = {
  title: "Configurador de agentes — DevDocX",
  description:
    "Escolhe agente, linguagem, framework, autonomia e requisitos de segurança e recebe skills, MCPs, prompts, instruções e ficheiros de configuração confirmados na documentação oficial. Nada é instalado nem executado.",
};

const COPY = {
  pt: {
    kicker: "Configurador de agentes",
    title: "Prepara o ecossistema completo do teu agente.",
    intro:
      "Escolhe o agente, a stack e as regras de trabalho. O DevDocX recomenda skills, servidores MCP e prompts a partir do catálogo real, distingue servidores locais, remotos e contentores, e gera apenas os formatos de configuração que a documentação oficial confirma.",
    notes: [
      "Cada recomendação indica o motivo e a licença. Quando nada corresponde, a lacuna é declarada em vez de preenchida à sorte.",
      "As exportações não contêm credenciais: os comandos mantêm os placeholders que a documentação usa.",
      "Podes guardar o conjunto no Workspace e continuar a partir do Build My Vision.",
    ],
    vision: "Abrir o Build My Vision",
    skills: "Ver a biblioteca de skills",
    mcps: "Ver os servidores MCP",
  },
  en: {
    kicker: "Agent configurator",
    title: "Prepare the agent's complete ecosystem.",
    intro:
      "Choose the agent, the stack and the working rules. DevDocX recommends skills, MCP servers and prompts from the real catalogue, separates local, remote and container servers, and emits only the configuration formats that official documentation confirms.",
    notes: [
      "Every recommendation states its reason and licence. When nothing matches, the gap is declared instead of filled at random.",
      "Exports carry no credentials: commands keep the placeholders the documentation uses.",
      "Save the set to the Workspace and continue from Build My Vision.",
    ],
    vision: "Open Build My Vision",
    skills: "Browse the skills library",
    mcps: "Browse MCP servers",
  },
} as const;

export default async function AgentsPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6">
      <p className="kicker">{copy.kicker}</p>
      <h1 className="mt-2 max-w-3xl text-[calc(30px*var(--ts))] font-semibold leading-tight tracking-tight">{copy.title}</h1>
      <p className="mt-3 max-w-3xl text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-[calc(13px*var(--ts))]">
        <Link href="/vision" className="rounded-md border border-accent/40 bg-accent/10 px-2.5 py-1 font-medium text-accent hover:bg-accent/15">
          {copy.vision}
        </Link>
        <Link href="/skills" className="rounded-md border border-line px-2.5 py-1 text-fg-muted hover:text-fg">
          {copy.skills}
        </Link>
        <Link href="/explore?categoria=integrations%2Fmcp" className="rounded-md border border-line px-2.5 py-1 text-fg-muted hover:text-fg">
          {copy.mcps}
        </Link>
      </div>

      <AgentConfigurator />

      <ul className="mt-6 grid gap-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted md:grid-cols-3">
        {copy.notes.map((note) => (
          <li key={note} className="rounded-md border border-line bg-surface p-3">{note}</li>
        ))}
      </ul>
    </div>
  );
}
