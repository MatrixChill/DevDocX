"use client";

import { useEffect, useId, useState } from "react";
import { useI18n } from "@/lib/i18n";

const COPY = {
  pt: {
    save: "Guardar projeto",
    saving: "A guardar…",
    saved: "Guardado",
    savedCount: (n: number) => `${n} guardado(s) nesta sessão`,
    disabled: "desativado",
    saveSr: "Um botão com estados de repouso, a processar, concluído e desativado.",
    tipSave: "Guardar",
    tipPreview: "Pré-visualizar",
    tipShare: "Partilhar",
    tipSaveHint: "Ctrl/⌘ + S",
    tipPreviewHint: "Abrir o Quick Look",
    tipShareHint: "Copia a ligação",
    tipHow: "Passa o rato, foca com Tab, ou toca para fixar.",
    searchPlaceholder: "Pesquisar na biblioteca",
    searchLabel: "Pesquisar na demonstração",
    clear: "Limpar pesquisa",
    results: (n: number, total: number) => `${n} de ${total} resultados`,
    empty: (q: string) => `Nada corresponde a “${q}”. Limpa a pesquisa.`,
    kinds: { efeito: "efeito", componente: "componente" },
    prev: "Anterior",
    next: "Seguinte",
    goTo: (title: string) => `Ir para ${title}`,
    slideOf: (i: number, n: number, title: string) => `${i} de ${n}: ${title}`,
    chatHello: "Pergunta o que quiseres sobre a biblioteca.",
    chatReply:
      "Demonstração local: esta resposta é fixa. O assistente real usa o catálogo e mostra as fontes.",
    chatPlaceholder: "Escreve uma mensagem",
    chatLabel: "Mensagem para a demonstração de chat",
    send: "Enviar",
    replying: "A responder",
    emailLabel: "Email de contacto",
    emailError: "Escreve um email válido, como nome@dominio.pt.",
    emailOk: (value: string) => `Email validado localmente: ${value}. Nada foi enviado.`,
    validate: "Validar",
  },
  en: {
    save: "Save project",
    saving: "Saving…",
    saved: "Saved",
    savedCount: (n: number) => `${n} saved this session`,
    disabled: "disabled",
    saveSr: "A button with idle, loading, done and disabled states.",
    tipSave: "Save",
    tipPreview: "Preview",
    tipShare: "Share",
    tipSaveHint: "Ctrl/⌘ + S",
    tipPreviewHint: "Open Quick Look",
    tipShareHint: "Copies the link",
    tipHow: "Hover, focus with Tab, or tap to pin.",
    searchPlaceholder: "Search the library",
    searchLabel: "Search the demo",
    clear: "Clear search",
    results: (n: number, total: number) => `${n} of ${total} results`,
    empty: (q: string) => `Nothing matches “${q}”. Clear the search.`,
    kinds: { efeito: "effect", componente: "component" },
    prev: "Previous",
    next: "Next",
    goTo: (title: string) => `Go to ${title}`,
    slideOf: (i: number, n: number, title: string) => `${i} of ${n}: ${title}`,
    chatHello: "Ask anything about the library.",
    chatReply:
      "Local demo: this reply is fixed. The real assistant uses the catalogue and shows its sources.",
    chatPlaceholder: "Write a message",
    chatLabel: "Message for the chat demo",
    send: "Send",
    replying: "Replying",
    emailLabel: "Contact email",
    emailError: "Write a valid email, such as name@domain.com.",
    emailOk: (value: string) => `Email validated locally: ${value}. Nothing was sent.`,
    validate: "Validate",
  },
} as const;

function useCopy() {
  const { locale } = useI18n();
  return { copy: COPY[locale], en: locale === "en" };
}

/**
 * Functional component demonstrations (0.33).
 *
 * Each one is a DevDocX implementation of a technique, not a copy of upstream
 * code: a glass button with real states, tooltips on hover and focus, a search
 * field that filters, a carousel with keyboard support, a chat composer that
 * keeps its own transcript, and a form that validates in the browser.
 */

/* --------------------------------------------------------- liquid glass button */

export function LiquidButtonDemo() {
  const { copy } = useCopy();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [count, setCount] = useState(0);
  const [disabled, setDisabled] = useState(false);

  useEffect(() => {
    if (state !== "loading") return;
    const timer = setTimeout(() => setState("done"), 780);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    if (state !== "done") return;
    const timer = setTimeout(() => {
      setCount((value) => value + 1);
      setState("idle");
    }, 640);
    return () => clearTimeout(timer);
  }, [state]);

  const label =
    state === "loading" ? copy.saving : state === "done" ? copy.saved : copy.save;

  return (
    <div className="ddx-demo ddx-demo-center !gap-3">
      <button
        type="button"
        className="ddx-liquid-button"
        data-state={state}
        disabled={disabled || state !== "idle"}
        onClick={() => setState("loading")}
        aria-live="polite"
      >
        <span className="ddx-liquid-button__shine" aria-hidden="true" />
        <span className="ddx-liquid-button__label">{label}</span>
      </button>
      <label className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-fg-faint">
        <input
          type="checkbox"
          checked={disabled}
          onChange={(event) => setDisabled(event.target.checked)}
        />
        {copy.disabled}
      </label>
      <span className="font-mono text-[10.5px] text-fg-muted">{copy.savedCount(count)}</span>
      <span className="ddx-demo-label">liquid button · estados reais</span>
      <span className="sr-only">{copy.saveSr}</span>
    </div>
  );
}

/* --------------------------------------------------------------------- tooltip */

export function TooltipDemo() {
  const { copy } = useCopy();
  const [pinned, setPinned] = useState<string | null>(null);
  const items = [
    { id: "save", glyph: "⌘S", label: copy.tipSave, hint: copy.tipSaveHint },
    { id: "preview", glyph: "◎", label: copy.tipPreview, hint: copy.tipPreviewHint },
    { id: "share", glyph: "↗", label: copy.tipShare, hint: copy.tipShareHint },
  ];
  return (
    <div className="ddx-demo ddx-demo-center !gap-4">
      <div className="flex items-center gap-2">
        {items.map((item) => (
          <span key={item.id} className="group relative inline-flex">
            <button
              type="button"
              className="ddx-tooltip-trigger"
              aria-describedby={`tip-${item.id}`}
              aria-pressed={pinned === item.id}
              onClick={() => setPinned(pinned === item.id ? null : item.id)}
            >
              {item.glyph}
            </button>
            <span
              id={`tip-${item.id}`}
              role="tooltip"
              className={`ddx-tooltip ${pinned === item.id ? "is-pinned" : ""}`}
            >
              <b>{item.label}</b>
              <em>{item.hint}</em>
            </span>
          </span>
        ))}
      </div>
      <span className="max-w-[30ch] text-center text-[11px] text-fg-faint">{copy.tipHow}</span>
      <span className="ddx-demo-label">tooltip · hover + foco + toque</span>
    </div>
  );
}

/* ---------------------------------------------------------------- search field */

const SEARCH_ROWS = [
  { id: "glass", name: "Liquid Glass", kind: "efeito", tint: "#7dd3fc" },
  { id: "crystal", name: "Crystal Lattice", kind: "3D", tint: "#c4b5fd" },
  { id: "carousel", name: "Carousel", kind: "componente", tint: "#fbbf24" },
  { id: "terrain", name: "Procedural Terrain", kind: "3D", tint: "#86efac" },
  { id: "form", name: "Validated Form", kind: "componente", tint: "#f9a8d4" },
];

export function SearchFieldDemo() {
  const { copy } = useCopy();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const rows = SEARCH_ROWS.filter((row) =>
    `${row.name} ${row.kind}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="ddx-demo !block !p-3">
      <label className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 focus-within:border-accent">
        <span aria-hidden="true" className="text-fg-faint">⌕</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              document.getElementById("ddx-search-first")?.focus();
            }
          }}
          placeholder={copy.searchPlaceholder}
          aria-label={copy.searchLabel}
          className="w-full bg-transparent py-0.5 text-[12px] outline-none placeholder:text-fg-faint"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={copy.clear}
            className="text-fg-faint hover:text-fg"
          >
            ×
          </button>
        )}
      </label>

      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-fg-faint" aria-live="polite">
        {copy.results(rows.length, SEARCH_ROWS.length)}
      </p>

      <ul className="mt-1.5 space-y-1">
        {rows.map((row, index) => (
          <li key={row.id}>
            <button
              type="button"
              id={index === 0 ? "ddx-search-first" : undefined}
              onClick={() => setActive(row.id)}
              aria-pressed={active === row.id}
              className={`flex w-full items-center gap-2 rounded-lg border px-2 py-1 text-left text-[11.5px] transition ${
                active === row.id
                  ? "border-accent bg-accent/10 text-fg"
                  : "border-line/70 text-fg-muted hover:border-line-strong hover:text-fg"
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: row.tint }} aria-hidden="true" />
              <span className="flex-1 truncate">{row.name}</span>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-fg-faint">
                {row.kind === "efeito" ? copy.kinds.efeito : row.kind === "componente" ? copy.kinds.componente : row.kind}
              </span>
            </button>
          </li>
        ))}
        {rows.length === 0 && (
          <li className="rounded-lg border border-dashed border-line px-2 py-3 text-center text-[11px] text-fg-faint">
            {copy.empty(query)}
          </li>
        )}
      </ul>
      <span className="ddx-demo-label">search · filtro imediato</span>
    </div>
  );
}

/* -------------------------------------------------------------------- carousel */

const SLIDES = [
  { id: "a", title: "Aurora", titleEn: "Aurora", note: "gradiente radial", noteEn: "radial gradient", colors: ["#0f766e", "#22d3ee"] },
  { id: "b", title: "Prisma", titleEn: "Prism", note: "dispersão ótica", noteEn: "optical dispersion", colors: ["#7c3aed", "#f472b6"] },
  { id: "c", title: "Terreno", titleEn: "Terrain", note: "geometria procedural", noteEn: "procedural geometry", colors: ["#b45309", "#facc15"] },
  { id: "d", title: "Cristal", titleEn: "Crystal", note: "refração", noteEn: "refraction", colors: ["#1d4ed8", "#93c5fd"] },
];

export function CarouselDemo() {
  const { copy, en } = useCopy();
  const [index, setIndex] = useState(0);
  const total = SLIDES.length;
  const titleOf = (slide: (typeof SLIDES)[number]) => (en ? slide.titleEn : slide.title);
  const go = (next: number) => setIndex((next + total) % total);

  return (
    <div
      className="ddx-demo !block !p-3"
      role="group"
      aria-roledescription="carrossel"
      aria-label="Demonstração de carrossel"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          go(index + 1);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(index - 1);
        }
      }}
      tabIndex={0}
    >
      <div className="relative overflow-hidden rounded-lg border border-line">
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {SLIDES.map((slide, position) => (
            <div
              key={slide.id}
              className="flex h-[104px] w-full flex-none flex-col justify-end p-2.5"
              style={{ background: `linear-gradient(135deg, ${slide.colors[0]}, ${slide.colors[1]})` }}
              aria-hidden={position !== index}
            >
              <strong className="text-[13px] text-white drop-shadow">{titleOf(slide)}</strong>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/80">
                {en ? slide.noteEn : slide.note}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between">
        <div className="flex gap-1">
          {SLIDES.map((slide, position) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setIndex(position)}
              aria-label={copy.goTo(titleOf(slide))}
              aria-current={position === index ? "true" : undefined}
              className={`h-1.5 rounded-full transition-all ${position === index ? "w-4 bg-accent" : "w-1.5 bg-fg-faint/40 hover:bg-fg-faint"}`}
            />
          ))}
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={() => go(index - 1)} className="ddx-carousel-button" aria-label={copy.prev}>
            ‹
          </button>
          <button type="button" onClick={() => go(index + 1)} className="ddx-carousel-button" aria-label={copy.next}>
            ›
          </button>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {copy.slideOf(index + 1, total, titleOf(SLIDES[index]!))}
      </p>
      <span className="ddx-demo-label">carousel · snap + teclado</span>
    </div>
  );
}

/* ------------------------------------------------------------------ chat demo */

type ChatMessage = { id: string; from: "user" | "bot"; text: string };

export function ChatDemo() {
  const { copy } = useCopy();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "hello", from: "bot", text: copy.chatHello },
  ]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => {
      setMessages((rows) => [...rows, { id: crypto.randomUUID(), from: "bot", text: copy.chatReply }]);
      setBusy(false);
    }, 700);
    return () => clearTimeout(timer);
  }, [busy, copy.chatReply]);

  function send() {
    const text = draft.trim();
    if (!text || busy) return;
    setMessages((rows) => [...rows, { id: crypto.randomUUID(), from: "user", text }]);
    setDraft("");
    setBusy(true);
  }

  return (
    <div className="ddx-demo !block !p-3">
      <ul className="max-h-[112px] space-y-1.5 overflow-y-auto pr-1">
        {messages.map((message) => (
          <li
            key={message.id}
            className={`w-fit max-w-[88%] rounded-xl px-2.5 py-1.5 text-[11.5px] leading-snug ${
              message.from === "user"
                ? "ml-auto bg-accent/15 text-fg"
                : "bg-surface text-fg-muted"
            }`}
          >
            {message.text}
          </li>
        ))}
        {busy && (
          <li className="flex gap-1 rounded-xl bg-surface px-2.5 py-2" aria-label={copy.replying}>
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="h-1 w-1 animate-bounce rounded-full bg-fg-faint"
                style={{ animationDelay: `${dot * 120}ms` }}
              />
            ))}
          </li>
        )}
      </ul>
      <form
        className="mt-2 flex items-end gap-1.5"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              send();
            }
          }}
          rows={1}
          placeholder={copy.chatPlaceholder}
          aria-label={copy.chatLabel}
          className="max-h-16 min-h-[30px] flex-1 resize-none rounded-lg border border-line bg-surface px-2 py-1.5 text-[11.5px] outline-none placeholder:text-fg-faint focus:border-accent"
        />
        <button
          type="submit"
          disabled={!draft.trim() || busy}
          className="h-[30px] rounded-lg bg-accent px-2.5 text-[11px] font-medium text-accent-ink disabled:opacity-40"
        >
          {copy.send}
        </button>
      </form>
      <span className="ddx-demo-label">chat · estado local</span>
    </div>
  );
}

/* --------------------------------------------------------------- form demo */

export function FormDemo() {
  const { copy } = useCopy();
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError(copy.emailError);
      setSaved(null);
      return;
    }
    setError(null);
    setSaved(value);
    setEmail("");
  }

  return (
    <div className="ddx-demo !block !p-4">
      <form onSubmit={submit} noValidate className="space-y-2">
        <label htmlFor={emailId} className="block font-mono text-[10px] uppercase tracking-[0.12em] text-fg-faint">
          {copy.emailLabel}
        </label>
        <div className="flex gap-1.5">
          <input
            id={emailId}
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${emailId}-error` : undefined}
            placeholder="nome@dominio.pt"
            className={`min-w-0 flex-1 rounded-lg border bg-surface px-2 py-1.5 text-[11.5px] outline-none focus:border-accent ${
              error ? "border-rose-400/70" : "border-line"
            }`}
          />
          <button type="submit" className="rounded-lg border border-accent/60 bg-accent/15 px-2.5 text-[11px] text-accent">
            {copy.validate}
          </button>
        </div>
        {error && (
          <p id={`${emailId}-error`} role="alert" className="text-[10.5px] text-rose-300">
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="text-[10.5px] text-accent">
            {copy.emailOk(saved)}
          </p>
        )}
      </form>
      <span className="ddx-demo-label">form · validação no browser</span>
    </div>
  );
}
