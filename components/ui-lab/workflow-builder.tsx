"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, Play, RotateCcw } from "lucide-react";

type NodeStatus = "idle" | "running" | "success" | "error";

type FlowNode = {
  id: string;
  title: string;
  x: number;
  y: number;
  status: NodeStatus;
};

type FlowEdge = { from: string; to: string };

const INITIAL_NODES: FlowNode[] = [
  { id: "trigger", title: "Gatilho", x: 60, y: 80, status: "idle" },
  { id: "validate", title: "Validar", x: 220, y: 60, status: "idle" },
  { id: "transform", title: "Transformar", x: 380, y: 90, status: "idle" },
  { id: "store", title: "Guardar", x: 540, y: 70, status: "idle" },
];

const INITIAL_EDGES: FlowEdge[] = [
  { from: "trigger", to: "validate" },
  { from: "validate", to: "transform" },
  { from: "transform", to: "store" },
];

export function WorkflowBuilderDemo() {
  const [nodes, setNodes] = useState<FlowNode[]>(INITIAL_NODES);
  const [edges] = useState<FlowEdge[]>(INITIAL_EDGES);
  const [selected, setSelected] = useState<string | null>("trigger");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [running, setRunning] = useState(false);
  const [config, setConfig] = useState("valor de exemplo");
  const dragging = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const panning = useRef<{ x: number; y: number } | null>(null);

  const selectedNode = nodes.find((node) => node.id === selected) ?? null;

  function reset() {
    setNodes(INITIAL_NODES.map((node) => ({ ...node, status: "idle" })));
    setRunning(false);
  }

  const runFlow = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setNodes((current) => current.map((node) => ({ ...node, status: "idle" })));
    for (const node of INITIAL_NODES) {
      setNodes((current) =>
        current.map((item) => (item.id === node.id ? { ...item, status: "running" } : item)),
      );
      await new Promise((resolve) => window.setTimeout(resolve, 500));
      const failed = node.id === "validate" && config.trim().length < 3;
      setNodes((current) =>
        current.map((item) =>
          item.id === node.id ? { ...item, status: failed ? "error" : "success" } : item,
        ),
      );
      if (failed) {
        setRunning(false);
        return;
      }
    }
    setRunning(false);
  }, [config, running]);

  function onPointerDownNode(event: React.PointerEvent, node: FlowNode) {
    event.stopPropagation();
    setSelected(node.id);
    dragging.current = { id: node.id, dx: event.clientX - node.x * zoom - offset.x, dy: event.clientY - node.y * zoom - offset.y };
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: React.PointerEvent) {
    if (dragging.current) {
      const { id, dx, dy } = dragging.current;
      setNodes((current) =>
        current.map((node) =>
          node.id === id ? { ...node, x: (event.clientX - dx - offset.x) / zoom, y: (event.clientY - dy - offset.y) / zoom } : node,
        ),
      );
      return;
    }
    if (panning.current) {
      setOffset({ x: event.clientX - panning.current.x, y: event.clientY - panning.current.y });
    }
  }

  function onPointerUp() {
    dragging.current = null;
    panning.current = null;
  }

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="ddx-demo !block !p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <button type="button" onClick={runFlow} disabled={running} className="rounded-md border border-line bg-surface px-2 py-1 text-[11px] hover:text-fg">
          <Play size={12} className="inline" /> Executar
        </button>
        <button type="button" onClick={reset} className="rounded-md border border-line bg-surface px-2 py-1 text-[11px] hover:text-fg">
          <RotateCcw size={12} className="inline" /> Repor
        </button>
        <button type="button" onClick={() => setZoom((value) => Math.min(2, value + 0.1))} className="rounded-md border border-line bg-surface px-2 py-1 text-[11px] hover:text-fg">
          <Plus size={12} className="inline" />
        </button>
        <button type="button" onClick={() => setZoom((value) => Math.max(0.5, value - 0.1))} className="rounded-md border border-line bg-surface px-2 py-1 text-[11px] hover:text-fg">
          <Minus size={12} className="inline" />
        </button>
        <span className="font-mono text-[10px] text-fg-faint">Zoom {Math.round(zoom * 100)}%</span>
      </div>

      <div
        className="relative h-[260px] overflow-hidden rounded-md border border-line bg-surface"
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerDown={(event) => {
          panning.current = { x: event.clientX - offset.x, y: event.clientY - offset.y };
        }}
      >
        <svg className="absolute inset-0 h-full w-full">
          {edges.map((edge, index) => {
            const from = nodes.find((node) => node.id === edge.from);
            const to = nodes.find((node) => node.id === edge.to);
            if (!from || !to) return null;
            return (
              <line
                key={index}
                x1={from.x * zoom + offset.x + 70}
                y1={from.y * zoom + offset.y + 22}
                x2={to.x * zoom + offset.x}
                y2={to.y * zoom + offset.y + 22}
                stroke="rgba(154,230,110,0.5)"
                strokeWidth={1.5}
              />
            );
          })}
        </svg>
        {nodes.map((node) => (
          <button
            key={node.id}
            type="button"
            onPointerDown={(event) => onPointerDownNode(event, node)}
            onClick={() => setSelected(node.id)}
            className={`absolute rounded-md border px-3 py-2 text-[11px] ${selected === node.id ? "border-accent bg-accent/15 text-fg" : "border-line bg-surface-2 text-fg-muted"}`}
            style={{ left: node.x * zoom + offset.x, top: node.y * zoom + offset.y, transform: `scale(${zoom})`, transformOrigin: "top left" }}
          >
            <span className="block font-medium">{node.title}</span>
            <span className={`block text-[9px] ${node.status === "success" ? "text-accent" : node.status === "error" ? "text-rose-300" : node.status === "running" ? "text-amber-300" : "text-fg-faint"}`}>
              {node.status}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[10px] text-fg-faint">Configuração do nó selecionado</span>
          <input
            value={config}
            onChange={(event) => setConfig(event.target.value)}
            className="w-full rounded-md border border-line bg-surface px-2 py-1 text-[11px]"
            aria-label="Configuração"
          />
        </label>
        <p className="text-[10px] text-fg-faint">
          {selectedNode ? `Selecionado: ${selectedNode.title} (${selectedNode.status})` : "Nenhum nó selecionado"}
        </p>
      </div>
      <span className="ddx-demo-label">workflow builder · nós, ligações, arrastar, zoom, execução simulada</span>
    </div>
  );
}
