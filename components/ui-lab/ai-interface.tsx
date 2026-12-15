"use client";

import { useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; text: string };

const MODELS = ["gpt-local", "coder", "fast"] as const;
const REPLIES: Record<string, string> = {
  default:
    "Claro. Aqui está um exemplo:\n```ts\nexport function hello(name: string) {\n  return `Olá, ${name}`;\n}\n```\nQueres que adapte?",
  error: "Erro: o modelo remoto não respondeu. Tenta novamente.",
};

export function AiInterfaceDemo() {
  const [model, setModel] = useState<(typeof MODELS)[number]>("gpt-local");
  const [tone, setTone] = useState<"concise" | "detailed">("concise");
  const [history, setHistory] = useState<{ id: string; title: string }[]>([
    { id: "1", title: "Componentes React" },
    { id: "2", title: "Testes Vitest" },
  ]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState(false);
  const cancelRef = useRef(false);
  const intervalRef = useRef<number | null>(null);

  function stopStreaming() {
    cancelRef.current = true;
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    intervalRef.current = null;
    setStreaming(false);
  }

  function send() {
    if (!draft.trim() || streaming) return;
    const userText = draft.trim();
    setDraft("");
    setError(false);
    setMessages((current) => [...current, { role: "user", text: userText }]);
    const baseReply = error ? REPLIES.error! : REPLIES.default!;
    const full = `${baseReply}${tone === "detailed" && !error ? "\n\nExplicação adicional disponível." : ""}`;
    let index = 0;
    setMessages((current) => [...current, { role: "assistant", text: "" }]);
    cancelRef.current = false;
    setStreaming(true);
    intervalRef.current = window.setInterval(() => {
      if (cancelRef.current) {
        stopStreaming();
        return;
      }
      index += 3;
      const next = full.slice(0, index);
      setMessages((current) => {
        const copy = [...current];
        const last = copy[copy.length - 1];
        if (last && last.role === "assistant") last.text = next;
        return copy;
      });
      if (index >= full.length) stopStreaming();
    }, 40);
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="ddx-demo !block !p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <select value={model} onChange={(event) => setModel(event.target.value as (typeof MODELS)[number])} className="rounded-md border border-line bg-surface px-2 py-1 text-[11px]" aria-label="Modelo">
          {MODELS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select value={tone} onChange={(event) => setTone(event.target.value as "concise" | "detailed")} className="rounded-md border border-line bg-surface px-2 py-1 text-[11px]" aria-label="Tom">
          <option value="concise">Conciso</option>
          <option value="detailed">Detalhado</option>
        </select>
        <label className="flex items-center gap-1 text-[10px] text-fg-faint">
          <input type="checkbox" checked={error} onChange={(event) => setError(event.target.checked)} />
          Simular erro
        </label>
        {streaming && (
          <button type="button" onClick={stopStreaming} className="rounded-md border border-line bg-surface px-2 py-1 text-[11px] hover:text-fg">
            Cancelar
          </button>
        )}
      </div>

      <div className="grid gap-2 lg:grid-cols-[180px_1fr]">
        <aside className="rounded-md border border-line bg-surface p-2">
          <p className="mb-1 text-[10px] text-fg-faint">Histórico</p>
          <ul className="space-y-1">
            {history.map((item) => (
              <li key={item.id}>
                <button type="button" className="w-full rounded-md px-2 py-1 text-left text-[11px] text-fg-muted hover:bg-surface-2 hover:text-fg">
                  {item.title}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="flex min-h-[180px] flex-col rounded-md border border-line bg-surface p-2">
          <div className="flex-1 space-y-2 overflow-auto">
            {messages.length === 0 && <p className="text-[11px] text-fg-faint">Sem mensagens.</p>}
            {messages.map((message, index) => (
              <div key={index} className={message.role === "user" ? "text-right" : "text-left"}>
                <div className={`inline-block max-w-[90%] rounded-md px-2 py-1 text-[11px] ${message.role === "user" ? "bg-accent/15 text-fg" : "bg-surface-2 text-fg-muted"}`}>
                  {message.text.split("```").map((part, partIndex) =>
                    partIndex % 2 === 1 ? (
                      <pre key={partIndex} className="mt-1 overflow-auto rounded bg-black/40 p-2 text-[10px]">
                        {part.replace(/^ts\n/, "")}
                      </pre>
                    ) : (
                      <span key={partIndex}>{part}</span>
                    ),
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  send();
                }
              }}
              placeholder="Escreve uma mensagem"
              aria-label="Mensagem"
              className="flex-1 rounded-md border border-line bg-surface px-2 py-1 text-[11px]"
            />
            <button type="button" onClick={send} disabled={streaming} className="rounded-md border border-line bg-surface px-2 py-1 text-[11px] hover:text-fg">
              Enviar
            </button>
          </div>
        </div>
      </div>
      <span className="ddx-demo-label">ai interface · modelos, histórico, streaming, cancelamento, código</span>
    </div>
  );
}
