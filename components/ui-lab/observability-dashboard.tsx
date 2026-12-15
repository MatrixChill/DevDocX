"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

type Service = { id: string; name: string; status: "ok" | "warn" | "error" };
type Range = "1h" | "6h" | "24h";

const SERVICES: Service[] = [
  { id: "api", name: "API", status: "ok" },
  { id: "web", name: "Web", status: "warn" },
  { id: "db", name: "Base de dados", status: "ok" },
  { id: "queue", name: "Fila", status: "error" },
];

export function ObservabilityDashboardDemo() {
  const [range, setRange] = useState<Range>("6h");
  const [service, setService] = useState<string>("api");
  const [tick, setTick] = useState(0);

  const metrics = useMemo(() => {
    const base = range === "1h" ? 12 : range === "6h" ? 30 : 60;
    return Array.from({ length: base }, (_, index) => ({
      label: `${index}`,
      value: 40 + Math.round(Math.sin((index + tick) / 3) * 20 + ((index * 37 + tick * 13) % 9)),
      latency: 80 + Math.round(Math.cos((index + tick) / 2) * 40),
    }));
  }, [range, tick]);

  const current = SERVICES.find((item) => item.id === service) ?? SERVICES[0]!;

  return (
    <div className="ddx-demo !block !p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <select value={range} onChange={(event) => setRange(event.target.value as Range)} className="rounded-md border border-line bg-surface px-2 py-1 text-[11px]" aria-label="Intervalo temporal">
          <option value="1h">1 hora</option>
          <option value="6h">6 horas</option>
          <option value="24h">24 horas</option>
        </select>
        <select value={service} onChange={(event) => setService(event.target.value)} className="rounded-md border border-line bg-surface px-2 py-1 text-[11px]" aria-label="Serviço">
          {SERVICES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <button type="button" onClick={() => setTick((value) => value + 1)} className="rounded-md border border-line bg-surface px-2 py-1 text-[11px] hover:text-fg">
          <RefreshCw size={12} className="inline" /> Atualizar
        </button>
      </div>

      <div className="grid gap-2 md:grid-cols-4">
        {SERVICES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setService(item.id)}
            className={`rounded-md border px-2 py-2 text-left text-[11px] ${service === item.id ? "border-accent bg-accent/10" : "border-line bg-surface"}`}
          >
            <span className="block font-medium">{item.name}</span>
            <span className={item.status === "ok" ? "text-accent" : item.status === "warn" ? "text-amber-300" : "text-rose-300"}>
              {item.status === "ok" ? "Operacional" : item.status === "warn" ? "Aviso" : "Erro"}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-2 rounded-md border border-line bg-surface p-2">
        <p className="mb-1 text-[10px] text-fg-faint">CPU / latência — {current.name}</p>
        <svg viewBox="0 0 300 90" className="h-[90px] w-full">
          <polyline
            fill="none"
            stroke="rgba(154,230,110,0.9)"
            strokeWidth="2"
            points={metrics.map((metric, index) => `${(index / (metrics.length - 1)) * 300},${90 - metric.value}`).join(" ")}
          />
          <polyline
            fill="none"
            stroke="rgba(251,113,133,0.8)"
            strokeWidth="1.5"
            points={metrics.map((metric, index) => `${(index / (metrics.length - 1)) * 300},${90 - metric.latency / 3}`).join(" ")}
          />
        </svg>
      </div>

      <div className="mt-2 overflow-auto rounded-md border border-line">
        <table className="w-full text-[10.5px]">
          <thead className="bg-surface-2 text-fg-faint">
            <tr>
              <th className="px-2 py-1 text-left">Momento</th>
              <th className="px-2 py-1 text-left">CPU</th>
              <th className="px-2 py-1 text-left">Latência</th>
            </tr>
          </thead>
          <tbody>
            {metrics.slice(-6).map((metric, index) => (
              <tr key={index} className="border-t border-line">
                <td className="px-2 py-1">t{metric.label}</td>
                <td className="px-2 py-1">{metric.value}%</td>
                <td className="px-2 py-1">{metric.latency} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-[9.5px] text-fg-faint">Dados simulados. Nenhuma chamada externa.</p>
      <span className="ddx-demo-label">observability dashboard · métricas, filtros, tabela, estados</span>
    </div>
  );
}
