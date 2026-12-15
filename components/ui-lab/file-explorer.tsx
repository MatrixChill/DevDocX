"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Folder, FileText, Search, Grid3x3, List, MoreHorizontal } from "lucide-react";

type Node = {
  id: string;
  name: string;
  type: "folder" | "file";
  children?: Node[];
};

const TREE: Node = {
  id: "root",
  name: "project",
  type: "folder",
  children: [
    {
      id: "src",
      name: "src",
      type: "folder",
      children: [
        { id: "app", name: "app", type: "folder", children: [{ id: "page", name: "page.tsx", type: "file" }, { id: "layout", name: "layout.tsx", type: "file" }] },
        { id: "components", name: "components", type: "folder", children: [{ id: "button", name: "button.tsx", type: "file" }] },
        { id: "lib", name: "lib", type: "folder", children: [{ id: "utils", name: "utils.ts", type: "file" }] },
      ],
    },
    { id: "public", name: "public", type: "folder", children: [{ id: "logo", name: "logo.svg", type: "file" }] },
    { id: "readme", name: "README.md", type: "file" },
    { id: "pkg", name: "package.json", type: "file" },
  ],
};

function collect(node: Node, query: string, path: string[] = []): { node: Node; path: string[] }[] {
  const results: { node: Node; path: string[] }[] = [];
  const nextPath = [...path, node.name];
  if (node.name.toLowerCase().includes(query.toLowerCase()) && node.id !== "root") {
    results.push({ node, path: nextPath });
  }
  for (const child of node.children ?? []) {
    results.push(...collect(child, query, nextPath));
  }
  return results;
}

export function FileExplorerDemo() {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["root", "src"]));
  const [selected, setSelected] = useState<string>("page");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"list" | "grid">("list");
  const [menuFor, setMenuFor] = useState<string | null>(null);

  const searchResults = useMemo(() => (query.trim() ? collect(TREE, query.trim()) : []), [query]);

  function toggle(id: string) {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function renderNode(node: Node, depth = 0): React.ReactNode {
    if (node.id === "root") {
      return (node.children ?? []).map((child) => renderNode(child, 0));
    }
    const isFolder = node.type === "folder";
    const isOpen = expanded.has(node.id);
    return (
      <div key={node.id}>
        <button
          type="button"
          onClick={() => {
            if (isFolder) toggle(node.id);
            setSelected(node.id);
          }}
          onContextMenu={(event) => {
            event.preventDefault();
            setMenuFor(node.id);
          }}
          aria-expanded={isFolder ? isOpen : undefined}
          className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-[12px] transition ${
            selected === node.id ? "bg-accent/15 text-fg" : "text-fg-muted hover:bg-surface-2 hover:text-fg"
          }`}
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
        >
          {isFolder ? (isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />) : <span className="w-3" />}
          {isFolder ? <Folder size={14} className="text-accent" /> : <FileText size={14} className="text-fg-faint" />}
          <span className="truncate">{node.name}</span>
          {menuFor === node.id && (
            <span className="ml-auto flex gap-1 text-[10px] text-fg-faint">
              <button type="button" onClick={(e) => { e.stopPropagation(); setMenuFor(null); }}>Renomear</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); setMenuFor(null); }}>Eliminar</button>
            </span>
          )}
        </button>
        {isFolder && isOpen && (node.children ?? []).map((child) => renderNode(child, depth + 1))}
      </div>
    );
  }

  const selectedPath = useMemo(() => {
    function find(node: Node, target: string, path: string[] = []): string[] | null {
      if (node.id === target) return [...path, node.name];
      for (const child of node.children ?? []) {
        const result = find(child, target, [...path, node.name]);
        if (result) return result;
      }
      return null;
    }
    return find(TREE, selected) ?? ["project"];
  }, [selected]);

  return (
    <div className="ddx-demo !block !p-3">
      <div className="flex items-center gap-2">
        <label className="flex flex-1 items-center gap-2 rounded-md border border-line bg-surface px-2 py-1">
          <Search size={12} className="text-fg-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Pesquisar ficheiros"
            aria-label="Pesquisar ficheiros"
            className="w-full bg-transparent text-[11.5px] outline-none placeholder:text-fg-faint"
          />
        </label>
        <button type="button" onClick={() => setView("list")} aria-pressed={view === "list"} className="rounded-md border border-line p-1.5 text-fg-muted hover:text-fg">
          <List size={12} />
        </button>
        <button type="button" onClick={() => setView("grid")} aria-pressed={view === "grid"} className="rounded-md border border-line p-1.5 text-fg-muted hover:text-fg">
          <Grid3x3 size={12} />
        </button>
      </div>

      <nav aria-label="Caminho" className="mt-2 flex flex-wrap items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-fg-faint">
        {selectedPath.map((part, index) => (
          <span key={`${part}-${index}`} className="flex items-center gap-1">
            {index > 0 && <span>/</span>}
            <span className={index === selectedPath.length - 1 ? "text-fg-muted" : ""}>{part}</span>
          </span>
        ))}
      </nav>

      <div className="mt-2 grid gap-2 lg:grid-cols-[220px_1fr]">
        <div className="max-h-[180px] overflow-auto rounded-md border border-line bg-surface p-1">
          {query.trim() ? (
            <ul className="space-y-0.5">
              {searchResults.map(({ node, path }) => (
                <li key={node.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(node.id)}
                    className="flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-[11.5px] text-fg-muted hover:bg-surface-2 hover:text-fg"
                  >
                    {node.type === "folder" ? <Folder size={12} /> : <FileText size={12} />}
                    <span className="truncate">{path.join(" / ")}</span>
                  </button>
                </li>
              ))}
              {searchResults.length === 0 && <li className="px-2 py-2 text-[11px] text-fg-faint">Sem resultados.</li>}
            </ul>
          ) : (
            renderNode(TREE)
          )}
        </div>

        <div className="rounded-md border border-line bg-surface p-2">
          {view === "list" ? (
            <ul className="space-y-1">
              {(TREE.children ?? []).map((node) => (
                <li key={node.id} className="flex items-center gap-2 rounded-md px-2 py-1 text-[11.5px] text-fg-muted">
                  {node.type === "folder" ? <Folder size={13} className="text-accent" /> : <FileText size={13} />}
                  <span>{node.name}</span>
                  <span className="ml-auto font-mono text-[9.5px] text-fg-faint">{node.type}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {(TREE.children ?? []).map((node) => (
                <div key={node.id} className="flex flex-col items-center gap-1 rounded-md border border-line bg-surface-2 p-2 text-[10.5px] text-fg-muted">
                  {node.type === "folder" ? <Folder size={18} className="text-accent" /> : <FileText size={18} />}
                  <span className="truncate">{node.name}</span>
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-fg-faint">
            Selecionado: {selected} · clique direito para menu contextual
          </p>
        </div>
      </div>
      <span className="ddx-demo-label">file explorer · árvore, pesquisa, seleção</span>
    </div>
  );
}
