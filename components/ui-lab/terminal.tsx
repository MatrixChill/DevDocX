"use client";

import { KeyboardEvent, useMemo, useState } from "react";

const COMMANDS: Record<string, (args: string[]) => string> = {
  help: () => "Comandos: help, ls, cat, echo, clear, date, whoami",
  ls: () => "src  public  README.md  package.json",
  cat: (args) => (args[0] ? `conteúdo de ${args[0]}` : "uso: cat <ficheiro>"),
  echo: (args) => args.join(" "),
  date: () => new Date().toLocaleString(),
  whoami: () => "devdocx@local",
  clear: () => "__CLEAR__",
};

export function TerminalDemo() {
  const [history, setHistory] = useState<{ type: "input" | "output" | "error"; text: string }[]>([
    { type: "output", text: "DevDocX terminal educativo. Escreve 'help'." },
  ]);
  const [draft, setDraft] = useState("");
  const [theme, setTheme] = useState<"matrix" | "dark" | "light">("matrix");

  const suggestions = useMemo(() => {
    if (!draft.trim()) return [];
    return Object.keys(COMMANDS).filter((command) => command.startsWith(draft.trim()));
  }, [draft]);

  function run(commandLine: string) {
    const trimmed = commandLine.trim();
    if (!trimmed) return;
    setHistory((current) => [...current, { type: "input", text: `$ ${trimmed}` }]);
    const [name, ...args] = trimmed.split(/\s+/);
    const handler = COMMANDS[name ?? ""];
    if (!handler) {
      setHistory((current) => [...current, { type: "error", text: `${name}: comando não encontrado` }]);
      return;
    }
    const result = handler(args);
    if (result === "__CLEAR__") {
      setHistory([]);
      return;
    }
    setHistory((current) => [...current, { type: "output", text: result }]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      run(draft);
      setDraft("");
    } else if (event.key === "Tab") {
      event.preventDefault();
      if (suggestions[0]) setDraft(suggestions[0]);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const lastInput = [...history].reverse().find((entry) => entry.type === "input");
      if (lastInput) setDraft(lastInput.text.replace(/^\$ /, ""));
    }
  }

  const themeClass =
    theme === "matrix" ? "bg-[#0b120b] text-[#c9f24d]" : theme === "dark" ? "bg-[#0a0a0a] text-[#e6e6e6]" : "bg-[#f5f5f0] text-[#1a2a1a]";

  return (
    <div className="ddx-demo !block !p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-fg-faint">terminal educativo</span>
        <select
          value={theme}
          onChange={(event) => setTheme(event.target.value as typeof theme)}
          className="rounded-md border border-line bg-surface px-2 py-1 text-[11px]"
          aria-label="Tema do terminal"
        >
          <option value="matrix">Matrix</option>
          <option value="dark">Dark</option>
          <option value="light">Light</option>
        </select>
      </div>
      <div className={`max-h-[180px] overflow-auto rounded-md border border-line p-2 font-mono text-[11.5px] leading-relaxed ${themeClass}`}>
        {history.map((entry, index) => (
          <div key={index} className={entry.type === "error" ? "text-rose-300" : ""}>
            {entry.text}
          </div>
        ))}
        <div className="flex items-center gap-1">
          <span>$</span>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Comando"
            className="flex-1 bg-transparent outline-none"
            placeholder="escreve um comando…"
          />
        </div>
      </div>
      {suggestions.length > 0 && (
        <p className="mt-1 font-mono text-[9.5px] text-fg-faint">Sugestões: {suggestions.join(", ")} · Tab para completar</p>
      )}
      <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-fg-faint">Histórico com seta para cima · sem shell real</p>
      <span className="ddx-demo-label">terminal · comandos simulados, histórico, autocompletar</span>
    </div>
  );
}
