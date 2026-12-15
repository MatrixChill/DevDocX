import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Layers, ShieldCheck, Terminal, Wrench } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui";
import { getServerLocale } from "@/lib/locale-server";
import type { Locale } from "@/lib/i18n";
import {
  AGENT_OPTIONS,
  AUTONOMY_OPTIONS,
  FRAMEWORK_OPTIONS,
  GOAL_OPTIONS,
  LANGUAGE_OPTIONS,
  PROJECT_OPTIONS,
  SECURITY_OPTIONS,
  TESTS_OPTIONS,
  agentFiles,
  buildAgentConfig,
  implementationPlan,
  mainPrompt,
  validationChecklist,
  type AgentConfigInput,
  type AgentId,
  type AgentLanguage,
  type AgentFramework,
  type AgentProject,
  type AgentGoal,
  type AgentAutonomy,
  type AgentSecurity,
  type AgentTests,
} from "@/lib/agent-config";
import { buildStack } from "@/lib/stack-builder";
import { APIS } from "@/lib/data/apis";
import { SDKS } from "@/lib/data/sdks";
import { SERVICES } from "@/lib/data/services";

const COPY = {
  pt: {
    kicker: "Environment Builder",
    title: "Um ambiente coerente, antes de instalares nada.",
    intro:
      "Escolhe o sistema, a stack, o editor, o agente e os extras. O DevDocX compõe uma lista de ferramentas, uma ordem de configuração, uma checklist e um prompt. Não instala nem executa comandos.",
    build: "Gerar ambiente",
    project: "Tipo de projeto",
    language: "Linguagem",
    framework: "Framework",
    os: "Sistema",
    editor: "Editor",
    database: "Base de dados",
    packageManager: "Gestor de pacotes",
    agent: "Agente de IA",
    goal: "Objetivo",
    autonomy: "Autonomia",
    security: "Segurança",
    tests: "Testes",
    api: "API opcional",
    sdk: "SDK opcional",
    service: "Serviço opcional",
    none: "Nenhum",
    result: "Ambiente recomendado",
    tools: "Ferramentas base",
    extras: "Extras escolhidos",
    configSteps: "Ordem de configuração",
    checklist: "Checklist",
    files: "Ficheiros de configuração confirmados",
    unconfirmed: "Sem formato confirmado: fica em prosa, não inventamos um ficheiro.",
    prompt: "Prompt para o agente",
    plan: "Plano de desenvolvimento",
    noInstall: "Nada é instalado por esta página. Os comandos abaixo são oficiais e exigem a tua ação.",
    copyPrompt: "Copiar prompt",
    gaps: "Lacunas declaradas",
    notes: "Notas do builder",
    agentLink: "Abrir o configurador completo",
  },
  en: {
    kicker: "Environment Builder",
    title: "A coherent environment, before you install anything.",
    intro:
      "Choose the system, stack, editor, agent and extras. DevDocX composes a tool list, a setup order, a checklist and a prompt. It installs and runs nothing.",
    build: "Build environment",
    project: "Project type",
    language: "Language",
    framework: "Framework",
    os: "System",
    editor: "Editor",
    database: "Database",
    packageManager: "Package manager",
    agent: "AI agent",
    goal: "Goal",
    autonomy: "Autonomy",
    security: "Security",
    tests: "Tests",
    api: "Optional API",
    sdk: "Optional SDK",
    service: "Optional service",
    none: "None",
    result: "Recommended environment",
    tools: "Base tools",
    extras: "Chosen extras",
    configSteps: "Setup order",
    checklist: "Checklist",
    files: "Confirmed configuration files",
    unconfirmed: "No confirmed format: it stays in prose, we do not invent a file.",
    prompt: "Agent prompt",
    plan: "Development plan",
    noInstall: "This page installs nothing. The commands below are official and require your action.",
    copyPrompt: "Copy prompt",
    gaps: "Declared gaps",
    notes: "Builder notes",
    agentLink: "Open the full configurator",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === "en";
  return {
    title: en ? "Environment Builder" : "Environment Builder",
    description: en
      ? "Build a coherent development environment from real catalogue entries, with setup order, checklist and agent prompt."
      : "Monta um ambiente de desenvolvimento coerente com entradas reais, ordem de configuração, checklist e prompt.",
    alternates: { canonical: "/environment" },
  };
}

type Params = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function option<T extends string>(value: string, allowed: readonly { id: T }[], fallback: T): T {
  return allowed.some((entry) => entry.id === value) ? (value as T) : fallback;
}

export default async function EnvironmentPage({ searchParams }: { searchParams: Promise<Params> }) {
  const locale = await getServerLocale();
  const en = locale === "en";
  const copy = COPY[locale as Locale];
  const params = await searchParams;
  const built = params.project !== undefined;

  const project = option<AgentProject>(one(params.project, "web"), PROJECT_OPTIONS, "web");
  const input: AgentConfigInput = {
    agent: option<AgentId>(one(params.agent, "claude-code"), AGENT_OPTIONS, "claude-code"),
    language: option<AgentLanguage>(one(params.language, "typescript"), LANGUAGE_OPTIONS, "typescript"),
    framework: option<AgentFramework>(one(params.framework, "next"), FRAMEWORK_OPTIONS, "next"),
    project,
    goal: option<AgentGoal>(one(params.goal, "prototype"), GOAL_OPTIONS, "prototype"),
    autonomy: option<AgentAutonomy>(one(params.autonomy, "balanced"), AUTONOMY_OPTIONS, "balanced"),
    security: option<AgentSecurity>(one(params.security, "strict"), SECURITY_OPTIONS, "strict"),
    tests: option<AgentTests>(one(params.tests, "e2e"), TESTS_OPTIONS, "e2e"),
    style: "none",
    name: "DevDocX environment",
  };
  const config = built ? buildAgentConfig(input) : null;
  const stack = built
    ? buildStack({ project, budget: "zero", os: one(params.os, "windows"), language: input.language === "any" ? "any" : input.language, experience: "intermediate", style: "none" }, locale as Locale)
    : null;
  const api = APIS.find((entry) => entry.id === one(params.api, ""));
  const sdk = SDKS.find((entry) => entry.id === one(params.sdk, ""));
  const service = SERVICES.find((entry) => entry.id === one(params.service, ""));
  const files = config ? agentFiles(config, locale as Locale) : [];
  const prompt = config ? mainPrompt(config, locale as Locale) : "";
  const checklistText = config ? validationChecklist(config, locale as Locale) : "";
  const checklist = checklistText.split("\n").map((line) => line.replace(/^[-*]\s*/, "").trim()).filter(Boolean);
  const plan = config ? implementationPlan(config, locale as Locale) : "";
  const extras = [
    api ? { name: api.name, url: api.docsUrl } : null,
    sdk ? { name: sdk.name, url: sdk.docsUrl } : null,
    service ? { name: service.name, url: service.url } : null,
  ].filter((entry): entry is { name: string; url: string } => Boolean(entry));

  return (
    <main className="mx-auto max-w-[1120px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><Wrench size={10} /> {copy.kicker}</span>
        <span className="badge"><ShieldCheck size={10} /> {en ? "Nothing is installed here" : "Nada é instalado aqui"}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[27ch] text-[clamp(2rem,4.4vw,3.2rem)]">{copy.title}</h1>
      <p className="mt-3 max-w-[72ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{copy.intro}</p>
      <p className="mt-2 max-w-[72ch] text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">{copy.noInstall}</p>

      <form action="/environment" method="get" className="mt-6 grid gap-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-3">
        <Select name="project" label={copy.project} value={project} options={PROJECT_OPTIONS.map((entry) => [entry.id, entry.label.split(" / ")[en ? 1 : 0] ?? entry.label])} />
        <Select name="language" label={copy.language} value={input.language} options={LANGUAGE_OPTIONS.map((entry) => [entry.id, entry.label.split(" / ")[en ? 1 : 0] ?? entry.label])} />
        <Select name="framework" label={copy.framework} value={input.framework} options={FRAMEWORK_OPTIONS.map((entry) => [entry.id, entry.label.split(" / ")[en ? 1 : 0] ?? entry.label])} />
        <Select name="os" label={copy.os} value={one(params.os, "windows")} options={[["windows", "Windows"], ["mac", "macOS"], ["linux", "Linux"]]} />
        <Select name="editor" label={copy.editor} value={one(params.editor, "vscode")} options={[["vscode", "Visual Studio Code"], ["zed", "Zed"], ["neovim", "Neovim"]]} />
        <Select name="database" label={copy.database} value={one(params.database, "postgres")} options={[["postgres", "PostgreSQL"], ["sqlite", "SQLite"], ["none", copy.none]]} />
        <Select name="packageManager" label={copy.packageManager} value={one(params.packageManager, "npm")} options={[["npm", "npm"], ["pnpm", "pnpm"], ["bun", "Bun"], ["pip", "pip"], ["uv", "uv"]]} />
        <Select name="agent" label={copy.agent} value={input.agent} options={AGENT_OPTIONS.map((entry) => [entry.id, entry.label])} />
        <Select name="goal" label={copy.goal} value={input.goal} options={GOAL_OPTIONS.map((entry) => [entry.id, entry.label.split(" / ")[en ? 1 : 0] ?? entry.label])} />
        <Select name="autonomy" label={copy.autonomy} value={input.autonomy} options={AUTONOMY_OPTIONS.map((entry) => [entry.id, entry.label.split(" / ")[en ? 1 : 0] ?? entry.label])} />
        <Select name="security" label={copy.security} value={input.security} options={SECURITY_OPTIONS.map((entry) => [entry.id, entry.label.split(" / ")[en ? 1 : 0] ?? entry.label])} />
        <Select name="tests" label={copy.tests} value={input.tests} options={TESTS_OPTIONS.map((entry) => [entry.id, entry.label.split(" / ")[en ? 1 : 0] ?? entry.label])} />
        <Select name="api" label={copy.api} value={api?.id ?? "none"} options={[["none", copy.none], ...APIS.slice(0, 20).map((entry) => [entry.id, entry.name] as [string, string])]} />
        <Select name="sdk" label={copy.sdk} value={sdk?.id ?? "none"} options={[["none", copy.none], ...SDKS.slice(0, 20).map((entry) => [entry.id, entry.name] as [string, string])]} />
        <Select name="service" label={copy.service} value={service?.id ?? "none"} options={[["none", copy.none], ...SERVICES.slice(0, 20).map((entry) => [entry.id, entry.name] as [string, string])]} />
        <div className="flex items-end sm:col-span-2 lg:col-span-3">
          <button className="library-cta" type="submit"><Layers size={14} /> {copy.build}</button>
        </div>
      </form>

      {!built && (
        <p className="mt-4 text-[calc(12px*var(--ts))] text-fg-faint">
          {en ? "The form uses GET, so the result has a shareable URL. Nothing was preselected for you." : "O formulário usa GET, por isso o resultado tem um URL partilhável. Nada foi pré-selecionado por ti."}
        </p>
      )}

      {built && config && stack && (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <section className="rounded-xl border border-line bg-surface p-4">
              <h2 className="kicker">{copy.result}</h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge tone="accent">{PROJECT_OPTIONS.find((entry) => entry.id === project)?.label}</Badge>
                <Badge>{input.language}</Badge>
                <Badge>{input.framework}</Badge>
                <Badge>{input.agent}</Badge>
                <Badge tone={input.security === "strict" ? "ok" : "neutral"}>{input.security}</Badge>
              </div>
              <p className="mt-2 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">{copy.noInstall}</p>
            </section>

            <section className="rounded-xl border border-line bg-surface p-4">
              <h2 className="kicker">{copy.tools}</h2>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {stack.roles.map((role) => (
                  <div key={role.role} className="rounded-lg border border-line bg-bg p-2.5">
                    <p className="text-[calc(11px*var(--ts))] uppercase tracking-wide text-fg-faint">{role.role}</p>
                    <ul className="mt-1 space-y-1">
                      {role.items.slice(0, 3).map((item) => (
                        <li key={item.slug} className="text-[calc(12px*var(--ts))]">
                          <Link href={`/resources/${item.slug}`} className="hover:text-accent">{item.name}</Link>
                          {item.install?.[0] && <span className="mt-0.5 block truncate font-mono text-[calc(10px*var(--ts))] text-fg-faint">{item.install[0].command}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {stack.notes.length > 0 && (
                <ul className="mt-3 space-y-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                  {stack.notes.map((note) => <li key={note}>— {note}</li>)}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-line bg-surface p-4">
              <h2 className="kicker">{copy.extras}</h2>
              {extras.length === 0 ? <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-faint">{copy.none}.</p> : (
                <ul className="mt-2 space-y-2">
                  {extras.map((entry) => (
                    <li key={`${entry.name}-${entry.url}`} className="rounded-lg border border-line bg-bg p-2.5 text-[calc(12px*var(--ts))]">
                      <span className="font-medium">{entry.name}</span>
                      <a href={entry.url} target="_blank" rel="noreferrer noopener" className="ml-2 inline-flex items-center gap-1 text-accent">{en ? "Official source" : "Fonte oficial"} <ArrowUpRight size={10} /></a>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-line bg-surface p-4">
              <h2 className="kicker">{copy.configSteps}</h2>
              <ol className="mt-2 space-y-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                <li>1. {en ? "Create the repository, the lockfile and the environment file." : "Cria o repositório, o lockfile e o ficheiro de ambiente."}</li>
                <li>2. {en ? "Install the language runtime and the chosen package manager." : "Instala o runtime da linguagem e o gestor de pacotes escolhido."}</li>
                <li>3. {en ? "Install the editor and only the extensions listed by the stack." : "Instala o editor e apenas as extensões listadas pela stack."}</li>
                <li>4. {en ? "Add the database, run migrations and confirm the connection with a local test." : "Adiciona a base de dados, corre migrações e confirma a ligação com um teste local."}</li>
                <li>5. {en ? "Configure the agent files from the confirmed formats below." : "Configura os ficheiros do agente a partir dos formatos confirmados abaixo."}</li>
                <li>6. {en ? "Run the project tests before adding a deployment service." : "Corre os testes do projeto antes de adicionar um serviço de deploy."}</li>
              </ol>
            </section>

            <section className="rounded-xl border border-line bg-surface p-4">
              <h2 className="kicker">{copy.checklist}</h2>
              <ul className="mt-2 space-y-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                {checklist.map((item) => <li key={item} className="flex gap-2"><CheckCircle2 size={13} className="mt-0.5 shrink-0 text-ok" />{item}</li>)}
              </ul>
            </section>

            <section className="rounded-xl border border-line bg-surface p-4">
              <h2 className="kicker">{copy.plan}</h2>
              <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-line bg-bg p-2.5 font-mono text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">{plan}</pre>
            </section>
          </div>

          <aside className="space-y-3">
            <section className="rounded-xl border border-line bg-surface p-4">
              <h2 className="kicker flex items-center gap-1.5"><Terminal size={12} /> {copy.files}</h2>
              <ul className="mt-2 space-y-1.5">
                {files.map((file) => (
                  <li key={file.id} className="rounded-lg border border-line bg-bg p-2 text-[calc(11px*var(--ts))]">
                    <span className="font-mono text-fg">{file.path}</span>
                    <span className={`ml-1 badge ${file.confirmed ? "badge--accent" : ""}`}>{file.confirmed ? (en ? "confirmed" : "confirmado") : (en ? "prose only" : "só prosa")}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[calc(10.5px*var(--ts))] leading-snug text-fg-faint">{copy.unconfirmed}</p>
              <Link href="/agents" className="mt-2 inline-flex text-[calc(11.5px*var(--ts))] text-accent hover:underline">{copy.agentLink} <ArrowUpRight size={11} /></Link>
            </section>
            <section className="rounded-xl border border-line bg-surface p-4">
              <h2 className="kicker">{copy.prompt}</h2>
              <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap rounded-lg border border-line bg-bg p-2.5 font-mono text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-muted">{prompt}</pre>
              <CopyButton value={`${prompt}\n\n${plan}\n\n${checklist.join("\n")}`} label={copy.copyPrompt} className="mt-2" />
            </section>
            {config.gaps.length > 0 && (
              <section className="rounded-xl border border-warn/30 bg-warn/[0.06] p-4">
                <h2 className="kicker">{copy.gaps}</h2>
                <ul className="mt-1 space-y-1 text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">{config.gaps.map((gap) => <li key={gap}>— {gap}</li>)}</ul>
              </section>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}

function Select({ name, label, value, options }: { name: string; label: string; value: string; options: readonly (readonly string[])[] }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="kicker">{label}</span>
      <select name={name} defaultValue={value} className="h-9 rounded-md border border-line bg-surface-2 px-2 text-[calc(12px*var(--ts))] outline-none focus:border-accent/50">
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </label>
  );
}
