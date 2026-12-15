/**
 * Agent configurator: a deterministic composer for a coding-agent setup.
 *
 * It reads the real catalogue (skills, MCP servers, prompts) and produces a
 * plan plus configuration files. Nothing is installed or executed, and no
 * credential is ever written: commands keep their documented placeholders.
 *
 * Config formats are emitted only for agents whose official documentation
 * confirms them:
 * - Claude Code: `CLAUDE.md`, `.mcp.json` (`mcpServers`), `.claude/settings.json`.
 * - Codex: `AGENTS.md`, `.codex/config.toml` (`[mcp_servers.<name>]`).
 * - Cursor: `.cursor/rules/*.mdc` (frontmatter), `.cursor/mcp.json`.
 * - OpenCode: `opencode.json` (`mcp.servers`, `type: local | remote`).
 *
 * Anything else is described in prose instead of being invented.
 */

import { RESOURCES, RESOURCE_BY_SLUG } from "@/lib/catalog";
import { PROMPTS } from "@/lib/prompts";
import { STYLE_BY_ID } from "@/lib/styles";
import type { Resource } from "@/lib/types";
import type { Prompt } from "@/lib/prompts";
import type { Locale } from "@/lib/i18n";

export type AgentId = "claude-code" | "codex" | "cursor" | "opencode";
export type AgentLanguage = "typescript" | "python" | "csharp" | "rust" | "go" | "java" | "cpp" | "any";
export type AgentFramework =
  | "next"
  | "react"
  | "vue"
  | "svelte"
  | "angular"
  | "fastapi"
  | "dotnet"
  | "tauri"
  | "electron"
  | "expo"
  | "godot"
  | "three"
  | "none";
export type AgentProject = "web" | "api" | "desktop" | "mobile" | "game" | "design" | "ai";
export type AgentGoal = "prototype" | "launch" | "scale";
export type AgentAutonomy = "assisted" | "balanced" | "autonomous";
export type AgentSecurity = "standard" | "strict";
export type AgentTests = "none" | "unit" | "e2e";

export type AgentConfigInput = {
  agent: AgentId;
  language: AgentLanguage;
  framework: AgentFramework;
  project: AgentProject;
  goal: AgentGoal;
  autonomy: AgentAutonomy;
  security: AgentSecurity;
  tests: AgentTests;
  style: string;
  name: string;
};

export const AGENT_OPTIONS: { id: AgentId; label: string; homepage: string }[] = [
  { id: "claude-code", label: "Claude Code", homepage: "https://code.claude.com/docs/en/claude-directory" },
  { id: "codex", label: "Codex", homepage: "https://developers.openai.com/codex/mcp" },
  { id: "cursor", label: "Cursor", homepage: "https://cursor.com/docs/context/rules" },
  { id: "opencode", label: "OpenCode", homepage: "https://opencode.ai/docs/mcp-servers" },
];

export const LANGUAGE_OPTIONS: { id: AgentLanguage; label: string }[] = [
  { id: "typescript", label: "TypeScript" },
  { id: "python", label: "Python" },
  { id: "csharp", label: "C#" },
  { id: "rust", label: "Rust" },
  { id: "go", label: "Go" },
  { id: "java", label: "Java" },
  { id: "cpp", label: "C++" },
  { id: "any", label: "Sem preferência / No preference" },
];

export const FRAMEWORK_OPTIONS: { id: AgentFramework; label: string }[] = [
  { id: "next", label: "Next.js" },
  { id: "react", label: "React" },
  { id: "vue", label: "Vue" },
  { id: "svelte", label: "Svelte" },
  { id: "angular", label: "Angular" },
  { id: "fastapi", label: "FastAPI" },
  { id: "dotnet", label: ".NET / ASP.NET Core" },
  { id: "tauri", label: "Tauri" },
  { id: "electron", label: "Electron" },
  { id: "expo", label: "Expo / React Native" },
  { id: "godot", label: "Godot" },
  { id: "three", label: "Three.js" },
  { id: "none", label: "Sem framework / None" },
];

export const PROJECT_OPTIONS: { id: AgentProject; label: string }[] = [
  { id: "web", label: "Site ou web app / Website" },
  { id: "api", label: "API / backend" },
  { id: "desktop", label: "App desktop / Desktop app" },
  { id: "mobile", label: "App mobile / Mobile app" },
  { id: "game", label: "Jogo / Game" },
  { id: "design", label: "Design system" },
  { id: "ai", label: "IA / agentes / AI agents" },
];

export const GOAL_OPTIONS: { id: AgentGoal; label: string }[] = [
  { id: "prototype", label: "Protótipo / Prototype" },
  { id: "launch", label: "Lançar / Launch" },
  { id: "scale", label: "Escala / Scale" },
];

export const AUTONOMY_OPTIONS: { id: AgentAutonomy; label: string }[] = [
  { id: "assisted", label: "Assistido: confirma antes de escrever / Assisted" },
  { id: "balanced", label: "Equilibrado: escreve, confirma antes de comandos / Balanced" },
  { id: "autonomous", label: "Autónomo: executa e reporta / Autonomous" },
];

export const SECURITY_OPTIONS: { id: AgentSecurity; label: string }[] = [
  { id: "standard", label: "Padrão / Standard" },
  { id: "strict", label: "Estrito: segredos e destrutivos bloqueados / Strict" },
];

export const TESTS_OPTIONS: { id: AgentTests; label: string }[] = [
  { id: "none", label: "Sem exigência declarada / None" },
  { id: "unit", label: "Unitários e typecheck / Unit" },
  { id: "e2e", label: "E2E no caminho principal / E2E" },
];

export type AgentConfig = {
  input: AgentConfigInput;
  skills: { resource: Resource; why: string }[];
  mcps: { resource: Resource; transport: "local" | "remote" | "container"; why: string; auth: boolean }[];
  prompts: Prompt[];
  tools: Resource[];
  gaps: string[];
};

const LANGUAGE_TAGS: Record<AgentLanguage, string[]> = {
  typescript: ["typescript", "javascript"],
  python: ["python"],
  csharp: ["csharp", "dotnet"],
  rust: ["rust"],
  go: ["go"],
  java: ["java"],
  cpp: ["cpp", "c-plus-plus"],
  any: [],
};

const FRAMEWORK_TAGS: Record<AgentFramework, string[]> = {
  next: ["nextjs", "next-js", "react"],
  react: ["react"],
  vue: ["vue"],
  svelte: ["svelte"],
  angular: ["angular"],
  fastapi: ["fastapi", "python"],
  dotnet: ["dotnet", "csharp"],
  tauri: ["tauri", "desktop"],
  electron: ["electron", "desktop"],
  expo: ["expo", "mobile", "react-native"],
  godot: ["godot", "gamedev"],
  three: ["threejs", "webgl", "graphics"],
  none: [],
};

const PROJECT_TAGS: Record<AgentProject, string[]> = {
  web: ["frontend", "web", "design"],
  api: ["backend", "api", "database"],
  desktop: ["desktop", "native"],
  mobile: ["mobile", "react-native"],
  game: ["game", "gamedev", "graphics"],
  design: ["design", "ui", "animation"],
  ai: ["agents", "ai", "mcp"],
};

const PROJECT_PROMPT_CATEGORY: Record<AgentProject, string> = {
  web: "web",
  api: "backend",
  desktop: "frontend",
  mobile: "mobile",
  game: "frontend",
  design: "design",
  ai: "agents",
};

/** MCP needs implied by the project, mapped to catalogue tags. */
const FRAMEWORK_LANGUAGES: Record<AgentFramework, string[]> = {
  next: ["typescript", "javascript"],
  react: ["typescript", "javascript"],
  vue: ["typescript", "javascript"],
  svelte: ["typescript", "javascript"],
  angular: ["typescript", "javascript"],
  expo: ["typescript", "javascript"],
  electron: ["typescript", "javascript"],
  three: ["typescript", "javascript"],
  dotnet: ["csharp"],
  godot: ["csharp"],
  fastapi: ["python"],
  tauri: ["rust", "typescript", "javascript"],
  none: [],
};

// Tags that name a framework itself, without the shared runtime tag ("react"),
// so an Expo skill is not treated as a Next.js skill.
const FRAMEWORK_SPECIFIC: Record<AgentFramework, string[]> = {
  next: ["nextjs", "next"],
  react: ["react", "reactjs"],
  vue: ["vue", "vuejs"],
  svelte: ["svelte", "sveltekit"],
  angular: ["angular"],
  expo: ["expo", "react-native"],
  electron: ["electron"],
  three: ["three", "threejs", "webgl"],
  dotnet: ["dotnet", "aspnet"],
  godot: ["godot"],
  fastapi: ["fastapi"],
  tauri: ["tauri"],
  none: [],
};

const PROJECT_MCP_TAGS: Record<AgentProject, string[]> = {
  web: ["browser", "design", "docs", "github"],
  api: ["database", "docs", "monitoring", "github"],
  desktop: ["files", "docs", "code-search", "github"],
  mobile: ["docs", "browser", "testing", "github"],
  game: ["3d", "files", "docs", "github"],
  design: ["figma", "design", "browser", "github"],
  ai: ["memory", "docs", "search", "github"],
};

function transportOf(resource: Resource): "local" | "remote" | "container" {
  const command = resource.install?.[0]?.command ?? "";
  if (/^https?:\/\//i.test(command)) return "remote";
  if (/docker/i.test(command)) return "container";
  return "local";
}

function needsAuth(resource: Resource): boolean {
  const text = `${resource.notes ?? ""} ${(resource.install ?? []).map((entry) => entry.command).join(" ")}`;
  return /token|chave|api[_ -]?key|oauth|credencia|access-token/i.test(text);
}

type Score = { primary: number; secondary: number; total: number };

/**
 * Two levels of relevance, deliberately not one bag of tags.
 *
 * A skill only matches when it shares the chosen language or framework. The
 * project type and visual style add weight but cannot create a match on their
 * own; otherwise "design" pulls in unrelated document skills for a Rust API.
 */
function scoreResource(resource: Resource, primary: string[], secondary: string[], agent: AgentId): Score {
  const pool = [...resource.tags, ...resource.compatibility];
  const primaryHits = primary.filter((tag) => pool.includes(tag)).length;
  const secondaryHits = secondary.filter((tag) => pool.includes(tag)).length;
  const compat = resource.compatibility.includes(agent) ? 1 : resource.compatibility.includes("any") ? 0.5 : 0;
  return { primary: primaryHits, secondary: secondaryHits, total: primaryHits * 3 + secondaryHits + compat };
}

function matchedTags(resource: Resource, wanted: string[]): string[] {
  const pool = [...resource.tags, ...resource.compatibility];
  return wanted.filter((tag) => pool.includes(tag)).slice(0, 3);
}

export function buildAgentConfig(input: AgentConfigInput): AgentConfig {
  const languageTags = LANGUAGE_TAGS[input.language];
  const frameworkTags = FRAMEWORK_TAGS[input.framework];
  const frameworkApplies =
    FRAMEWORK_LANGUAGES[input.framework]?.includes(input.language) ?? false;
  // Language first: a Rust project must never be handed Next.js skills just
  // because the framework selector still says Next.js.
  const primary =
    languageTags.length > 0
      ? [...languageTags, ...(frameworkApplies ? frameworkTags : [])]
      : frameworkTags;
  const secondary = [
    ...(languageTags.length > 0 && !frameworkApplies ? frameworkTags : []),
    ...PROJECT_TAGS[input.project],
    ...(input.style !== "none" ? [input.style] : []),
  ];
  const hasPrimary = primary.length > 0;

  const skillPool = RESOURCES.filter((resource) => resource.category === "integrations/skills").map((resource) => ({
    resource,
    score: scoreResource(resource, primary, secondary, input.agent),
  }));
  const byDomain = skillPool.filter((entry) => (hasPrimary ? entry.score.primary > 0 : entry.score.secondary > 0));
  // Catalogue skills do not all carry language tags. Falling back to the project
  // domain is labelled as such instead of pretending it matched the language.
  const fallbackSkills = byDomain.length > 0 ? byDomain : skillPool.filter((entry) => entry.score.secondary > 0);
  // When the framework genuinely applies, prefer skills written for it over
  // skills that only share the runtime (Expo skills for a Next.js project).
  const specific = FRAMEWORK_SPECIFIC[input.framework];
  const otherFrameworks = Object.entries(FRAMEWORK_SPECIFIC)
    .filter(([id]) => id !== input.framework && id !== "none")
    .flatMap(([, tags]) => tags);
  const frameworkSkills = frameworkApplies
    ? fallbackSkills.filter((entry) => matchedTags(entry.resource, specific).length > 0)
    : [];
  const neutralSkills = fallbackSkills.filter(
    (entry) => matchedTags(entry.resource, otherFrameworks).length === 0,
  );
  const skillMatches = frameworkApplies
    ? [...frameworkSkills, ...neutralSkills.filter((entry) => !frameworkSkills.includes(entry))]
    : fallbackSkills;
  const skills = skillMatches
    .sort((a, b) => b.score.total - a.score.total || a.resource.name.localeCompare(b.resource.name))
    .slice(0, 6)
    .map((entry) => ({
      resource: entry.resource,
      why:
        entry.score.primary > 0
          ? matchedTags(entry.resource, primary).join(", ")
          : `domínio: ${matchedTags(entry.resource, secondary).join(", ")}`,
    }));

  const mcpWanted = PROJECT_MCP_TAGS[input.project];
  const mcps = RESOURCES.filter((resource) => resource.category === "integrations/mcp")
    .map((resource) => ({
      resource,
      score: scoreResource(resource, mcpWanted, primary, input.agent),
      installable: (resource.install?.length ?? 0) > 0,
    }))
    .filter((entry) => entry.score.primary > 0)
    .sort(
      (a, b) =>
        Number(b.installable) - Number(a.installable) ||
        b.score.total - a.score.total ||
        a.resource.name.localeCompare(b.resource.name),
    )
    .slice(0, 4)
    .map((entry) => ({
      resource: entry.resource,
      transport: transportOf(entry.resource),
      why: matchedTags(entry.resource, mcpWanted).join(", ") || "fonte de contexto",
      auth: needsAuth(entry.resource),
    }));

  const category = PROJECT_PROMPT_CATEGORY[input.project];
  const prompts = PROMPTS.filter((prompt) => prompt.compat.includes(input.agent) || prompt.compat.includes("any"))
    .map((prompt) => ({
      prompt,
      score: (prompt.category === category ? 4 : 0) + (prompt.compat.includes(input.agent) ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.prompt.slug.localeCompare(b.prompt.slug))
    .slice(0, 3)
    .map((entry) => entry.prompt);

  const tools = RESOURCES.filter((resource) => ["development/ide", "development/frameworks", "development/runtimes", "development/testing", "development/databases"].includes(resource.category))
    .map((resource) => ({ resource, score: scoreResource(resource, primary, secondary, input.agent) }))
    .filter((entry) => (hasPrimary ? entry.score.primary > 0 : entry.score.secondary > 0))
    .sort((a, b) => b.score.total - a.score.total || a.resource.name.localeCompare(b.resource.name))
    .slice(0, 5)
    .map((entry) => entry.resource);

  const gaps: string[] = [];
  if (skills.length === 0) gaps.push("Nenhuma skill verificada corresponde a esta combinação.");
  if (mcps.length === 0) gaps.push("Nenhum servidor MCP do catálogo corresponde a este tipo de projeto.");
  if (input.language === "cpp") gaps.push("C++ ainda não tem skill dedicada no catálogo; as relações acima vêm do framework e do tipo de projeto.");

  return { input, skills, mcps, prompts, tools, gaps };
}

/* ------------------------------------------------------------- instructions */

function agentName(agent: AgentId): string {
  return AGENT_OPTIONS.find((option) => option.id === agent)?.label ?? agent;
}

export function agentInstructions(config: AgentConfig, locale: Locale = "pt"): string {
  const en = locale === "en";
  const { input } = config;
  const style = input.style !== "none" ? STYLE_BY_ID.get(input.style)?.name ?? input.style : null;
  const autonomy = {
    assisted: en ? "Ask before writing files or running commands." : "Pergunta antes de escrever ficheiros ou correr comandos.",
    balanced: en ? "Write code directly; ask before commands that touch the system." : "Escreve código diretamente; pergunta antes de comandos que tocam no sistema.",
    autonomous: en ? "Work through the plan and report each verified step." : "Avança pelo plano e reporta cada passo verificado.",
  }[input.autonomy];
  const lines = [
    `# ${en ? "Working agreement" : "Acordo de trabalho"} — ${input.name || (en ? "project" : "projeto")}`,
    "",
    `${en ? "Agent" : "Agente"}: ${agentName(input.agent)}`,
    `${en ? "Language" : "Linguagem"}: ${input.language}`,
    `${en ? "Framework" : "Framework"}: ${input.framework}`,
    `${en ? "Project" : "Projeto"}: ${input.project}`,
    `${en ? "Goal" : "Objetivo"}: ${input.goal}`,
    style ? `${en ? "Visual style" : "Estilo visual"}: ${style}` : "",
    "",
    `## ${en ? "Rules" : "Regras"}`,
    `- ${autonomy}`,
    en ? "- Read the existing code before writing; preserve working routes, data and conventions." : "- Lê o código existente antes de escrever; preserva rotas, dados e convenções que funcionam.",
    en ? "- Confirm APIs and versions in official documentation; never invent endpoints or props." : "- Confirma APIs e versões na documentação oficial; não inventes endpoints nem props.",
    en ? "- No secrets in code, logs or prompts. No destructive commands without confirmation." : "- Sem segredos no código, nos logs ou nos prompts. Sem comandos destrutivos sem confirmação.",
    input.tests !== "none"
      ? en
        ? "- Every change ends with the declared test command and its real output."
        : "- Cada alteração termina com o comando de teste declarado e a saída real."
      : en
        ? "- State explicitly when a change has no automated check."
        : "- Diz explicitamente quando uma alteração não tem verificação automática.",
    input.security === "strict"
      ? en
        ? "- Never read `.env*`, never print tokens, never weaken authentication or validation."
        : "- Nunca lê `.env*`, nunca imprime tokens e nunca enfraquece autenticação ou validação."
      : "",
    en ? "- Finish with what was verified and what was not. A green test is not proof of correctness." : "- Termina com o que foi verificado e o que não foi. Um teste verde não prova correção.",
    "",
    `## ${en ? "Skills to consult" : "Skills a consultar"}`,
    ...(config.skills.length
      ? config.skills.map(({ resource }) => `- ${resource.name} — ${resource.url} (${en ? "read SKILL.md and permissions first" : "lê o SKILL.md e as permissões primeiro"})`)
      : [en ? "- None." : "- Nenhuma."]),
    "",
    `## ${en ? "MCP servers" : "Servidores MCP"}`,
    ...(config.mcps.length
      ? config.mcps.map(({ resource, transport, auth }) => `- ${resource.name} (${transport}${auth ? `, ${en ? "needs auth" : "requer autenticação"}` : ""}) — ${resource.url}`)
      : [en ? "- None." : "- Nenhum."]),
    "",
    `## ${en ? "Definition of done" : "Definição de concluído"}`,
    en ? "- The main path runs, not just compiles." : "- O caminho principal corre, não apenas compila.",
    en ? "- No test weakened, no assertion removed to make it pass." : "- Nenhum teste enfraquecido, nenhuma asserção removida para passar.",
    en ? "- The final message lists commands run and remaining limitations." : "- A mensagem final lista os comandos executados e as limitações restantes.",
  ];
  return lines.filter((line, index) => line !== "" || lines[index - 1] !== "").join("\n");
}

export function mainPrompt(config: AgentConfig, locale: Locale = "pt"): string {
  const en = locale === "en";
  const { input } = config;
  const style = input.style !== "none" ? STYLE_BY_ID.get(input.style)?.name ?? input.style : null;
  return [
    `# ${en ? "Project brief" : "Brief do projeto"} — ${input.name || (en ? "untitled" : "sem nome")}`,
    "",
    en
      ? `Build with ${input.framework === "none" ? input.language : input.framework} on ${input.language}, as a ${input.project} project. Goal: ${input.goal}.`
      : `Constrói com ${input.framework === "none" ? input.language : input.framework} em ${input.language}, como projeto de tipo ${input.project}. Objetivo: ${input.goal}.`,
    style ? (en ? `Visual direction: ${style}.` : `Direção visual: ${style}.`) : "",
    "",
    `## ${en ? "Scope" : "Âmbito"}`,
    en ? "Deliver the smallest complete main path first. Write down what stays out before starting." : "Entrega primeiro o caminho principal completo mais pequeno. Escreve o que fica de fora antes de começar.",
    "",
    `## ${en ? "Method" : "Método"}`,
    en
      ? "1. Read the repository and list the files you will touch.\n2. Implement one vertical slice with real data or an explicit fixture.\n3. Run the declared checks and paste the output.\n4. Report limitations and the next concrete step."
      : "1. Lê o repositório e lista os ficheiros que vais tocar.\n2. Implementa uma fatia vertical com dados reais ou um fixture explícito.\n3. Corre as verificações declaradas e cola a saída.\n4. Reporta limitações e o próximo passo concreto.",
    "",
    `## ${en ? "Acceptance" : "Aceitação"}`,
    en ? "- The main path works at runtime.\n- Keyboard and reduced motion respected.\n- No new paid dependency without justification." : "- O caminho principal funciona em execução.\n- Teclado e movimento reduzido respeitados.\n- Nenhuma dependência paga nova sem justificação.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function implementationPlan(config: AgentConfig, locale: Locale = "pt"): string {
  const en = locale === "en";
  const { input } = config;
  const steps = [
    en ? "Pin the scope in one sentence and list what is excluded." : "Fixar o âmbito numa frase e listar o que fica de fora.",
    en ? "Prepare the environment with the official commands of each tool." : "Preparar o ambiente com os comandos oficiais de cada ferramenta.",
    en ? "Implement one vertical slice, with error and empty states." : "Implementar uma fatia vertical, com estados de erro e vazio.",
    en ? "Add the chosen skills' conventions without pasting them blindly." : "Aplicar as convenções das skills escolhidas sem as colar às cegas.",
    en ? "Connect only the MCP servers the task actually needs." : "Ligar apenas os servidores MCP de que a tarefa precisa mesmo.",
    input.tests === "none"
      ? en
        ? "Declare the absence of automated checks and the manual path used."
        : "Declarar a ausência de verificações automáticas e o percurso manual usado."
      : en
        ? "Run typecheck, lint and tests; paste the real output."
        : "Correr typecheck, lint e testes; colar a saída real.",
    input.security === "strict"
      ? en
        ? "Review permissions, secrets and origins before any deploy."
        : "Rever permissões, segredos e origens antes de qualquer deploy."
      : en
        ? "Review the diff for scope creep before closing."
        : "Rever o diff para detetar âmbito a mais antes de fechar.",
  ];
  return [`# ${en ? "Plan" : "Plano"} — ${config.input.name || (en ? "project" : "projeto")}`, "", ...steps.map((step, index) => `${index + 1}. ${step}`), ""].join("\n");
}

export function validationChecklist(config: AgentConfig, locale: Locale = "pt"): string {
  const en = locale === "en";
  const base = [
    en ? "Every file named in the plan exists and no unrelated file changed." : "Cada ficheiro nomeado no plano existe e nenhum ficheiro alheio mudou.",
    en ? "Each recommended skill was read before being enabled; licence checked." : "Cada skill recomendada foi lida antes de ativar; licença verificada.",
    en ? "Each MCP server runs with the narrowest credentials that work." : "Cada servidor MCP corre com as credenciais mais estreitas que funcionam.",
    en ? "No secret, token or personal path appears in the exported files." : "Nenhum segredo, token ou caminho pessoal aparece nos ficheiros exportados.",
  ];
  if (config.input.tests !== "none") base.push(en ? "The declared test command was run and its output recorded." : "O comando de teste declarado foi executado e a saída registada.");
  if (config.input.security === "strict") base.push(en ? "`.env*` is denied to the agent and destructive commands require confirmation." : "`.env*` está negado ao agente e os comandos destrutivos exigem confirmação.");
  if (config.input.goal !== "prototype") base.push(en ? "Rollback path and error states are documented." : "Plano de reversão e estados de erro documentados.");
  return [`# ${en ? "Validation" : "Validação"}`, "", ...base.map((item) => `- [ ] ${item}`), ""].join("\n");
}

/* --------------------------------------------------------------- configs */

function slugKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

type McpCommand = { name: string; transport: "local" | "remote" | "container"; command: string[]; url?: string };

function commandsFor(config: AgentConfig): McpCommand[] {
  const result: McpCommand[] = [];
  for (const { resource, transport } of config.mcps) {
    const raw = resource.install?.[0]?.command ?? "";
    if (transport === "remote") {
      result.push({ name: slugKey(resource.name), transport, command: [], url: raw });
      continue;
    }
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length > 0) result.push({ name: slugKey(resource.name), transport, command: parts });
  }
  return result;
}

export type AgentFile = { id: string; path: string; label: string; content: string; confirmed: boolean; source: string };

export function agentFiles(config: AgentConfig, locale: Locale = "pt"): AgentFile[] {
  const en = locale === "en";
  const instructions = agentInstructions(config, locale);
  const commands = commandsFor(config);
  const allow = ["Bash(npm run typecheck)", "Bash(npm run lint)", "Bash(npm run test *)", "Read(./src/**)"];
  const deny = config.input.security === "strict" ? ["Read(./.env)", "Read(./.env.*)", "Bash(rm -rf *)", "Bash(git push *)"] : ["Read(./.env)"];
  const files: AgentFile[] = [];

  if (config.input.agent === "claude-code") {
    files.push({ id: "claude-md", path: "CLAUDE.md", label: "CLAUDE.md", content: instructions, confirmed: true, source: "https://code.claude.com/docs/en/claude-directory" });
    files.push({
      id: "mcp-json",
      path: ".mcp.json",
      label: ".mcp.json",
      content: JSON.stringify(
        {
          mcpServers: Object.fromEntries(
            commands.map((entry) => [
              entry.name,
              entry.transport === "remote"
                ? { type: "http", url: entry.url }
                : { command: entry.command[0], args: entry.command.slice(1) },
            ]),
          ),
        },
        null,
        2,
      ),
      confirmed: true,
      source: "https://code.claude.com/docs/en/mcp",
    });
    files.push({
      id: "settings",
      path: ".claude/settings.json",
      label: ".claude/settings.json",
      content: JSON.stringify({ permissions: { allow, deny } }, null, 2),
      confirmed: true,
      source: "https://code.claude.com/docs/en/settings",
    });
  }

  if (config.input.agent === "codex") {
    files.push({ id: "agents-md", path: "AGENTS.md", label: "AGENTS.md", content: instructions, confirmed: true, source: "https://developers.openai.com/codex/mcp" });
    const blocks = commands
      .filter((entry) => entry.transport !== "remote")
      .map((entry) => `[mcp_servers.${entry.name}]\ncommand = ${JSON.stringify(entry.command[0])}\nargs = ${JSON.stringify(entry.command.slice(1))}`);
    files.push({
      id: "codex-config",
      path: ".codex/config.toml",
      label: ".codex/config.toml",
      content: blocks.join("\n\n") || "# No local MCP server selected.",
      confirmed: true,
      source: "https://developers.openai.com/codex/mcp",
    });
  }

  if (config.input.agent === "cursor") {
    const rule = ["---", 'description: "Project rules generated by DevDocX"', "globs:", "alwaysApply: true", "---", "", instructions].join("\n");
    files.push({ id: "cursor-rule", path: ".cursor/rules/devdocx.mdc", label: ".cursor/rules/devdocx.mdc", content: rule, confirmed: true, source: "https://cursor.com/docs/context/rules" });
    files.push({
      id: "cursor-mcp",
      path: ".cursor/mcp.json",
      label: ".cursor/mcp.json",
      content: JSON.stringify(
        { mcpServers: Object.fromEntries(commands.map((entry) => [entry.name, entry.transport === "remote" ? { url: entry.url } : { command: entry.command[0], args: entry.command.slice(1) }])) },
        null,
        2,
      ),
      confirmed: true,
      source: "https://cursor.com/docs/context/rules",
    });
  }

  if (config.input.agent === "opencode") {
    files.push({
      id: "opencode-json",
      path: "opencode.json",
      label: "opencode.json",
      content: JSON.stringify(
        {
          $schema: "https://opencode.ai/config.json",
          mcp: {
            servers: Object.fromEntries(
              commands.map((entry) => [
                entry.name,
                entry.transport === "remote" ? { type: "remote", url: entry.url } : { type: "local", command: entry.command },
              ]),
            ),
          },
        },
        null,
        2,
      ),
      confirmed: true,
      source: "https://opencode.ai/docs/mcp-servers",
    });
    files.push({ id: "agents-md", path: "AGENTS.md", label: "AGENTS.md", content: instructions, confirmed: true, source: "https://opencode.ai/docs/rules/" });
  }

  files.push({
    id: "checklist",
    path: "VALIDATION.md",
    label: en ? "Validation checklist" : "Checklist de validação",
    content: validationChecklist(config, locale),
    confirmed: true,
    source: "DevDocX",
  });
  return files;
}

export function agentConfigMarkdown(config: AgentConfig, locale: Locale = "pt"): string {
  const en = locale === "en";
  const { input } = config;
  return [
    `# ${en ? "Agent setup" : "Configuração de agente"} — ${input.name || (en ? "project" : "projeto")}`,
    "",
    `- ${en ? "Agent" : "Agente"}: ${agentName(input.agent)}`,
    `- ${en ? "Language" : "Linguagem"}: ${input.language}`,
    `- ${en ? "Framework" : "Framework"}: ${input.framework}`,
    `- ${en ? "Project" : "Projeto"}: ${input.project}`,
    `- ${en ? "Goal" : "Objetivo"}: ${input.goal}`,
    `- ${en ? "Autonomy" : "Autonomia"}: ${input.autonomy}`,
    `- ${en ? "Security" : "Segurança"}: ${input.security}`,
    `- ${en ? "Tests" : "Testes"}: ${input.tests}`,
    "",
    `## ${en ? "Skills" : "Skills"}`,
    ...(config.skills.length ? config.skills.map(({ resource, why }) => `- [${resource.name}](${resource.url}) — ${why} (${resource.license})`) : ["- —"]),
    "",
    `## ${en ? "MCP servers" : "Servidores MCP"}`,
    ...(config.mcps.length ? config.mcps.map(({ resource, transport, auth }) => `- [${resource.name}](${resource.url}) — ${transport}${auth ? (en ? ", auth required" : ", requer autenticação") : ""}`) : ["- —"]),
    "",
    `## ${en ? "Prompts" : "Prompts"}`,
    ...(config.prompts.length ? config.prompts.map((prompt) => `- [${prompt.title}](/prompts/${prompt.slug})`) : ["- —"]),
    "",
    agentInstructions(config, locale),
    "",
    implementationPlan(config, locale),
    "",
    validationChecklist(config, locale),
    "",
    "---",
    "",
    en ? "_Generated locally by DevDocX from the catalogue. Nothing was installed or executed._" : "_Gerado localmente pelo DevDocX a partir do catálogo. Nada foi instalado ou executado._",
  ].join("\n");
}

export function agentConfigJson(config: AgentConfig): string {
  return JSON.stringify(
    {
      version: 1,
      generatedAt: new Date().toISOString(),
      deterministic: true,
      agent: config.input,
      skills: config.skills.map(({ resource }) => ({ slug: resource.slug, name: resource.name, url: resource.url, license: resource.license })),
      mcps: config.mcps.map(({ resource, transport, auth }) => ({ slug: resource.slug, name: resource.name, url: resource.url, transport, auth })),
      prompts: config.prompts.map((prompt) => prompt.slug),
      tools: config.tools.map((tool) => ({ slug: tool.slug, name: tool.name, url: tool.url })),
      gaps: config.gaps,
    },
    null,
    2,
  );
}

export const AGENT_DEMO_INPUT: AgentConfigInput = {
  agent: "claude-code",
  language: "typescript",
  framework: "next",
  project: "web",
  goal: "prototype",
  autonomy: "balanced",
  security: "strict",
  tests: "unit",
  style: "liquid-glass",
  name: "Norte Studio",
};

export function resolveStyleName(id: string): string | null {
  return id !== "none" ? STYLE_BY_ID.get(id)?.name ?? null : null;
}

export function resourceBySlugOrNull(slug: string): Resource | null {
  return RESOURCE_BY_SLUG.get(slug) ?? null;
}
