"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Download, FolderPlus, KeyRound, Plug, ShieldCheck } from "lucide-react";
import {
  AGENT_DEMO_INPUT,
  AGENT_OPTIONS,
  AUTONOMY_OPTIONS,
  FRAMEWORK_OPTIONS,
  GOAL_OPTIONS,
  LANGUAGE_OPTIONS,
  PROJECT_OPTIONS,
  SECURITY_OPTIONS,
  TESTS_OPTIONS,
  agentConfigJson,
  agentConfigMarkdown,
  agentFiles,
  buildAgentConfig,
  mainPrompt,
  type AgentConfigInput,
} from "@/lib/agent-config";
import { VISUAL_STYLES } from "@/lib/styles";
import { Badge } from "@/components/ui";
import { addItem, createProject, readWorkspace, writeWorkspace } from "@/lib/workspace";
import { useI18n } from "@/lib/i18n";

const COPY = {
  pt: {
    form: "Escolhas",
    name: "Nome do projeto",
    agent: "Agente",
    language: "Linguagem",
    framework: "Framework",
    project: "Tipo de projeto",
    goal: "Objetivo",
    autonomy: "Autonomia",
    security: "Segurança",
    tests: "Testes",
    style: "Estilo de interface",
    styleNone: "Sem estilo declarado",
    recommended: "Recomendado a partir do catálogo",
    skills: "Skills",
    mcps: "Servidores MCP",
    prompts: "Prompts",
    tools: "Ferramentas",
    why: "Porquê",
    gaps: "Lacunas declaradas",
    transport: { local: "local", remote: "remoto", container: "contentor" },
    auth: "requer autenticação",
    flow: "Fluxo",
    files: "Ficheiros e exportações",
    copy: "Copiar",
    copied: "Copiado",
    download: "Descarregar",
    save: "Guardar no Workspace",
    saved: "Guardado",
    open: "Abrir o Workspace",
    confirmed: "formato confirmado na documentação oficial",
    noInstall: "Nada é instalado nem executado. Os comandos mantêm os placeholders de credenciais.",
    empty: "Sem recomendações para esta combinação.",
  },
  en: {
    form: "Choices",
    name: "Project name",
    agent: "Agent",
    language: "Language",
    framework: "Framework",
    project: "Project type",
    goal: "Goal",
    autonomy: "Autonomy",
    security: "Security",
    tests: "Tests",
    style: "Interface style",
    styleNone: "No declared style",
    recommended: "Recommended from the catalogue",
    skills: "Skills",
    mcps: "MCP servers",
    prompts: "Prompts",
    tools: "Tools",
    why: "Why",
    gaps: "Declared gaps",
    transport: { local: "local", remote: "remote", container: "container" },
    auth: "needs authentication",
    flow: "Flow",
    files: "Files and exports",
    copy: "Copy",
    copied: "Copied",
    download: "Download",
    save: "Save to Workspace",
    saved: "Saved",
    open: "Open Workspace",
    confirmed: "format confirmed in the official documentation",
    noInstall: "Nothing is installed or executed. Commands keep their credential placeholders.",
    empty: "No recommendation for this combination.",
  },
} as const;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="kicker mb-1 block">{label}</span>
      {children}
    </label>
  );
}

const selectClass = "w-full rounded-md border border-line bg-surface-2 px-2 py-1.5 text-[calc(13px*var(--ts))] text-fg";

export function AgentConfigurator() {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const [input, setInput] = useState<AgentConfigInput>(AGENT_DEMO_INPUT);
  const [activeFile, setActiveFile] = useState("prompt");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const config = useMemo(() => buildAgentConfig(input), [input]);
  const files = useMemo(
    () => [
      { id: "prompt", path: "prompt-principal.md", label: locale === "en" ? "Main prompt" : "Prompt principal", content: mainPrompt(config, locale) },
      { id: "plan", path: "plano.md", label: locale === "en" ? "Plan" : "Plano", content: agentConfigMarkdown(config, locale) },
      ...agentFiles(config, locale),
      { id: "json", path: "agent-setup.json", label: "JSON", content: agentConfigJson(config) },
    ],
    [config, locale],
  );

  const current = files.find((file) => file.id === activeFile) ?? files[0]!;

  const set = <K extends keyof AgentConfigInput>(key: K, value: AgentConfigInput[K]) =>
    setInput((previous) => ({ ...previous, [key]: value }));

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const onDownload = () => {
    const blob = new Blob([current.content], { type: current.id === "json" ? "application/json" : "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = current.path.split("/").pop() ?? "devdocx.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const onSave = () => {
    let state = createProject(readWorkspace(), {
      name: input.name || (locale === "en" ? "Agent setup" : "Configuração de agente"),
      summary: `${input.agent} · ${input.language} · ${input.framework} · ${input.project}`,
    });
    const projectId = state.projects[state.projects.length - 1]?.id;
    if (projectId) {
      for (const skill of config.skills) {
        state = addItem(state, projectId, { kind: "skill", title: skill.resource.name, slug: skill.resource.slug, url: skill.resource.url, note: skill.why });
      }
      for (const mcp of config.mcps) {
        state = addItem(state, projectId, { kind: "extension", title: mcp.resource.name, slug: mcp.resource.slug, url: mcp.resource.url, note: `${mcp.transport}${mcp.auth ? " · auth" : ""}` });
      }
      for (const prompt of config.prompts) {
        state = addItem(state, projectId, { kind: "prompt", title: prompt.title, slug: prompt.slug });
      }
      state = addItem(state, projectId, { kind: "note", title: locale === "en" ? "Agent instructions" : "Instruções do agente", note: current.content.slice(0, 900) });
    }
    writeWorkspace(state);
    setSaved(true);
  };

  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-[300px_1fr]">
      <form className="space-y-3 rounded-lg border border-line bg-surface p-4" onSubmit={(event) => event.preventDefault()}>
        <h2 className="kicker">{copy.form}</h2>
        <Field label={copy.name}>
          <input aria-label={copy.name} value={input.name} onChange={(event) => set("name", event.target.value)} className={selectClass} />
        </Field>
        <Field label={copy.agent}>
          <select aria-label={copy.agent} value={input.agent} onChange={(event) => set("agent", event.target.value as AgentConfigInput["agent"])} className={selectClass}>
            {AGENT_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label={copy.language}>
            <select aria-label={copy.language} value={input.language} onChange={(event) => set("language", event.target.value as AgentConfigInput["language"])} className={selectClass}>
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </Field>
          <Field label={copy.framework}>
            <select aria-label={copy.framework} value={input.framework} onChange={(event) => set("framework", event.target.value as AgentConfigInput["framework"])} className={selectClass}>
              {FRAMEWORK_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label={copy.project}>
            <select aria-label={copy.project} value={input.project} onChange={(event) => set("project", event.target.value as AgentConfigInput["project"])} className={selectClass}>
              {PROJECT_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </Field>
          <Field label={copy.goal}>
            <select aria-label={copy.goal} value={input.goal} onChange={(event) => set("goal", event.target.value as AgentConfigInput["goal"])} className={selectClass}>
              {GOAL_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label={copy.autonomy}>
          <select aria-label={copy.autonomy} value={input.autonomy} onChange={(event) => set("autonomy", event.target.value as AgentConfigInput["autonomy"])} className={selectClass}>
            {AUTONOMY_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label={copy.security}>
            <select aria-label={copy.security} value={input.security} onChange={(event) => set("security", event.target.value as AgentConfigInput["security"])} className={selectClass}>
              {SECURITY_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </Field>
          <Field label={copy.tests}>
            <select aria-label={copy.tests} value={input.tests} onChange={(event) => set("tests", event.target.value as AgentConfigInput["tests"])} className={selectClass}>
              {TESTS_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label={copy.style}>
          <select aria-label={copy.style} value={input.style} onChange={(event) => set("style", event.target.value)} className={selectClass}>
            <option value="none">{copy.styleNone}</option>
            {VISUAL_STYLES.map((style) => (
              <option key={style.id} value={style.id}>{style.name}</option>
            ))}
          </select>
        </Field>
        <p className="text-[calc(12px*var(--ts))] leading-relaxed text-fg-faint">{copy.noInstall}</p>
      </form>

      <div className="min-w-0 space-y-5">
        <section className="rounded-lg border border-line bg-surface p-4" aria-labelledby="agent-recommendations">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="agent-recommendations" className="kicker">{copy.recommended}</h2>
            <Badge tone="accent">{input.agent}</Badge>
            <Badge tone="outline">{input.language}</Badge>
            <Badge tone="outline">{input.framework}</Badge>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="mb-2 text-[calc(13px*var(--ts))] font-semibold">{copy.skills}</h3>
              {config.skills.length === 0 && <p className="text-[calc(12px*var(--ts))] text-fg-muted">{copy.empty}</p>}
              <ul className="space-y-2">
                {config.skills.map(({ resource, why }) => (
                  <li key={resource.slug} className="rounded-md border border-line bg-surface-2/60 p-2.5">
                    <Link href={`/recursos/${resource.slug}`} className="text-[calc(13px*var(--ts))] font-medium hover:text-accent">
                      {resource.name}
                    </Link>
                    <p className="mt-1 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{resource.summary}</p>
                    <p className="mt-1 text-[calc(11px*var(--ts))] text-fg-faint">{copy.why}: {why} · {resource.license}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-2 text-[calc(13px*var(--ts))] font-semibold">{copy.mcps}</h3>
              {config.mcps.length === 0 && <p className="text-[calc(12px*var(--ts))] text-fg-muted">{copy.empty}</p>}
              <ul className="space-y-2">
                {config.mcps.map(({ resource, transport, why, auth }) => (
                  <li key={resource.slug} className="rounded-md border border-line bg-surface-2/60 p-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link href={`/recursos/${resource.slug}`} className="text-[calc(13px*var(--ts))] font-medium hover:text-accent">
                        {resource.name}
                      </Link>
                      <Badge tone={transport === "remote" ? "copper" : "neutral"}>{copy.transport[transport]}</Badge>
                      {auth && <Badge tone="warn"><KeyRound size={10} /> {copy.auth}</Badge>}
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-[calc(11px*var(--ts))] text-fg-faint" aria-label={copy.flow}>
                      <span className="inline-flex items-center gap-1 rounded border border-line px-1.5 py-0.5">{input.agent}</span>
                      <ArrowRight size={11} />
                      <span className="inline-flex items-center gap-1 rounded border border-line px-1.5 py-0.5"><Plug size={10} /> {copy.transport[transport]}</span>
                      <ArrowRight size={11} />
                      <span className="inline-flex items-center gap-1 rounded border border-line px-1.5 py-0.5">{why || "context"}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="mb-2 text-[calc(13px*var(--ts))] font-semibold">{copy.prompts}</h3>
              <ul className="space-y-1.5">
                {config.prompts.map((prompt) => (
                  <li key={prompt.slug} className="text-[calc(12px*var(--ts))]">
                    <Link href={`/prompts/${prompt.slug}`} className="hover:text-accent">{prompt.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 text-[calc(13px*var(--ts))] font-semibold">{copy.tools}</h3>
              <ul className="flex flex-wrap gap-1.5">
                {config.tools.map((tool) => (
                  <li key={tool.slug}>
                    <Link href={`/recursos/${tool.slug}`}>
                      <Badge tone="outline">{tool.name}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {config.gaps.length > 0 && (
            <div className="mt-4 rounded-md border border-warn/30 bg-warn/5 p-2.5">
              <p className="kicker mb-1">{copy.gaps}</p>
              <ul className="list-disc space-y-1 pl-4 text-[calc(12px*var(--ts))] text-fg-muted">
                {config.gaps.map((gap) => <li key={gap}>{gap}</li>)}
              </ul>
            </div>
          )}
        </section>

        <section className="rounded-lg border border-line bg-surface" aria-labelledby="agent-files">
          <div className="flex flex-wrap items-center gap-1 border-b border-line p-2">
            <h2 id="agent-files" className="kicker mr-2">{copy.files}</h2>
            {files.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => setActiveFile(file.id)}
                aria-pressed={file.id === activeFile}
                className={`rounded-md px-2.5 py-1 text-[calc(12px*var(--ts))] transition ${file.id === activeFile ? "bg-accent/12 text-accent" : "text-fg-muted hover:text-fg"}`}
              >
                {file.label}
              </button>
            ))}
            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={onCopy} className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg">
                {copied ? <Check size={11} className="text-accent" /> : <Copy size={11} />} {copied ? copy.copied : copy.copy}
              </button>
              <button type="button" onClick={onDownload} className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg">
                <Download size={11} /> {copy.download}
              </button>
              <button type="button" onClick={onSave} className="inline-flex items-center gap-1.5 rounded-md border border-accent/40 bg-accent/10 px-2 py-1 text-[calc(12px*var(--ts))] font-medium text-accent hover:bg-accent/15">
                <FolderPlus size={11} /> {saved ? copy.saved : copy.save}
              </button>
            </div>
          </div>
          <p className="border-b border-line px-4 py-2 text-[calc(11px*var(--ts))] text-fg-faint">
            <ShieldCheck size={11} className="mr-1 inline" />
            {current.path}
          </p>
          <pre className="max-h-[460px] overflow-auto p-4 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
            <code>{current.content}</code>
          </pre>
        </section>

        {saved && (
          <p className="text-[calc(12px*var(--ts))] text-fg-muted">
            {copy.saved}.{" "}
            <Link href="/workspace" className="text-accent underline underline-offset-2">{copy.open}</Link>.
          </p>
        )}
      </div>
    </div>
  );
}
