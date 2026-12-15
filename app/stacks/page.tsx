import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Wand2 } from "lucide-react";
import { buildStack, type StackInput } from "@/lib/stack-builder";
import { Badge, PricingBadge } from "@/components/ui";
import { CopyButton } from "@/components/copy-button";

export const metadata: Metadata = {
  title: "Stack Builder — ambiente completo a partir de requisitos",
  description:
    "Descreve o projeto, orçamento, sistema e experiência; recebe uma stack coerente com comandos oficiais.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const PROJECTS = [
  ["web", "Site ou web app"],
  ["api", "API / backend"],
  ["mobile", "App mobile"],
  ["desktop", "App desktop"],
  ["ai", "IA / agentes"],
  ["game", "Jogo"],
  ["design", "Design system"],
] as const;

function single(value: string | string[] | undefined, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export default async function StacksPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const hasInput = typeof params.project === "string";
  const input: StackInput = {
    project: single(params.project, "web"),
    budget: single(params.budget, "zero"),
    os: single(params.os, "windows"),
    language: single(params.language, "any"),
    experience: single(params.experience, "beginner"),
    style: single(params.style, "none"),
  };
  const stack = hasInput ? buildStack(input) : null;
  const commands = stack
    ? stack.roles.flatMap((r) => r.items.flatMap((i) => i.install?.map((c) => c.command) ?? []))
    : [];

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8">
      <p className="kicker">DevDocX Stack Builder</p>
      <h1 className="display mt-2 max-w-[24ch] text-[calc(32px*var(--ts))] leading-none sm:text-[calc(42px*var(--ts))]">
        Diz o que vais construir. Recebes o ambiente.
      </h1>
      <p className="mt-2 max-w-[68ch] text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
        Regras determinísticas sobre o catálogo — não é uma caixa negra. Cada escolha tem uma razão e um
        link para a ficha, com preço e licença separados.
      </p>

      <form className="mt-6 grid gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-3">
        <Select name="project" label="Projeto" value={input.project} options={PROJECTS.map(([v, l]) => [v, l])} />
        <Select
          name="budget"
          label="Orçamento"
          value={input.budget}
          options={[["zero", "Zero (só gratuito)"], ["low", "Baixo (aceito freemium)"], ["student", "Estudante"]]}
        />
        <Select
          name="os"
          label="Sistema"
          value={input.os}
          options={[["windows", "Windows"], ["mac", "macOS"], ["linux", "Linux"]]}
        />
        <Select
          name="language"
          label="Linguagem preferida"
          value={input.language}
          options={[["any", "Sem preferência"], ["typescript", "TypeScript"], ["python", "Python"], ["csharp", "C#"], ["rust", "Rust"], ["go", "Go"]]}
        />
        <Select
          name="experience"
          label="Experiência"
          value={input.experience}
          options={[["beginner", "Iniciante"], ["intermediate", "Intermédia"], ["advanced", "Avançada"]]}
        />
        <Select
          name="style"
          label="Estilo visual"
          value={input.style}
          options={[["none", "Sem preferência"], ["liquid-glass", "Liquid Glass"], ["bento", "Bento Grid"], ["minimal", "Minimal"], ["editorial", "Editorial"], ["terminal-ui", "Terminal UI"]]}
        />
        <div className="flex items-end sm:col-span-2 lg:col-span-3">
          <button className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-3 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink hover:brightness-110">
            <Wand2 size={14} /> Gerar stack
          </button>
        </div>
      </form>

      {!stack && (
        <p className="mt-4 text-[calc(12px*var(--ts))] text-fg-faint">
          Preenche os campos e gera. Sem JavaScript: o formulário usa GET e o resultado tem URL partilhável.
        </p>
      )}

      {stack && (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_300px]">
          <div className="space-y-3">
            {stack.roles.map((role) => (
              <div key={role.role} className="rounded-lg border border-line bg-surface p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-[calc(13px*var(--ts))] font-semibold">{role.role}</h2>
                  <p className="max-w-[46ch] text-right text-[calc(12px*var(--ts))] text-fg-faint">{role.why}</p>
                </div>
                <ul className="mt-2 divide-y divide-line">
                  {role.items.map((item) => (
                    <li key={item.slug} className="flex flex-wrap items-center gap-2 py-2">
                      <Link href={`/resources/${item.slug}`} className="text-[calc(12.5px*var(--ts))] font-medium hover:text-accent">
                        {item.name}
                      </Link>
                      <PricingBadge pricing={item.pricing} />
                      <Badge tone={item.licenseGroup === "open" ? "ok" : "outline"}>
                        {item.licenseGroup === "open" ? item.license : "proprietário"}
                      </Badge>
                      {item.install?.[0] && (
                        <span className="ml-auto flex items-center gap-1.5">
                          <code className="hidden max-w-[240px] truncate font-mono text-[calc(12px*var(--ts))] text-fg-faint sm:block">
                            {item.install[0].command}
                          </code>
                          <CopyButton value={item.install[0].command} compact label="Copiar comando" />
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <aside className="space-y-3">
            <div className="rounded-lg border border-line bg-surface p-4">
              <h2 className="kicker mb-2">Notas do builder</h2>
              <ul className="space-y-2 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                {stack.notes.map((n) => (
                  <li key={n} className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {n}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-line bg-surface p-4">
              <h2 className="kicker mb-2">Comandos</h2>
              {commands.length > 0 ? (
                <>
                  <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded border border-line bg-surface-2 p-2 font-mono text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                    {commands.join("\n")}
                  </pre>
                  <CopyButton value={commands.join("\n")} label="Copiar todos" className="mt-2" />
                </>
              ) : (
                <p className="text-[calc(12px*var(--ts))] text-fg-faint">
                  Nenhum comando oficial registado para esta combinação. Consulta as fichas individuais.
                </p>
              )}
            </div>
            <Link href="/packs" className="flex items-center justify-between rounded-lg border border-line bg-surface p-3 text-[calc(12px*var(--ts))] hover:border-line-strong">
              Ver packs completos <ArrowRight size={12} />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

function Select({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value: string;
  options: (readonly [string, string] | string[])[];
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="kicker">{label}</span>
      <select
        name={name}
        defaultValue={value}
        className="h-9 rounded-md border border-line bg-surface-2 px-2 text-[calc(12px*var(--ts))] outline-none focus:border-accent/50"
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
