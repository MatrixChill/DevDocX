"use client";

import { useMemo, useState } from "react";
import { Copy, Check, Search } from "lucide-react";

const FILES: Record<string, { lang: string; code: string }> = {
  "page.tsx": {
    lang: "tsx",
    code: `export default function Page() {\n  const [count, setCount] = useState(0);\n  return (\n    <button onClick={() => setCount(count + 1)}>\n      {count}\n    </button>\n  );\n}`,
  },
  "utils.ts": {
    lang: "ts",
    code: `export function clamp(value: number, min: number, max: number) {\n  return Math.min(max, Math.max(min, value));\n}`,
  },
  "styles.css": {
    lang: "css",
    code: `.card {\n  border-radius: 12px;\n  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);\n}`,
  },
};

const THEMES = {
  matrix: { bg: "#0b120b", fg: "#c9f24d", line: "#1f2a1f" },
  light: { bg: "#f5f5f0", fg: "#1a2a1a", line: "#d8d4c8" },
  dark: { bg: "#0a0a0a", fg: "#e6e6e6", line: "#2a2a2a" },
} as const;

export function CodeEditorDemo() {
  const [active, setActive] = useState<string>("page.tsx");
  const [theme, setTheme] = useState<keyof typeof THEMES>("matrix");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const file = FILES[active]!;
  const lines = file.code.split("\n");
  const filteredLines = useMemo(
    () => (query.trim() ? lines.map((line, index) => ({ line, index })).filter(({ line }) => line.toLowerCase().includes(query.toLowerCase())) : lines.map((line, index) => ({ line, index }))),
    [lines, query],
  );

  const t = THEMES[theme];

  async function copy() {
    try {
      await navigator.clipboard.writeText(file.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="ddx-demo !block !p-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1">
          {Object.keys(FILES).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setActive(name)}
              className={`rounded-md border px-2 py-1 text-[11px] ${active === name ? "border-accent bg-accent/10 text-accent" : "border-line text-fg-muted hover:text-fg"}`}
            >
              {name}
            </button>
          ))}
        </div>
        <select
          value={theme}
          onChange={(event) => setTheme(event.target.value as keyof typeof THEMES)}
          className="rounded-md border border-line bg-surface px-2 py-1 text-[11px]"
          aria-label="Tema do editor"
        >
          <option value="matrix">Matrix</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
        <button type="button" onClick={copy} className="rounded-md border border-line p-1.5 text-fg-muted hover:text-fg">
          {copied ? <Check size={12} /> : <Copy size={12} />}
        </button>
      </div>

      <label className="mt-2 flex items-center gap-2 rounded-md border border-line bg-surface px-2 py-1">
        <Search size={12} className="text-fg-faint" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Pesquisar no ficheiro"
          aria-label="Pesquisar no ficheiro"
          className="w-full bg-transparent text-[11.5px] outline-none placeholder:text-fg-faint"
        />
      </label>

      <div className="mt-2 overflow-hidden rounded-md border border-line" style={{ background: t.bg, color: t.fg }}>
        <div className="flex border-b border-line px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-fg-faint">
          <span>{active}</span>
          <span className="ml-auto">{file.lang}</span>
        </div>
        <div className="max-h-[180px] overflow-auto p-2 font-mono text-[11.5px] leading-relaxed">
          {filteredLines.map(({ line, index }) => (
            <div key={index} className="flex gap-3">
              <span className="w-6 select-none text-right text-fg-faint">{index + 1}</span>
              <span className="whitespace-pre">{line || " "}</span>
            </div>
          ))}
          {filteredLines.length === 0 && <p className="text-fg-faint">Sem resultados.</p>}
        </div>
      </div>
      <span className="ddx-demo-label">code editor · abas, linhas, pesquisa, cópia</span>
    </div>
  );
}
