"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent, KeyboardEvent } from "react";
import type { EngineComponent, EngineProps } from "@/components/design/experience-types";

const column: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", gap: 8, maxWidth: "100%" };
const row: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: 6, flexWrap: "wrap" };
const smallButton = (active = false): CSSProperties => ({
  border: "1px solid var(--line-strong)",
  borderRadius: 6,
  padding: "3px 8px",
  fontSize: 10,
  color: active ? "var(--accent-ink)" : "var(--fg-muted)",
  background: active ? "var(--accent)" : "transparent",
  fontWeight: active ? 700 : 400,
});
const chip = (active = false): CSSProperties => ({
  border: "1px solid",
  borderColor: active ? "var(--accent)" : "var(--line)",
  background: active ? "color-mix(in oklab, var(--accent) 16%, transparent)" : "var(--surface-2)",
  color: "var(--fg)",
  borderRadius: 8,
  padding: "5px 9px",
  fontSize: 11,
});

/** Unit 1 — shadcn/ui */
function DialogFocus({ cfg, en }: EngineProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const fields = Math.max(1, Math.min(3, cfg.density));
  const title = en ? "Rename project" : "Renomear projeto";

  useEffect(() => {
    if (!open) return;
    const focusables = dialog.current?.querySelectorAll<HTMLElement>("input, button");
    focusables?.[0]?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    window.setTimeout(() => trigger.current?.focus(), 0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (event.key !== "Tab" || !dialog.current) return;
    const items = Array.from(dialog.current.querySelectorAll<HTMLElement>("input, button"));
    if (items.length === 0) return;
    const first = items[0]!;
    const last = items[items.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div style={{ ...column, gap: 4 + cfg.density * 2 }}>
      <button ref={trigger} type="button" onClick={() => setOpen(true)} style={smallButton(true)}>
        {en ? "Open dialog" : "Abrir diálogo"}
      </button>
      <span style={{ fontSize: 10, color: "var(--fg-muted)" }}>
        {fields} {en ? (fields === 1 ? "field" : "fields") : "campos"} · {done ? (en ? "saved" : "guardado") : "Tab / Esc"}
      </span>
      {open && (
        <div
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onKeyDown={onKeyDown}
          style={{ border: "1px solid var(--accent)", borderRadius: 10, background: "var(--surface)", padding: 10, width: 190, display: "grid", gap: 6 }}
        >
          <strong style={{ fontSize: 11 }}>{title}</strong>
          {Array.from({ length: fields }, (_, index) => (
            <input
              key={index}
              value={index === 0 ? name : undefined}
              onChange={(event) => index === 0 && setName(event.target.value)}
              aria-label={`${en ? "Field" : "Campo"} ${index + 1}`}
              placeholder={`${en ? "Field" : "Campo"} ${index + 1}`}
              style={{ border: "1px solid var(--line)", borderRadius: 5, background: "var(--surface-2)", padding: "3px 6px", fontSize: 10, color: "var(--fg)" }}
            />
          ))}
          <div style={row}>
            <button type="button" onClick={close} style={smallButton()}>{en ? "Cancel" : "Cancelar"}</button>
            <button type="button" onClick={() => { setDone(true); close(); }} style={smallButton(true)}>{en ? "Save" : "Guardar"}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function FormValidate({ cfg, en }: EngineProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const min = 6 + cfg.density * 2;
  function submit(event: FormEvent) {
    event.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length >= min;
    setStatus(ok ? "ok" : "error");
  }
  return (
    <form onSubmit={submit} style={{ ...column, width: 210, gap: 4 + cfg.density * 2 }} noValidate>
      <label style={{ width: "100%", fontSize: 10, color: "var(--fg-muted)" }}>
        Email
        <input
          type="email"
          value={email}
          onChange={(event) => { setEmail(event.target.value); setStatus("idle"); }}
          aria-describedby="ddx-xv-hint"
          aria-invalid={status === "error"}
          maxLength={40 + cfg.density * 10}
          placeholder="nome@exemplo.pt"
          style={{ marginTop: 3, width: "100%", border: `1px solid ${status === "error" ? "#f87171" : "var(--line-strong)"}`, borderRadius: 6, background: "var(--surface-2)", padding: "5px 7px", fontSize: 11, color: "var(--fg)" }}
        />
      </label>
      <span id="ddx-xv-hint" style={{ fontSize: 9.5, color: status === "error" ? "#fca5a5" : "var(--fg-faint)" }}>
        {en ? `At least ${min} characters and a valid address.` : `Mínimo ${min} caracteres e endereço válido.`}
      </span>
      <button type="submit" style={smallButton(true)}>{en ? "Validate" : "Validar"}</button>
      <span aria-live="polite" style={{ fontSize: 10, color: "var(--accent)" }}>
        {status === "ok" ? (en ? "Valid address." : "Endereço válido.") : status === "error" ? (en ? "Check the address." : "Confirma o endereço.") : ""}
      </span>
    </form>
  );
}

function TabsRoving({ cfg, en }: EngineProps) {
  const count = Math.max(2, Math.min(4, cfg.density + 1));
  const labels = en ? ["Overview", "Props", "Tokens", "Events"] : ["Resumo", "Props", "Tokens", "Eventos"];
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  function move(delta: number) {
    const next = (active + delta + count) % count;
    setActive(next);
    refs.current[next]?.focus();
  }
  return (
    <div style={{ ...column, width: 220 }}>
      <div role="tablist" aria-label={en ? "Tabs" : "Separadores"} style={{ ...row, gap: 4 + cfg.density }}>
        {labels.slice(0, count).map((label, index) => (
          <button
            key={label}
            ref={(node) => { refs.current[index] = node; }}
            role="tab"
            id={`ddx-tab-${index}`}
            aria-selected={active === index}
            aria-controls={`ddx-panel-${index}`}
            tabIndex={active === index ? 0 : -1}
            type="button"
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") move(1);
              if (event.key === "ArrowLeft") move(-1);
              if (event.key === "Home") move(-active);
              if (event.key === "End") move(count - 1 - active);
            }}
            style={smallButton(active === index)}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`ddx-panel-${active}`} aria-labelledby={`ddx-tab-${active}`} style={{ ...chip(true), width: "100%", textAlign: "center", fontSize: 10.5 }}>
        {en ? `Panel ${active + 1} of ${count}: the roving tab index stays on the active tab.` : `Painel ${active + 1} de ${count}: o índice de foco fica no separador ativo.`}
      </div>
    </div>
  );
}

/** Unit 2 — Uiverse */
function CssToggle({ cfg, en, duration }: EngineProps) {
  const [on, setOn] = useState(true);
  const scale = 1 + (cfg.density - 2) * 0.14;
  return (
    <div style={{ ...column, gap: 6 }}>
      <button
        type="button"
        role="switch"
        aria-label={en ? "CSS switch demo" : "Interruptor CSS de demonstração"}
        aria-checked={on}
        onClick={() => setOn((value) => !value)}
        style={{
          width: 54 * scale,
          height: 28 * scale,
          borderRadius: 999,
          border: "1px solid var(--line-strong)",
          background: on ? "var(--accent)" : "var(--surface-2)",
          padding: 3,
          display: "flex",
          justifyContent: on ? "flex-end" : "flex-start",
          transitionProperty: "background",
          transitionDuration: duration,
        }}
      >
        <span style={{ width: 20 * scale, height: 20 * scale, borderRadius: "50%", background: on ? "var(--accent-ink)" : "var(--fg-muted)", display: "block", transitionProperty: "all", transitionDuration: duration }} />
      </button>
      <span style={{ fontSize: 10, color: "var(--fg-muted)" }}>{on ? (en ? "On · CSS switch" : "Ligado · interruptor CSS") : en ? "Off" : "Desligado"}</span>
    </div>
  );
}

function CssLoader({ cfg, en, duration }: EngineProps) {
  const modes = ["ring", "dots", "bars"] as const;
  const [mode, setMode] = useState<number>(0);
  const count = Math.max(3, cfg.density + 2);
  const current = modes[mode % modes.length]!;
  return (
    <div style={{ ...column, gap: 4 + cfg.density * 2 }}>
      <div style={row} aria-hidden="true">
        {current === "ring" && (
          <span style={{ width: 26 + cfg.density * 4, height: 26 + cfg.density * 4, borderRadius: "50%", border: `3px solid var(--line)`, borderTopColor: "var(--accent)", animation: `ddx-exp-spin ${duration} linear infinite` }} />
        )}
        {current === "dots" && Array.from({ length: count }, (_, index) => (
          <span key={index} style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent)", animation: `ddx-exp-drop ${duration} ease-in-out infinite`, animationDelay: `${index * 90}ms` }} />
        ))}
        {current === "bars" && Array.from({ length: count }, (_, index) => (
          <span key={index} style={{ width: 4, height: 12 + cfg.density * 6, borderRadius: 2, background: "var(--accent)", animation: `ddx-exp-drop ${duration} ease-in-out infinite alternate`, animationDelay: `${index * 80}ms` }} />
        ))}
      </div>
      <div style={row}>
        {modes.map((entry, index) => (
          <button key={entry} type="button" onClick={() => setMode(index)} aria-pressed={mode === index} style={smallButton(mode === index)}>{entry}</button>
        ))}
      </div>
      <span style={{ fontSize: 10, color: "var(--fg-muted)" }}>{en ? `${count} items · ${cfg.speed}× speed` : `${count} itens · velocidade ${cfg.speed}×`}</span>
    </div>
  );
}

function RadioCards({ cfg, en }: EngineProps) {
  const options = en ? ["Starter", "Pro", "Team", "Scale"] : ["Início", "Pro", "Equipa", "Escala"];
  const count = Math.max(2, Math.min(4, cfg.density + 1));
  const [value, setValue] = useState(0);
  return (
    <fieldset style={{ ...column, border: 0, padding: 0, margin: 0 }}>
      <legend style={{ fontSize: 10, color: "var(--fg-muted)", marginBottom: 4 }}>{en ? "Choose a size" : "Escolhe um tamanho"}</legend>
      <div style={{ ...row, gap: 4 + cfg.density * 2 }}>
        {options.slice(0, count).map((label, index) => (
          <label key={label} style={{ ...chip(value === index), cursor: "pointer", fontSize: 10.5 }}>
            <input type="radio" name="ddx-radio-cards" checked={value === index} onChange={() => setValue(index)} style={{ position: "absolute", opacity: 0, pointerEvents: "none" }} />
            {label}
          </label>
        ))}
      </div>
      <span style={{ fontSize: 10, color: "var(--accent)" }}>{en ? "Selected" : "Selecionado"}: {options[value]}</span>
    </fieldset>
  );
}

/** Unit 3 — 21st.dev */
function PricingToggle({ cfg, en }: EngineProps) {
  const [yearly, setYearly] = useState(false);
  const count = Math.max(2, Math.min(3, cfg.density));
  const plans = (en ? ["Solo", "Studio", "Agency"] : ["Individual", "Estúdio", "Agência"]).slice(0, count);
  const base = [9, 19, 39];
  return (
    <div style={{ ...column, width: 214, gap: 4 + cfg.density * 2 }}>
      <div style={row}>
        <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)} style={smallButton(!yearly)}>{en ? "Monthly" : "Mensal"}</button>
        <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)} style={smallButton(yearly)}>{en ? "Yearly" : "Anual"}</button>
      </div>
      <div style={{ ...row, alignItems: "stretch", width: "100%", gap: 4 + cfg.density }}>
        {plans.map((plan, index) => (
          <div key={plan} style={{ ...chip(index === 1), flex: 1, textAlign: "center", padding: "7px 4px" }}>
            <div style={{ fontSize: 9.5, color: "var(--fg-muted)" }}>{plan}</div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{yearly ? Math.round((base[index] ?? 9) * 10 * 0.85) : (base[index] ?? 9)}€</div>
            <div style={{ fontSize: 8.5, color: "var(--fg-faint)" }}>{en ? "demo value" : "valor de exemplo"}{yearly ? (en ? " /yr" : " /ano") : (en ? " /mo" : " /mês")}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CommandFilter({ cfg, en }: EngineProps) {
  const pool = en
    ? ["Open library", "New board", "Search effects", "Toggle theme", "Copy tokens", "Open mixer"]
    : ["Abrir biblioteca", "Novo board", "Procurar efeitos", "Alternar tema", "Copiar tokens", "Abrir mixer"];
  const count = Math.min(pool.length, Math.max(3, cfg.density + 2));
  const items = pool.slice(0, count);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const filtered = items.filter((item) => item.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div style={{ ...column, width: 210, alignItems: "stretch", gap: 4 + cfg.density }}>
      <input
        value={query}
        onChange={(event) => { setQuery(event.target.value); setIndex(0); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") { event.preventDefault(); setIndex((value) => Math.min(filtered.length - 1, value + 1)); }
          if (event.key === "ArrowUp") { event.preventDefault(); setIndex((value) => Math.max(0, value - 1)); }
        }}
        placeholder={en ? "Type a command…" : "Escreve um comando…"}
        aria-label={en ? "Filter commands" : "Filtrar comandos"}
        style={{ border: "1px solid var(--line-strong)", borderRadius: 6, background: "var(--surface-2)", padding: "4px 7px", fontSize: 10.5, color: "var(--fg)" }}
      />
      <ul style={{ display: "grid", gap: 2, margin: 0, padding: 0, listStyle: "none" }}>
        {filtered.map((item, position) => (
          <li key={item}>
            <button type="button" onMouseEnter={() => setIndex(position)} style={{ ...chip(index === position), width: "100%", textAlign: "left", fontSize: 10 }}>{item}</button>
          </li>
        ))}
        {filtered.length === 0 && <li style={{ fontSize: 10, color: "var(--fg-faint)" }}>{en ? "No command found." : "Nenhum comando encontrado."}</li>}
      </ul>
    </div>
  );
}

function FaqAccordion({ cfg, en, duration }: EngineProps) {
  const questions = en
    ? ["Can I use it offline?", "Does it store my data?", "How do I export?"]
    : ["Pode usar sem rede?", "Guarda os meus dados?", "Como exporto?"];
  const count = Math.max(2, Math.min(3, cfg.density));
  const [open, setOpen] = useState(0);
  return (
    <div style={{ ...column, width: 210, alignItems: "stretch", gap: 3 + cfg.density }}>
      {questions.slice(0, count).map((question, index) => (
        <div key={question} style={{ border: "1px solid var(--line)", borderRadius: 7, background: "var(--surface-2)" }}>
          <button type="button" aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)} style={{ width: "100%", textAlign: "left", background: "transparent", color: "var(--fg)", boxShadow: open === index ? "inset 2px 0 0 var(--accent)" : undefined, fontSize: 10.5, padding: "5px 7px", fontWeight: 600 }}>
            {question}
          </button>
          <div style={{ display: "grid", gridTemplateRows: open === index ? "1fr" : "0fr", transitionProperty: "grid-template-rows", transitionDuration: duration }}>
            <p style={{ overflow: "hidden", margin: 0, padding: open === index ? "0 7px 6px" : "0 7px", fontSize: 9.5, color: "var(--fg-muted)" }}>
              {en ? "Yes. The answer lives in local data and no request leaves the page." : "Sim. A resposta vive em dados locais e nenhum pedido sai da página."}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Unit 4 — Tailwind Plus */
function HeroLayout({ cfg, en }: EngineProps) {
  const layouts = en ? ["Centred", "Split", "Left"] : ["Centrado", "Dividido", "Esquerda"];
  const [layout, setLayout] = useState(0);
  const links = cfg.density + 1;
  return (
    <div style={{ ...column, width: 220, gap: 4 + cfg.density * 2 }}>
      <div style={{ ...row, gap: 3 }}>
        {layouts.map((label, index) => (
          <button key={label} type="button" onClick={() => setLayout(index)} aria-pressed={layout === index} style={smallButton(layout === index)}>{label}</button>
        ))}
      </div>
      <div style={{ width: "100%", border: "1px solid var(--line)", borderRadius: 9, background: "var(--surface-2)", padding: 8, display: "flex", flexDirection: layout === 1 ? "row" : "column", alignItems: layout === 0 ? "center" : "flex-start", gap: 6 }}>
        <div style={{ display: "flex", gap: 4 }}>
          {Array.from({ length: links }, (_, index) => <span key={index} style={{ width: 12, height: 4, borderRadius: 99, background: index === 0 ? "var(--accent)" : "var(--line-strong)" }} />)}
        </div>
        <div style={{ flex: 1, textAlign: layout === 0 ? "center" : "left" }}>
          <div style={{ height: 8, width: layout === 0 ? "75%" : "90%", margin: layout === 0 ? "0 auto 4px" : "0 0 4px", background: "var(--fg)", opacity: 0.8, borderRadius: 2 }} />
          <div style={{ height: 5, width: "65%", margin: layout === 0 ? "0 auto 6px" : "0 0 6px", background: "var(--line-strong)", borderRadius: 2 }} />
          <span style={{ display: "inline-block", padding: "3px 8px", borderRadius: 5, background: "var(--accent)", color: "var(--accent-ink)", fontSize: 9, fontWeight: 700 }}>{en ? "Start" : "Começar"}</span>
        </div>
      </div>
    </div>
  );
}

function FeatureTabs({ cfg, en }: EngineProps) {
  const features = en
    ? [
        { name: "Search", text: "Results keep their source and date." },
        { name: "Boards", text: "Saved items become a specification." },
        { name: "Export", text: "CSS and JSON carry the exact values." },
      ]
    : [
        { name: "Pesquisa", text: "Os resultados mantêm a fonte e a data." },
        { name: "Boards", text: "Os itens guardados geram uma especificação." },
        { name: "Exportar", text: "CSS e JSON levam os valores exatos." },
      ];
  const [active, setActive] = useState(0);
  const proofs = Math.max(1, Math.min(3, cfg.density));
  return (
    <div style={{ ...column, width: 220, gap: 4 + cfg.density }}>
      <div role="tablist" style={row}>
        {features.map((feature, index) => (
          <button key={feature.name} type="button" role="tab" aria-selected={active === index} onClick={() => setActive(index)} style={smallButton(active === index)}>{feature.name}</button>
        ))}
      </div>
      <div role="tabpanel" style={{ ...chip(true), width: "100%" }}>
        <strong style={{ fontSize: 10.5 }}>{features[active]?.name}</strong>
        <p style={{ margin: "3px 0 0", fontSize: 9.5, color: "var(--fg-muted)" }}>{features[active]?.text}</p>
        <div style={{ display: "flex", gap: 3, marginTop: 5 }}>
          {Array.from({ length: proofs }, (_, index) => <span key={index} style={{ height: 3, flex: 1, borderRadius: 99, background: "var(--accent)", opacity: 0.35 + index * 0.25 }} />)}
        </div>
      </div>
    </div>
  );
}

function StatsGrid({ cfg, en, duration }: EngineProps) {
  const values = [24, 180, 96, 12];
  const labels = en ? ["Sources", "Demos", "Tests", "Themes"] : ["Fontes", "Demos", "Testes", "Temas"];
  const count = Math.max(2, Math.min(4, cfg.density + 1));
  const [run, setRun] = useState(0);
  return (
    <div style={{ ...column, width: 214, gap: 4 + cfg.density }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(2, count)}, 1fr)`, gap: 4 }}>
        {values.slice(0, count).map((value, index) => (
          <div key={labels[index]} style={{ ...chip(index === 0), textAlign: "center", padding: "6px 4px" }}>
            <div key={run} style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700, color: index === 0 ? "var(--accent)" : "var(--fg)", animation: `ddx-x-pop ${duration} ease` }}>{value}</div>
            <div style={{ fontSize: 8.5, color: "var(--fg-faint)" }}>{labels[index]}</div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setRun((value) => value + 1)} style={smallButton()}>{en ? "Replay" : "Repetir"}</button>
    </div>
  );
}

/** Unit 5 — HyperUI */
function AlertDismiss({ cfg, en }: EngineProps) {
  const [open, setOpen] = useState(true);
  const [tone, setTone] = useState(0);
  const tones = en ? ["Info", "Done", "Warning"] : ["Info", "Feito", "Aviso"];
  return (
    <div style={{ ...column, width: 214, gap: 4 + cfg.density }}>
      {open ? (
        <div role="status" style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", border: "1px solid var(--accent)", background: "color-mix(in oklab, var(--accent) 12%, transparent)", borderRadius: 8, padding: `5px ${4 + cfg.density * 2}px` }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent)", flex: "none" }} />
          <span style={{ flex: 1, fontSize: 9.5, color: "var(--fg)" }}>{en ? "Export ready in the local workspace." : "Exportação pronta no workspace local."}</span>
          <button type="button" aria-label={en ? "Dismiss alert" : "Fechar alerta"} onClick={() => setOpen(false)} style={smallButton()}>×</button>
        </div>
      ) : (
        <button type="button" onClick={() => setOpen(true)} style={smallButton(true)}>{en ? "Show alert again" : "Mostrar alerta outra vez"}</button>
      )}
      <div style={row}>
        {tones.map((label, index) => <button key={label} type="button" onClick={() => { setTone(index); setOpen(true); }} aria-pressed={tone === index} style={smallButton(tone === index)}>{label}</button>)}
      </div>
    </div>
  );
}

function TableSort({ cfg, en }: EngineProps) {
  const all = en
    ? [{ name: "Aurora", score: 82 }, { name: "Bento", score: 67 }, { name: "Card", score: 91 }, { name: "Dock", score: 74 }, { name: "Grid", score: 58 }]
    : [{ name: "Aurora", score: 82 }, { name: "Bento", score: 67 }, { name: "Cartão", score: 91 }, { name: "Dock", score: 74 }, { name: "Grelha", score: 58 }];
  const rows = all.slice(0, Math.max(2, Math.min(5, cfg.density + 2)));
  const [by, setBy] = useState<"name" | "score">("score");
  const [desc, setDesc] = useState(true);
  const sorted = [...rows].sort((a, b) => {
    const result = by === "name" ? a.name.localeCompare(b.name) : a.score - b.score;
    return desc ? -result : result;
  });
  function sort(column: "name" | "score") {
    if (by === column) setDesc((value) => !value);
    else { setBy(column); setDesc(column === "score"); }
  }
  return (
    <table style={{ width: 210, borderCollapse: "collapse", fontSize: 10 }}>
      <caption style={{ captionSide: "bottom", fontSize: 9, color: "var(--fg-faint)", paddingTop: 3 }}>{en ? `Sorted by ${by}, ${desc ? "descending" : "ascending"}.` : `Ordenado por ${by}, ${desc ? "descendente" : "ascendente"}.`}</caption>
      <thead>
        <tr>
          {(["name", "score"] as const).map((column) => (
            <th key={column} aria-sort={by === column ? (desc ? "descending" : "ascending") : "none"} style={{ borderBottom: "1px solid var(--line)", padding: "3px 5px", textAlign: "left" }}>
              <button type="button" onClick={() => sort(column)} style={{ ...smallButton(by === column), padding: "1px 4px" }}>{column === "name" ? (en ? "Name" : "Nome") : (en ? "Score" : "Nota")} {by === column ? (desc ? "↓" : "↑") : ""}</button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.map((entry) => (
          <tr key={entry.name}>
            <td style={{ padding: "3px 5px", borderBottom: "1px solid var(--line)" }}>{entry.name}</td>
            <td style={{ padding: "3px 5px", borderBottom: "1px solid var(--line)", color: "var(--accent)", fontFamily: "var(--font-mono)" }}>{entry.score}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function NewsletterValidate({ cfg, en }: EngineProps) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (email.includes("@")) setSent(true); }} style={{ ...column, width: 212, gap: 4 + cfg.density * 2 }} noValidate>
      <label style={{ width: "100%", fontSize: 10, color: "var(--fg-muted)" }}>
        {en ? "Email for updates" : "Email para novidades"}
        <input
          type="email"
          required
          value={email}
          onChange={(event) => { setEmail(event.target.value); setSent(false); }}
          placeholder="nome@exemplo.pt"
          maxLength={36 + cfg.density * 12}
          style={{ marginTop: 3, width: "100%", border: "1px solid var(--line-strong)", borderRadius: 6, background: "var(--surface-2)", padding: "4px 7px", fontSize: 10.5, color: "var(--fg)" }}
        />
      </label>
      <button type="submit" style={smallButton(true)}>{sent ? (en ? "Subscribed (demo)" : "Subscrito (demo)") : en ? "Subscribe" : "Subscrever"}</button>
      <span aria-live="polite" style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{sent ? (en ? "Nothing was sent to a server." : "Nada foi enviado para um servidor.") : en ? "Validated in this browser only." : "Validado apenas neste browser."}</span>
    </form>
  );
}

/** Unit 6 — Magic UI */
function OrbitRings({ cfg, en, duration }: EngineProps) {
  const rings = Math.max(2, Math.min(3, cfg.density));
  const dots = cfg.density + 1;
  return (
    <div style={{ ...column, gap: 4 }}>
      <div style={{ position: "relative", width: 134, height: 134, display: "grid", placeItems: "center" }} aria-hidden="true">
        {Array.from({ length: rings }, (_, ring) => {
          const size = 58 + ring * 34;
          return (
            <div key={ring} style={{ position: "absolute", width: size, height: size, borderRadius: "50%", border: "1px solid var(--line-strong)", animation: `ddx-x-spin ${duration} linear infinite ${ring % 2 ? "reverse" : "normal"}`, animationDuration: `${Math.round((2600 + ring * 900) / cfg.speed)}ms` }}>
              {Array.from({ length: dots }, (_, dot) => {
                const angle = (dot / dots) * Math.PI * 2;
                return <span key={dot} style={{ position: "absolute", left: `calc(50% + ${Math.cos(angle) * (size / 2)}px - ${3 + ring}px)`, top: `calc(50% + ${Math.sin(angle) * (size / 2)}px - ${3 + ring}px)`, width: 6 + ring * 2, height: 6 + ring * 2, borderRadius: "50%", background: "var(--accent)", opacity: 0.55 + ring * 0.15 }} />;
              })}
            </div>
          );
        })}
        <span style={{ width: 16, height: 16, borderRadius: "50%", background: "var(--accent)" }} />
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-muted)" }}>{rings} {en ? "rings" : "anéis"} · {dots} {en ? "dots each" : "pontos cada"}</span>
    </div>
  );
}

function BentoSpotlight({ cfg, en, duration }: EngineProps) {
  const count = Math.max(4, cfg.density + 3);
  const labels = en ? ["Hero", "Stats", "Cards", "Logs", "Docs", "CTA"] : ["Hero", "Métricas", "Cartões", "Registos", "Docs", "CTA"];
  const [active, setActive] = useState(0);
  return (
    <div style={{ ...column, width: 218, gap: 4 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 4 + cfg.density, width: "100%" }} onPointerMove={(event) => {
        const target = (event.target as HTMLElement).closest<HTMLElement>("[data-tile]");
        if (target) setActive(Number(target.dataset.tile ?? 0));
      }}>
        {labels.slice(0, Math.min(6, count)).map((label, index) => (
          <div
            key={label}
            data-tile={index}
            style={{
              borderRadius: 8,
              border: "1px solid var(--line)",
              background: active === index ? "radial-gradient(circle at 50% 30%, color-mix(in oklab, var(--accent) 35%, transparent), var(--surface-2) 70%)" : "var(--surface-2)",
              padding: `${6 + cfg.density * 2}px 8px`,
              fontSize: 10,
              transitionProperty: "background",
              transitionDuration: duration,
              color: active === index ? "var(--fg)" : "var(--fg-muted)",
            }}
          >
            {label}
          </div>
        ))}
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{en ? "Move the pointer over a tile." : "Passa o ponteiro por um bloco."}</span>
    </div>
  );
}

function NumberTicker({ cfg, en, duration, params }: EngineProps) {
  const target = params?.value ?? 900 + cfg.density * 320;
  const [shown, setShown] = useState(0);
  const [key, setKey] = useState(0);
  useEffect(() => {
    let frame = 0;
    const total = Math.max(2, Math.round(20 / cfg.speed));
    const timer = window.setInterval(() => {
      frame += 1;
      const eased = 1 - (1 - frame / total) ** 2;
      setShown(Math.round(target * Math.min(1, eased)));
      if (frame >= total) window.clearInterval(timer);
    }, Math.max(16, Math.round(24 / cfg.speed)));
    return () => window.clearInterval(timer);
  }, [key, target, cfg.speed]);
  return (
    <div style={{ ...column, gap: 5 }}>
      <span key={key} style={{ fontFamily: "var(--font-mono)", fontSize: 26, fontWeight: 700, color: "var(--accent)", fontVariantNumeric: "tabular-nums", transitionProperty: "color", transitionDuration: duration }}>{shown}</span>
      <button type="button" onClick={() => { setShown(0); setKey((value) => value + 1); }} style={smallButton()}>{en ? "Replay ticker" : "Repetir contador"}</button>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{en ? `Target ${target}` : `Alvo ${target}`}</span>
    </div>
  );
}

/** Unit 7 — React Bits */
function SplitHover({ cfg, en, duration, params }: EngineProps) {
  const [active, setActive] = useState(-1);
  const word = (params?.items?.[0] ?? (en ? "MOTION" : "MOVER")).slice(0, Math.max(4, Math.min(8, cfg.density + 2))).split("");
  return (
    <div style={{ ...column, gap: 5 }}>
      <div style={row} role="img" aria-label={word.join("")}>
        {word.map((letter, index) => (
          <span
            key={index}
            aria-hidden="true"
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(-1)}
            style={{ fontFamily: "var(--font-mono)", fontSize: 22 + cfg.density * 4, fontWeight: 800, color: active === index ? "var(--accent)" : "var(--fg)", transform: active === index ? "translateY(-6px) rotate(-4deg)" : "none", transitionProperty: "transform, color", transitionDuration: duration, display: "inline-block" }}
          >
            {letter}
          </span>
        ))}
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{en ? "Each letter answers the pointer." : "Cada letra responde ao ponteiro."}</span>
    </div>
  );
}

function CursorTrail({ cfg, en, duration }: EngineProps) {
  const count = Math.max(3, cfg.density * 2);
  const [colours, setColours] = useState<number[]>(() => Array.from({ length: count }, (_, index) => index));
  return (
    <div style={{ ...column, gap: 5 }}>
      <div
        onPointerMove={(event) => setColours((current) => [current[0]! + 1 + (event.clientX % 3), ...current].slice(0, count))}
        style={{ position: "relative", width: 150, height: 62, borderRadius: 9, border: "1px dashed var(--line-strong)", background: "var(--surface-2)", overflow: "hidden" }}
      >
        {colours.map((seed, index) => (
          <span key={`${seed}-${index}`} style={{ position: "absolute", left: `${12 + ((seed * 37) % 80)}%`, top: `${18 + ((seed * 23) % 56)}%`, width: 6, height: 6, borderRadius: "50%", background: "var(--accent)", opacity: 1 - index / (count + 1), transitionProperty: "opacity", transitionDuration: duration }} />
        ))}
        <span style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 9.5, color: "var(--fg-faint)", pointerEvents: "none" }}>{en ? "Move the pointer here" : "Move o ponteiro aqui"}</span>
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{count} {en ? "trail points" : "pontos de rasto"}</span>
    </div>
  );
}

function CountUp({ cfg, en, duration }: EngineProps) {
  const count = Math.max(2, Math.min(4, cfg.density + 1));
  const targets = [42, 128, 512, 1024].slice(0, count);
  const labels = en ? ["Items", "Demos", "Exports", "Tokens"] : ["Itens", "Demos", "Exports", "Tokens"];
  const [run, setRun] = useState(0);
  return (
    <div style={{ ...column, width: 206, gap: 4 + cfg.density }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(2, count)}, 1fr)`, gap: 4, width: "100%" }}>
        {targets.map((value, index) => (
          <div key={labels[index]} style={{ ...chip(index === 0), textAlign: "center", padding: "6px 3px", animation: `ddx-x-pop ${duration} ease both`, animationDelay: `${index * 70}ms` }}>
            <div key={run} style={{ fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 700, color: index === 0 ? "var(--accent)" : "var(--fg)" }}>{value}</div>
            <div style={{ fontSize: 8.5, color: "var(--fg-faint)" }}>{labels[index]}</div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setRun((value) => value + 1)} style={smallButton()}>{en ? "Count again" : "Contar outra vez"}</button>
    </div>
  );
}

/** Unit 8 — Aceternity UI */
function CompareSlider({ cfg, en }: EngineProps) {
  const [split, setSplit] = useState(52);
  return (
    <div style={{ ...column, width: 214, gap: 4 + cfg.density }}>
      <div style={{ position: "relative", width: "100%", height: 64 + cfg.density * 8, borderRadius: 9, overflow: "hidden", border: "1px solid var(--line)" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, var(--surface-2), var(--line))", display: "grid", placeItems: "center", fontSize: 10, color: "var(--fg-muted)" }}>{en ? "After" : "Depois"}</div>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, var(--accent), #1b1233)", clipPath: `inset(0 ${100 - split}% 0 0)`, display: "grid", placeItems: "center", fontSize: 10, color: "var(--accent-ink)", fontWeight: 700 }}>{en ? "Before" : "Antes"}</div>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${split}%`, width: 2, background: "var(--accent)" }} />
      </div>
      <input type="range" min={0} max={100} value={split} onChange={(event) => setSplit(Number(event.target.value))} aria-label={en ? "Compare split" : "Divisão da comparação"} style={{ width: "100%", accentColor: "var(--accent)" }} />
      <span style={{ fontSize: 9.5, color: "var(--fg-muted)" }}>{split}% {en ? "before" : "antes"} · {100 - split}% {en ? "after" : "depois"}</span>
    </div>
  );
}

function TiltCard({ cfg, en, duration }: EngineProps) {
  const [angle, setAngle] = useState({ x: 0, y: 0 });
  const pad = 8 + cfg.density * 3;
  return (
    <div style={{ ...column, gap: 4 }}>
      <div
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width - 0.5;
          const py = (event.clientY - rect.top) / rect.height - 0.5;
          setAngle({ x: py * -16, y: px * 18 });
        }}
        onPointerLeave={() => setAngle({ x: 0, y: 0 })}
        style={{ width: 190, padding: pad, borderRadius: 10, border: "1px solid var(--accent)", background: "linear-gradient(145deg, var(--surface-2), color-mix(in oklab, var(--accent) 18%, var(--surface)))", transform: `perspective(420px) rotateX(${angle.x}deg) rotateY(${angle.y}deg)`, transitionProperty: "transform", transitionDuration: duration }}
      >
        <strong style={{ fontSize: 11 }}>{en ? "Tilt card" : "Cartão inclinado"}</strong>
        <p style={{ margin: "4px 0 0", fontSize: 9.5, color: "var(--fg-muted)" }}>{en ? "The pointer sets rotateX and rotateY." : "O ponteiro define rotateX e rotateY."}</p>
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{Math.round(angle.x)}° / {Math.round(angle.y)}°</span>
    </div>
  );
}

function MovingBorder({ cfg, en, duration }: EngineProps) {
  const rows = Math.max(2, cfg.density + 1);
  return (
    <div style={{ ...column, gap: 4 }}>
      <div style={{ position: "relative", padding: 2, borderRadius: 10, overflow: "hidden", width: 194 }}>
        <div aria-hidden="true" style={{ position: "absolute", inset: -40, background: "conic-gradient(from 0deg, transparent, var(--accent), transparent 40%)", animation: `ddx-exp-spin ${duration} linear infinite` }} />
        <div style={{ position: "relative", borderRadius: 8, background: "var(--surface)", padding: `${7 + cfg.density * 2}px 10px` }}>
          <strong style={{ fontSize: 10.5 }}>{en ? "Moving border" : "Borda em movimento"}</strong>
          <div style={{ display: "grid", gap: 3, marginTop: 5 }}>
            {Array.from({ length: rows }, (_, index) => <span key={index} style={{ height: 4, borderRadius: 99, background: index === 0 ? "var(--accent)" : "var(--line)", width: `${100 - index * 12}%` }} />)}
          </div>
        </div>
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{cfg.speed}× · {rows} {en ? "rows" : "linhas"}</span>
    </div>
  );
}

/** Unit 9 — Rare UI */
function FluidOrb({ cfg, en, duration }: EngineProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const size = 42 + cfg.density * 12;
  return (
    <div style={{ ...column, gap: 4 }}>
      <div
        onPointerDown={(event) => {
          start.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
          setDragging(true);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!start.current) return;
          setOffset({ x: Math.max(-42, Math.min(42, start.current.ox + event.clientX - start.current.x)), y: Math.max(-18, Math.min(18, start.current.oy + event.clientY - start.current.y)) });
        }}
        onPointerUp={() => { start.current = null; setDragging(false); }}
        style={{ width: 164, height: 76, display: "grid", placeItems: "center", borderRadius: 10, border: "1px dashed var(--line-strong)", background: "var(--surface-2)", touchAction: "none", cursor: "grab" }}
      >
        <span style={{ width: size, height: size, borderRadius: "46% 54% 58% 42% / 48% 42% 58% 52%", background: `radial-gradient(circle at 32% 28%, #fff8, transparent 40%), radial-gradient(circle at 70% 70%, var(--accent), color-mix(in oklab, var(--accent) 35%, #111))`, transform: `translate(${offset.x}px, ${offset.y}px) scale(${dragging ? 1.06 : 1})`, transitionProperty: "transform", transitionDuration: duration, filter: "blur(0.2px)" }} />
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{en ? "Drag the fluid orb." : "Arrasta o orbe fluido."}</span>
    </div>
  );
}

function GravityLetters({ cfg, en, duration }: EngineProps) {
  const letters = (en ? "GRAVITY" : "GRAVIDA").slice(0, Math.max(4, Math.min(7, cfg.density + 3))).split("");
  const [drop, setDrop] = useState(false);
  const [key, setKey] = useState(0);
  return (
    <div style={{ ...column, gap: 4 }}>
      <div key={key} style={{ ...row, alignItems: "flex-end", height: 54, gap: 3 }}>
        {letters.map((letter, index) => (
          <span key={index} style={{ display: "inline-block", fontFamily: "var(--font-mono)", fontWeight: 800, fontSize: 15 + cfg.density * 2, color: index % 2 === 0 ? "var(--accent)" : "var(--fg)", transform: drop ? "translateY(0)" : `translateY(-22px) rotate(${index % 2 ? 8 : -8}deg)`, transitionProperty: "transform", transitionDuration: duration, transitionDelay: `${index * 55}ms`, transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}>{letter}</span>
        ))}
      </div>
      <button type="button" onClick={() => { if (drop) setKey((value) => value + 1); setDrop(!drop); }} style={smallButton(true)}>{drop ? (en ? "Reset drop" : "Reiniciar queda") : en ? "Drop letters" : "Largar letras"}</button>
    </div>
  );
}

function OtpInput({ cfg, en }: EngineProps) {
  const count = cfg.density >= 3 ? 5 : 4;
  const [code, setCode] = useState<string[]>(() => Array.from({ length: count }, () => ""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const complete = code.every((digit) => digit !== "");
  return (
    <div style={{ ...column, gap: 4 + cfg.density }}>
      <div style={row} aria-label={en ? "Verification code" : "Código de verificação"}>
        {code.map((digit, index) => (
          <input
            key={index}
            ref={(node) => { refs.current[index] = node; }}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            value={digit}
            aria-label={`${en ? "Digit" : "Dígito"} ${index + 1}`}
            onChange={(event) => {
              const next = event.target.value.replace(/\D/g, "").slice(-1);
              setCode((current) => current.map((value, i) => (i === index ? next : value)));
              if (next) refs.current[index + 1]?.focus();
            }}
            onKeyDown={(event) => { if (event.key === "Backspace" && !digit) refs.current[index - 1]?.focus(); }}
            style={{ width: 24, height: 30, textAlign: "center", fontFamily: "var(--font-mono)", fontSize: 12, borderRadius: 5, border: `1px solid ${complete ? "var(--accent)" : "var(--line-strong)"}`, background: "var(--surface-2)", color: "var(--fg)" }}
          />
        ))}
      </div>
      <span aria-live="polite" style={{ fontSize: 9.5, color: complete ? "var(--accent)" : "var(--fg-faint)" }}>{complete ? (en ? "Code complete." : "Código completo.") : `${count} ${en ? "digits" : "dígitos"}`}</span>
    </div>
  );
}

/** Unit 10 — Codrops */
function ImageReveal({ cfg, en, duration }: EngineProps) {
  const columns = Math.max(3, cfg.density + 2);
  const [open, setOpen] = useState(true);
  return (
    <div style={{ ...column, gap: 4 }}>
      <div style={{ display: "flex", width: 180, height: 58 + cfg.density * 8, borderRadius: 9, overflow: "hidden", border: "1px solid var(--line)", background: "var(--surface-2)" }} aria-hidden="true">
        {Array.from({ length: columns }, (_, index) => (
          <span key={index} style={{ flex: 1, background: `linear-gradient(${140 + index * 18}deg, var(--accent), color-mix(in oklab, var(--accent) 25%, #161616))`, transform: open ? "scaleY(1)" : "scaleY(0)", transformOrigin: open ? "top" : "bottom", transitionProperty: "transform", transitionDuration: duration, transitionDelay: `${index * 45}ms` }} />
        ))}
      </div>
      <button type="button" onClick={() => setOpen((value) => !value)} style={smallButton(true)}>{open ? (en ? "Close columns" : "Fechar colunas") : en ? "Reveal columns" : "Revelar colunas"}</button>
      <span style={{ fontSize: 9.5, color: "var(--fg-faint)" }}>{columns} {en ? "columns" : "colunas"}</span>
    </div>
  );
}

function ScrambleText({ cfg, en, duration }: EngineProps) {
  const final = en ? "LIVING INTERFACE" : "INTERFACE VIVA";
  const glyphs = "#%&@$*+=";
  const [shown, setShown] = useState(final);
  const [busy, setBusy] = useState(false);
  function scramble() {
    setBusy(true);
    let tick = 0;
    const timer = window.setInterval(() => {
      tick += 1;
      setShown(final.split("").map((char, index) => (char === " " || index < tick / 3 ? char : glyphs[(index + tick) % glyphs.length]!)).join(""));
      if (tick > final.length * 3) { window.clearInterval(timer); setShown(final); setBusy(false); }
    }, Math.max(20, Math.round(42 / cfg.speed)));
  }
  return (
    <div style={{ ...column, gap: 4 }}>
      <span aria-live="polite" style={{ fontFamily: "var(--font-mono)", fontSize: 11 + cfg.density, letterSpacing: 1 + cfg.density * 0.6, fontWeight: 700, color: "var(--accent)", transitionProperty: "letter-spacing", transitionDuration: duration }}>{shown}</span>
      <button type="button" onClick={scramble} disabled={busy} style={smallButton(true)}>{busy ? "…" : en ? "Scramble" : "Embaralhar"}</button>
    </div>
  );
}

function DragSlider({ cfg, en, duration }: EngineProps) {
  const count = Math.max(2, cfg.density + 2);
  const items = (en ? ["One", "Two", "Three", "Four", "Five"] : ["Um", "Dois", "Três", "Quatro", "Cinco"]).slice(0, count);
  const [index, setIndex] = useState(0);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<number | null>(null);
  return (
    <div style={{ ...column, gap: 4 }}>
      <div
        onPointerDown={(event) => { start.current = event.clientX - offset; setDragging(true); event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={(event) => { if (start.current !== null) setOffset(Math.max(-90, Math.min(90, event.clientX - start.current))); }}
        onPointerUp={() => {
          const step = offset > 34 ? -1 : offset < -34 ? 1 : 0;
          setIndex((value) => Math.max(0, Math.min(count - 1, value + step)));
          setOffset(0);
          start.current = null;
          setDragging(false);
        }}
        style={{ display: "flex", gap: 6, width: 206, overflow: "hidden", cursor: "grab", touchAction: "none", padding: "2px 0" }}
      >
        {items.map((item, position) => (
          <div key={item} style={{ flex: "0 0 94px", height: 48, borderRadius: 8, border: `1px solid ${position === index ? "var(--accent)" : "var(--line)"}`, background: position === index ? "color-mix(in oklab, var(--accent) 18%, var(--surface-2))" : "var(--surface-2)", display: "grid", placeItems: "center", fontSize: 10, color: "var(--fg)", transform: `translateX(${offset - index * 100}px)`, transitionProperty: dragging ? "none" : "transform", transitionDuration: duration }}>{item}</div>
        ))}
      </div>
      <span style={{ fontSize: 9.5, color: "var(--fg-muted)" }}>{index + 1}/{count} · {en ? "drag left or right" : "arrasta para a esquerda ou direita"}</span>
    </div>
  );
}

export const UI_ENGINE_MAP: Record<string, EngineComponent> = {
  "dialog-focus": DialogFocus,
  "form-validate": FormValidate,
  "tabs-roving": TabsRoving,
  "css-toggle": CssToggle,
  "css-loader": CssLoader,
  "radio-cards": RadioCards,
  "pricing-toggle": PricingToggle,
  "command-filter": CommandFilter,
  "faq-accordion": FaqAccordion,
  "hero-layout": HeroLayout,
  "feature-tabs": FeatureTabs,
  "stats-grid": StatsGrid,
  "alert-dismiss": AlertDismiss,
  "table-sort": TableSort,
  "newsletter-validate": NewsletterValidate,
  "orbit-rings": OrbitRings,
  "bento-spotlight": BentoSpotlight,
  "number-ticker": NumberTicker,
  "split-hover": SplitHover,
  "cursor-trail": CursorTrail,
  "count-up": CountUp,
  "compare-slider": CompareSlider,
  "tilt-card": TiltCard,
  "moving-border": MovingBorder,
  "fluid-orb": FluidOrb,
  "gravity-letters": GravityLetters,
  "otp-input": OtpInput,
  "image-reveal": ImageReveal,
  "scramble-text": ScrambleText,
  "drag-slider": DragSlider,
};
