"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { CopyButton } from "@/components/copy-button";
import { usePreHydrationTextArea, usePreHydrationValue } from "@/components/hydration";
import { useI18n } from "@/lib/i18n";

const TOOLS = ["json", "base64", "uuid", "hash", "jwt", "color", "time", "url", "regex", "text", "typescript", "curl", "cron", "password", "size"] as const;

const COPY = {
  pt: {
    tools: { json: "JSON", base64: "Base64", uuid: "UUID", hash: "Hash", jwt: "JWT", color: "Cor", time: "Timestamp", url: "URL", regex: "Regex", text: "Texto", typescript: "JSON → TypeScript", curl: "cURL", cron: "Cron", password: "Palavra-passe", size: "Tamanho" },
    toolsLabel: "Ferramentas",
    indent: "indentação",
    minified: "minificado",
    normalise: "normalizar",
    copyResult: "Copiar resultado",
    input: "entrada",
    result: "resultado",
    validJson: "JSON válido",
    invalid: "Inválido",
    copy: "Copiar",
    encode: "codificar",
    decode: "descodificar",
    invalidDecode: "— entrada inválida para descodificar —",
    quantity: "quantidade",
    generate: "gerar",
    copied: "copiado",
    copyAll: "copiar todos",
    uuidEmpty: "crypto.randomUUID() — nada é enviado ao servidor.",
    cryptoUnavailable: "Web Crypto indisponível neste contexto (requer HTTPS ou localhost).",
    calculate: "calcular",
    copyHash: "Copiar hash",
    text: "texto",
    sha1Note: "SHA-1 é incluído por compatibilidade; não o uses para segurança.",
    jwtWarning:
      "A descodificação é local e não verifica assinatura. Não coles tokens de produção em sites em que não confias — incluindo este, se não controlares o código.",
    jwtParts: "Um JWT tem três partes separadas por pontos.",
    jwtDecode: "Não foi possível descodificar. Confirma que copiaste o token completo.",
    header: "header",
    payload: "payload",
    chooseColor: "Escolher cor",
    hexValue: "Valor hexadecimal",
    invalidValue: "inválido",
    contrast: "Contraste vs branco / preto",
    pattern: "padrão",
    flags: "flags",
    matches: "correspondência(s)",
    nowSeconds: "agora (segundos)",
    nowMs: "agora (ms)",
    unix: "unix (segundos ou milissegundos)",
    local: "Local",
    urlInvalid: "— sequência inválida —",
    uppercase: "MAIÚSCULAS",
    lowercase: "minúsculas",
    tsInput: "Exemplo JSON",
    tsOutput: "Tipos TypeScript",
    tsError: "JSON inválido. Corrige a entrada para gerar tipos.",
    tsNote: "Os nomes são derivados das chaves. Ajusta-os ao teu domínio antes de usar.",
    curlMethod: "Método",
    curlUrl: "URL",
    curlHeaders: "Cabeçalhos (um por linha)",
    curlBody: "Corpo",
    curlOutput: "Comando cURL",
    curlInvalid: "Usa um URL http:// ou https://. Nada é enviado pela app.",
    curlNote: "O comando é apenas texto. Não inclui chaves; não executes contra um serviço sem autorização.",
    cronInput: "Expressão cron de cinco campos",
    cronInvalid: "Expressão inválida. Usa cinco campos: minuto, hora, dia, mês, dia da semana.",
    cronOutput: "Leitura",
    cronNote: "Esta ferramenta explica a expressão; não agenda nem executa nada.",
    passwordLength: "Comprimento",
    passwordSets: "Conjuntos de caracteres",
    passwordGenerate: "Gerar",
    passwordEntropy: "Entropia aproximada",
    passwordNote: "Usa crypto.getRandomValues. A palavra-passe não é guardada nem enviada.",
    sizeValue: "Valor",
    sizeUnit: "Unidade",
    sizeOutput: "Equivalente",
    sizeNote: "Conversão decimal (1 kB = 1000 B) e binária (1 KiB = 1024 B).",
    copyLabel: (label: string) => `Copiar ${label}`,
  },
  en: {
    tools: { json: "JSON", base64: "Base64", uuid: "UUID", hash: "Hash", jwt: "JWT", color: "Colour", time: "Timestamp", url: "URL", regex: "Regex", text: "Text", typescript: "JSON → TypeScript", curl: "cURL", cron: "Cron", password: "Password", size: "File size" },
    toolsLabel: "Tools",
    indent: "indentation",
    minified: "minified",
    normalise: "normalise",
    copyResult: "Copy result",
    input: "input",
    result: "result",
    validJson: "Valid JSON",
    invalid: "Invalid",
    copy: "Copy",
    encode: "encode",
    decode: "decode",
    invalidDecode: "— invalid input to decode —",
    quantity: "quantity",
    generate: "generate",
    copied: "copied",
    copyAll: "copy all",
    uuidEmpty: "crypto.randomUUID() — nothing is sent to the server.",
    cryptoUnavailable: "Web Crypto is unavailable in this context (requires HTTPS or localhost).",
    calculate: "calculate",
    copyHash: "Copy hash",
    text: "text",
    sha1Note: "SHA-1 is included for compatibility; do not use it for security.",
    jwtWarning:
      "Decoding is local and does not verify the signature. Do not paste production tokens into sites you do not trust — including this one, if you do not control the code.",
    jwtParts: "A JWT has three parts separated by dots.",
    jwtDecode: "Could not decode it. Check that you copied the complete token.",
    header: "header",
    payload: "payload",
    chooseColor: "Choose colour",
    hexValue: "Hexadecimal value",
    invalidValue: "invalid",
    contrast: "Contrast vs white / black",
    pattern: "pattern",
    flags: "flags",
    matches: "match(es)",
    nowSeconds: "now (seconds)",
    nowMs: "now (ms)",
    unix: "unix (seconds or milliseconds)",
    local: "Local",
    urlInvalid: "— invalid sequence —",
    uppercase: "UPPERCASE",
    lowercase: "lowercase",
    tsInput: "JSON example",
    tsOutput: "TypeScript types",
    tsError: "Invalid JSON. Fix the input to generate types.",
    tsNote: "Names are derived from keys. Rename them for your domain before use.",
    curlMethod: "Method",
    curlUrl: "URL",
    curlHeaders: "Headers (one per line)",
    curlBody: "Body",
    curlOutput: "cURL command",
    curlInvalid: "Use an http:// or https:// URL. The app sends nothing.",
    curlNote: "The command is text only. It includes no keys; do not run it against a service without permission.",
    cronInput: "Five-field cron expression",
    cronInvalid: "Invalid expression. Use five fields: minute, hour, day, month, weekday.",
    cronOutput: "Reading",
    cronNote: "This tool explains the expression; it schedules and runs nothing.",
    passwordLength: "Length",
    passwordSets: "Character sets",
    passwordGenerate: "Generate",
    passwordEntropy: "Approximate entropy",
    passwordNote: "Uses crypto.getRandomValues. The password is not stored or sent.",
    sizeValue: "Value",
    sizeUnit: "Unit",
    sizeOutput: "Equivalent",
    sizeNote: "Decimal (1 kB = 1000 B) and binary (1 KiB = 1024 B) conversions.",
    copyLabel: (label: string) => `Copy ${label}`,
  },
} as const;

function useCopy() {
  return COPY[useI18n().locale];
}

type ToolId = (typeof TOOLS)[number];

export function ToolboxClient() {
  const t = useCopy();
  const [tool, setTool] = useState<ToolId>("json");

  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-[190px_1fr]">
      <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label={t.toolsLabel}>
        {TOOLS.map((id) => (
          <button
            key={id}
            onClick={() => setTool(id)}
            aria-current={tool === id}
            className={clsx(
              "shrink-0 rounded-md px-2.5 py-1.5 text-left text-[calc(12px*var(--ts))] transition",
              tool === id ? "bg-surface-2 text-fg" : "text-fg-muted hover:bg-surface-2/60 hover:text-fg",
            )}
          >
            {t.tools[id]}
          </button>
        ))}
      </nav>

      <div className="min-w-0 rounded-lg border border-line bg-surface p-4">
        {tool === "json" && <JsonTool />}
        {tool === "base64" && <Base64Tool />}
        {tool === "uuid" && <UuidTool />}
        {tool === "hash" && <HashTool />}
        {tool === "jwt" && <JwtTool />}
        {tool === "color" && <ColorTool />}
        {tool === "time" && <TimeTool />}
        {tool === "url" && <UrlTool />}
        {tool === "regex" && <RegexTool />}
        {tool === "text" && <TextTool />}
        {tool === "typescript" && <TypeScriptTool />}
        {tool === "curl" && <CurlTool />}
        {tool === "cron" && <CronTool />}
        {tool === "password" && <PasswordTool />}
        {tool === "size" && <SizeTool />}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="kicker mb-1 block">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-md border border-line bg-surface-2 px-2.5 py-2 font-mono text-[calc(12px*var(--ts))] outline-none focus:border-accent/50";
const textareaClass = `${inputClass} min-h-[140px] resize-y leading-relaxed`;

function Row({ children }: { children: React.ReactNode }) {
  return <div className="mb-3 flex flex-wrap items-end gap-2">{children}</div>;
}

/** Text entry that survives the pre-hydration window (see components/hydration.ts). */
function TextInput({
  value,
  onChange,
  className,
  spellCheck,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  spellCheck?: boolean;
  ariaLabel?: string;
}) {
  const ref = usePreHydrationValue<HTMLInputElement>(value, onChange);
  return (
    <input
      ref={ref}
      defaultValue={value}
      aria-label={ariaLabel}
      spellCheck={spellCheck}
      onChange={(e) => onChange(e.target.value)}
      className={className ?? inputClass}
    />
  );
}

function TextField({
  label,
  value,
  onChange,
  spellCheck,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  spellCheck?: boolean;
}) {
  return (
    <Field label={label}>
      <TextInput value={value} onChange={onChange} spellCheck={spellCheck} />
    </Field>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  className = textareaClass,
  spellCheck,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  spellCheck?: boolean;
  placeholder?: string;
}) {
  const ref = usePreHydrationTextArea(value, onChange);
  return (
    <Field label={label}>
      <textarea
        ref={ref}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        spellCheck={spellCheck}
        className={className}
      />
    </Field>
  );
}

function JsonTool() {
  const t = useCopy();
  const [input, setInput] = useState('{"devdocx":true,"items":[1,2,3]}');
  const [indent, setIndent] = useState(2);
  const parsed = useMemo(() => {
    try {
      return { ok: true as const, value: JSON.stringify(JSON.parse(input), null, indent) };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [input, indent]);

  return (
    <div>
      <Row>
        <label className="flex items-center gap-2 text-[calc(12px*var(--ts))] text-fg-muted">
          {t.indent}
          <select value={indent} onChange={(e) => setIndent(Number(e.target.value))} className="rounded border border-line bg-surface-2 px-1.5 py-1 text-[calc(12px*var(--ts))]">
            <option value={0}>{t.minified}</option>
            <option value={2}>2</option>
            <option value={4}>4</option>
          </select>
        </label>
        <button
          onClick={() => parsed.ok && setInput(parsed.value)}
          className="rounded border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg"
        >
          {t.normalise}
        </button>
        <CopyButton value={parsed.ok ? parsed.value : ""} label={t.copyResult} />
      </Row>
      <div className="grid gap-3 md:grid-cols-2">
        <TextAreaField label={t.input} value={input} onChange={setInput} className={textareaClass} spellCheck={false} />
        <Field label={t.result}>
          <textarea readOnly value={parsed.ok ? parsed.value : parsed.error} className={textareaClass} spellCheck={false} />
        </Field>
      </div>
      <p className={clsx("mt-2 text-[calc(12px*var(--ts))]", parsed.ok ? "text-ok" : "text-danger")}>
        {parsed.ok ? t.validJson : `${t.invalid}: ${parsed.error}`}
      </p>
    </div>
  );
}

function Base64Tool() {
  const t = useCopy();
  const [input, setInput] = useState("DevDocX — Discover. Build. Evolve.");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const output = useMemo(() => {
    try {
      if (mode === "encode") return btoa(unescape(encodeURIComponent(input)));
      return decodeURIComponent(escape(atob(input.trim())));
    } catch {
      return t.invalidDecode;
    }
  }, [input, mode, t.invalidDecode]);

  return (
    <div>
      <Row>
        <div className="flex rounded border border-line p-0.5">
          {(["encode", "decode"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={clsx("rounded px-2 py-1 text-[calc(12px*var(--ts))]", mode === m ? "bg-surface-3 text-fg" : "text-fg-faint")}
            >
              {m === "encode" ? t.encode : t.decode}
            </button>
          ))}
        </div>
        <CopyButton value={output} label={t.copy} />
      </Row>
      <TextAreaField label={t.input} value={input} onChange={setInput} />
      <Field label={t.result}>
        <textarea readOnly value={output} className={`${textareaClass} mt-2`} />
      </Field>
    </div>
  );
}

function UuidTool() {
  const t = useCopy();
  const [count, setCount] = useState(5);
  const [list, setList] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  function generate() {
    const next = Array.from({ length: Math.min(Math.max(count, 1), 50) }, () => crypto.randomUUID());
    setList(next);
  }

  async function copyAll() {
    await navigator.clipboard.writeText(list.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div>
      <Row>
        <label className="flex items-center gap-2 text-[calc(12px*var(--ts))] text-fg-muted">
          {t.quantity}
          <input
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-16 rounded border border-line bg-surface-2 px-1.5 py-1 font-mono text-[calc(12px*var(--ts))]"
          />
        </label>
        <button onClick={generate} className="rounded bg-accent px-2.5 py-1 text-[calc(12px*var(--ts))] font-semibold text-accent-ink">
          {t.generate}
        </button>
        {list.length > 0 && (
          <button onClick={copyAll} className="rounded border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg">
            {copied ? t.copied : t.copyAll}
          </button>
        )}
      </Row>
      <pre className="min-h-[140px] whitespace-pre-wrap rounded-md border border-line bg-surface-2 p-2.5 font-mono text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
        {list.length ? list.join("\n") : t.uuidEmpty}
      </pre>
    </div>
  );
}

function HashTool() {
  const t = useCopy();
  const [input, setInput] = useState("");
  const [algo, setAlgo] = useState<"SHA-256" | "SHA-1" | "SHA-512">("SHA-256");
  const [hash, setHash] = useState("");

  async function compute() {
    if (!crypto.subtle) {
      setHash(t.cryptoUnavailable);
      return;
    }
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest(algo, data);
    setHash(Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join(""));
  }

  return (
    <div>
      <Row>
        <select value={algo} onChange={(e) => setAlgo(e.target.value as typeof algo)} className="rounded border border-line bg-surface-2 px-2 py-1 text-[calc(12px*var(--ts))]">
          <option>SHA-256</option>
          <option>SHA-512</option>
          <option>SHA-1</option>
        </select>
        <button onClick={compute} className="rounded bg-accent px-2.5 py-1 text-[calc(12px*var(--ts))] font-semibold text-accent-ink">
          {t.calculate}
        </button>
        {hash && <CopyButton value={hash} label={t.copyHash} />}
      </Row>
      <TextAreaField label={t.text} value={input} onChange={setInput} />
      <div className="mt-2 break-all rounded-md border border-line bg-surface-2 p-2.5 font-mono text-[calc(12px*var(--ts))] text-fg-muted">
        {hash || "—"}
      </div>
      <p className="mt-2 text-[calc(12px*var(--ts))] text-fg-faint">{t.sha1Note}</p>
    </div>
  );
}

function JwtTool() {
  const t = useCopy();
  const [token, setToken] = useState("");
  const decoded = useMemo(() => {
    if (!token.trim()) return null;
    const parts = token.trim().split(".");
    if (parts.length < 2) return { error: t.jwtParts };
    try {
      const decode = (part: string) =>
        JSON.parse(decodeURIComponent(escape(atob(part.replace(/-/g, "+").replace(/_/g, "/")))));
      return { header: decode(parts[0]!), payload: decode(parts[1]!) };
    } catch {
      return { error: t.jwtDecode };
    }
  }, [token, t.jwtParts, t.jwtDecode]);

  return (
    <div>
      <p className="mb-2 rounded border border-warn/25 bg-warn/[0.06] px-2.5 py-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
        {t.jwtWarning}
      </p>
      <TextAreaField
        label="token"
        value={token}
        onChange={setToken}
        placeholder="eyJhbGciOi…"
        spellCheck={false}
      />
      {decoded && "error" in decoded && <p className="mt-2 text-[calc(12px*var(--ts))] text-danger">{decoded.error}</p>}
      {decoded && "payload" in decoded && (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Field label={t.header}>
            <pre className="rounded-md border border-line bg-surface-2 p-2 font-mono text-[calc(12px*var(--ts))] leading-relaxed">
              {JSON.stringify(decoded.header, null, 2)}
            </pre>
          </Field>
          <Field label={t.payload}>
            <pre className="max-h-52 overflow-auto rounded-md border border-line bg-surface-2 p-2 font-mono text-[calc(12px*var(--ts))] leading-relaxed">
              {JSON.stringify(decoded.payload, null, 2)}
            </pre>
          </Field>
        </div>
      )}
    </div>
  );
}

function ColorTool() {
  const t = useCopy();
  const [hex, setHex] = useState("#c9f24d");
  const rgb = useMemo(() => {
    const clean = hex.replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }, [hex]);

  const hsl = useMemo(() => {
    if (!rgb) return null;
    const r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }, [rgb]);

  const contrast = useMemo(() => {
    if (!rgb) return null;
    const lum = (c: number) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    const L = 0.2126 * lum(rgb.r) + 0.7152 * lum(rgb.g) + 0.0722 * lum(rgb.b);
    const white = 1.05 / (L + 0.05);
    const black = (L + 0.05) / 0.05;
    return { white: white.toFixed(2), black: black.toFixed(2) };
  }, [rgb]);

  return (
    <div>
      <Row>
        <input type="color" value={rgb ? hex : "#c9f24d"} onChange={(e) => setHex(e.target.value)} className="h-9 w-14 rounded border border-line bg-surface-2" aria-label={t.chooseColor} />
        <TextInput value={hex} onChange={setHex} className={`${inputClass} w-32`} ariaLabel={t.hexValue} />
      </Row>
      <div className="grid gap-2 sm:grid-cols-2">
        <Value label="HEX" value={rgb ? hex.toLowerCase() : t.invalidValue} />
        <Value label="RGB" value={rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : "—"} />
        <Value label="HSL" value={hsl ? `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` : "—"} />
        <Value label={t.contrast} value={contrast ? `${contrast.white} : 1 / ${contrast.black} : 1` : "—"} />
      </div>
      <div className="mt-3 h-16 rounded-md border border-line" style={{ background: rgb ? hex : "transparent" }} />
    </div>
  );
}

function Value({ label, value }: { label: string; value: string }) {
  const t = useCopy();
  return (
    <div className="flex items-center justify-between gap-2 rounded border border-line bg-surface-2 px-2 py-1.5">
      <span className="text-[calc(12px*var(--ts))] uppercase tracking-wide text-fg-faint">{label}</span>
      <span className="truncate font-mono text-[calc(12px*var(--ts))]">{value}</span>
      <CopyButton value={value} compact label={t.copyLabel(label)} />
    </div>
  );
}

const INITIAL_UNIX = String(Math.floor(Date.now() / 1000));

function TimeTool() {
  const t = useCopy();
  const { locale } = useI18n();
  const [unix, setUnix] = useState(INITIAL_UNIX);
  const date = useMemo(() => {
    const n = Number(unix);
    if (!Number.isFinite(n)) return null;
    const ms = unix.length > 10 ? n : n * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  }, [unix]);

  return (
    <div>
      <Row>
        <button onClick={() => setUnix(String(Math.floor(Date.now() / 1000)))} className="rounded border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg">
          {t.nowSeconds}
        </button>
        <button onClick={() => setUnix(String(Date.now()))} className="rounded border border-line px-2 py-1 text-[calc(12px*var(--ts))] text-fg-muted hover:text-fg">
          {t.nowMs}
        </button>
      </Row>
      <TextField label={t.unix} value={unix} onChange={setUnix} />
      <div className="mt-3 space-y-2">
        <Value label="ISO" value={date ? date.toISOString() : "—"} />
        <Value label={t.local} value={date ? date.toLocaleString(locale === "en" ? "en-GB" : "pt-PT") : "—"} />
        <Value label="UTC" value={date ? date.toUTCString() : "—"} />
      </div>
    </div>
  );
}

function UrlTool() {
  const t = useCopy();
  const [input, setInput] = useState("https://example.com/pesquisa?q=design system&lang=pt");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const output = useMemo(() => {
    try {
      return mode === "encode" ? encodeURIComponent(input) : decodeURIComponent(input);
    } catch {
      return t.urlInvalid;
    }
  }, [input, mode, t.urlInvalid]);

  return (
    <div>
      <Row>
        <div className="flex rounded border border-line p-0.5">
          {(["encode", "decode"] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={clsx("rounded px-2 py-1 text-[calc(12px*var(--ts))]", mode === m ? "bg-surface-3" : "text-fg-faint")}>
              {m}
            </button>
          ))}
        </div>
        <CopyButton value={output} label={t.copy} />
      </Row>
      <TextAreaField label={t.input} value={input} onChange={setInput} />
      <Field label={t.result}>
        <textarea readOnly value={output} className={`${textareaClass} mt-2`} />
      </Field>
    </div>
  );
}

function RegexTool() {
  const t = useCopy();
  const [pattern, setPattern] = useState("\\b\\w+@\\w+\\.\\w+\\b");
  const [flags, setFlags] = useState("gi");
  const [text, setText] = useState("Contacta dev@devdocx.app ou hello@example.com para suporte.");

  const result = useMemo(() => {
    try {
      const re = new RegExp(pattern, flags);
      const matches = Array.from(text.matchAll(new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`)));
      return { ok: true as const, matches: matches.map((m) => m[0]).slice(0, 50) };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [pattern, flags, text]);

  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-[1fr_80px]">
        <TextField label={t.pattern} value={pattern} onChange={setPattern} spellCheck={false} />
        <TextField label="flags" value={flags} onChange={setFlags} />
      </div>
      <div className="mt-2">
        <TextAreaField label={t.text} value={text} onChange={setText} />
      </div>
      <div className="mt-2 rounded border border-line bg-surface-2 p-2 text-[calc(12px*var(--ts))]">
        {result.ok ? (
          <>
            <span className="text-ok">{result.matches.length} {t.matches}</span>
            {result.matches.length > 0 && (
              <ul className="mt-1 space-y-0.5 font-mono text-[calc(12px*var(--ts))] text-fg-muted">
                {result.matches.map((m, i) => (
                  <li key={`${m}-${i}`}>{m}</li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <span className="text-danger">{result.error}</span>
        )}
      </div>
    </div>
  );
}

function TextTool() {
  const t = useCopy();
  const [text, setText] = useState("DevDocX — Everything a developer needs");
  const [mode, setMode] = useState("upper");
  const output = useMemo(() => {
    switch (mode) {
      case "upper": return text.toUpperCase();
      case "lower": return text.toLowerCase();
      case "title": return text.replace(/\w\S*/g, (w) => w[0]!.toUpperCase() + w.slice(1).toLowerCase());
      case "slug": return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      case "camel": return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, c: string) => c.toUpperCase());
      case "snake": return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
      default: return text;
    }
  }, [text, mode]);

  return (
    <div>
      <Row>
        <select value={mode} onChange={(e) => setMode(e.target.value)} className="rounded border border-line bg-surface-2 px-2 py-1 text-[calc(12px*var(--ts))]">
          <option value="upper">{t.uppercase}</option>
          <option value="lower">{t.lowercase}</option>
          <option value="title">Title Case</option>
          <option value="slug">slug-url</option>
          <option value="camel">camelCase</option>
          <option value="snake">snake_case</option>
        </select>
        <CopyButton value={output} label={t.copy} />
      </Row>
      <TextAreaField label={t.text} value={text} onChange={setText} />
      <textarea readOnly value={output} className={`${textareaClass} mt-2`} />
    </div>
  );
}

/* The following tools are local only: no request leaves the browser. */

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

function pascal(value: string): string {
  const clean = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim();
  const name = clean
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]!.toUpperCase() + part.slice(1))
    .join("");
  return /^[A-Za-z]/.test(name) ? name : `Field${name}`;
}

function jsonType(value: JsonValue, hint: string, defs: Map<string, string[]>): string {
  if (value === null) return "null";
  if (typeof value === "string") return "string";
  if (typeof value === "number") return Number.isInteger(value) ? "number" : "number";
  if (typeof value === "boolean") return "boolean";
  if (Array.isArray(value)) {
    if (value.length === 0) return "unknown[]";
    const first = value[0]!;
    if (first !== null && typeof first === "object" && !Array.isArray(first)) {
      return `${jsonType(first, hint.endsWith("s") ? hint.slice(0, -1) : `${hint}Item`, defs)}[]`;
    }
    const types = Array.from(new Set(value.map((item) => jsonType(item, hint, defs))));
    return `${types.join(" | ")}[]`;
  }
  const name = pascal(hint) || "Value";
  const fields = Object.entries(value).map(([key, child]) => {
    const optional = child === null ? " | null" : "";
    return `  ${JSON.stringify(key)}: ${jsonType(child, key, defs)}${optional};`;
  });
  defs.set(name, fields);
  return name;
}

function generateTypes(value: JsonValue): string {
  const defs = new Map<string, string[]>();
  const root = jsonType(value, "Root", defs);
  if (!defs.has(root) && !root.endsWith("[]")) return `export type Root = ${root};`;
  const blocks = [...defs.entries()].map(([name, fields]) => `export interface ${name} {\n${fields.join("\n")}\n}`);
  return blocks.join("\n\n");
}

function TypeScriptTool() {
  const t = useCopy();
  const [input, setInput] = useState('{"id":1,"name":"DevDocX","tags":["design","code"],"active":true}');
  const parsed = useMemo(() => {
    try {
      return { ok: true as const, value: generateTypes(JSON.parse(input) as JsonValue) };
    } catch {
      return { ok: false as const, error: t.tsError };
    }
  }, [input, t.tsError]);

  return (
    <div>
      <Row>
        <CopyButton value={parsed.ok ? parsed.value : ""} label={t.copyResult} />
        <span className="text-[calc(11.5px*var(--ts))] text-fg-faint">{t.tsNote}</span>
      </Row>
      <div className="grid gap-3 md:grid-cols-2">
        <TextAreaField label={t.tsInput} value={input} onChange={setInput} spellCheck={false} />
        <Field label={t.tsOutput}>
          <textarea readOnly value={parsed.ok ? parsed.value : parsed.error} className={textareaClass} spellCheck={false} />
        </Field>
      </div>
      {!parsed.ok && <p className="mt-2 text-[calc(12px*var(--ts))] text-danger">{parsed.error}</p>}
    </div>
  );
}

function CurlTool() {
  const t = useCopy();
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("https://api.example.com/v1/items?limit=10");
  const [headers, setHeaders] = useState("Accept: application/json");
  const [body, setBody] = useState('{"name":"example"}');
  const result = useMemo(() => {
    try {
      const parsed = new URL(url.trim());
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return { ok: false as const };
    } catch {
      return { ok: false as const };
    }
    const quote = (value: string) => `'${value.replace(/'/g, `'\\''`)}'`;
    const lines = [`curl -X ${method} ${quote(url.trim())}`];
    for (const line of headers.split(/\r?\n/)) {
      const match = line.match(/^([A-Za-z0-9-]+):\s*(.*)$/);
      if (match) lines.push(`  -H ${quote(`${match[1]}: ${match[2]}`)}`);
    }
    if (!["GET", "HEAD"].includes(method) && body.trim()) lines.push(`  --data-raw ${quote(body)}`);
    return { ok: true as const, value: lines.join(" \\\n") };
  }, [body, headers, method, url]);

  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-[100px_1fr]">
        <label className="block"><span className="kicker mb-1 block">{t.curlMethod}</span><select value={method} onChange={(event) => setMethod(event.target.value)} className={inputClass}>{["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"].map((entry) => <option key={entry}>{entry}</option>)}</select></label>
        <TextField label={t.curlUrl} value={url} onChange={setUrl} spellCheck={false} />
      </div>
      <div className="mt-2">
        <TextAreaField label={t.curlHeaders} value={headers} onChange={setHeaders} spellCheck={false} className={`${textareaClass} min-h-[90px]`} />
      </div>
      <div className="mt-2">
        <TextAreaField label={t.curlBody} value={body} onChange={setBody} spellCheck={false} className={`${textareaClass} min-h-[90px]`} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[calc(11.5px*var(--ts))] text-fg-faint">{t.curlNote}</span>
        <CopyButton value={result.ok ? result.value : ""} label={t.copyResult} />
      </div>
      <pre className="mt-2 min-h-[70px] overflow-auto whitespace-pre-wrap rounded-md border border-line bg-surface-2 p-2.5 font-mono text-[calc(12px*var(--ts))] text-fg-muted">{result.ok ? result.value : t.curlInvalid}</pre>
    </div>
  );
}

function cronPart(value: string, min: number, max: number, every: string): string | null {
  if (value === "*") return every;
  const step = value.match(/^\*\/(\d+)$/);
  if (step) return `a cada ${step[1]}`;
  const values = value.split(",");
  const labels: string[] = [];
  for (const part of values) {
    const range = part.match(/^(\d+)-(\d+)$/);
    if (range) {
      const a = Number(range[1]);
      const b = Number(range[2]);
      if (a < min || b > max || a > b) return null;
      labels.push(`${a}–${b}`);
      continue;
    }
    const number = Number(part);
    if (!Number.isInteger(number) || number < min || number > max) return null;
    labels.push(String(number));
  }
  return labels.join(", ");
}

function CronTool() {
  const t = useCopy();
  const { locale } = useI18n();
  const [expression, setExpression] = useState("0 9 * * 1-5");
  const parsed = useMemo(() => {
    const fields = expression.trim().split(/\s+/);
    if (fields.length !== 5) return null;
    const [minute, hour, day, month, weekday] = fields as [string, string, string, string, string];
    const parts = [
      cronPart(minute, 0, 59, locale === "en" ? "every minute" : "todos os minutos"),
      cronPart(hour, 0, 23, locale === "en" ? "every hour" : "todas as horas"),
      cronPart(day, 1, 31, locale === "en" ? "every day" : "todos os dias"),
      cronPart(month, 1, 12, locale === "en" ? "every month" : "todos os meses"),
      cronPart(weekday, 0, 7, locale === "en" ? "every weekday" : "todos os dias da semana"),
    ];
    if (parts.some((part) => part === null)) return null;
    return parts as string[];
  }, [expression, locale]);

  return (
    <div>
      <TextField label={t.cronInput} value={expression} onChange={setExpression} spellCheck={false} />
      <div className="mt-2 space-y-1.5 rounded-md border border-line bg-surface-2 p-2.5 text-[calc(12px*var(--ts))] text-fg-muted">
        {parsed ? (
          <>
            {parsed.map((part, index) => <p key={`${index}-${part}`}><span className="text-fg-faint">{["minuto", "hora", "dia", "mês", "semana"][index]}: </span>{part}</p>)}
            <p className="text-ok">{locale === "en" ? "The expression has five valid fields." : "A expressão tem cinco campos válidos."}</p>
          </>
        ) : <p className="text-danger">{t.cronInvalid}</p>}
      </div>
      <p className="mt-2 text-[calc(11.5px*var(--ts))] text-fg-faint">{t.cronNote}</p>
    </div>
  );
}

function PasswordTool() {
  const t = useCopy();
  const { locale } = useI18n();
  const [length, setLength] = useState(20);
  const [sets, setSets] = useState({ lower: true, upper: true, digits: true, symbols: true });
  const [password, setPassword] = useState("");
  const pool = `${sets.lower ? "abcdefghijkmnopqrstuvwxyz" : ""}${sets.upper ? "ABCDEFGHJKLMNPQRSTUVWXYZ" : ""}${sets.digits ? "23456789" : ""}${sets.symbols ? "!@#$%&*+-=?" : ""}`;

  function generate() {
    if (!pool) return;
    const size = Math.min(128, Math.max(8, length));
    const values = new Uint32Array(size);
    crypto.getRandomValues(values);
    const chars = Array.from(values, (value) => pool[value % pool.length]!);
    if (!chars.some((char) => /[a-z]/.test(char)) && sets.lower) chars[0] = "a";
    if (!chars.some((char) => /[A-Z]/.test(char)) && sets.upper) chars[1] = "A";
    if (!chars.some((char) => /\d/.test(char)) && sets.digits) chars[2] = "2";
    if (!chars.some((char) => /[^A-Za-z0-9]/.test(char)) && sets.symbols) chars[3] = "!";
    setPassword(chars.join(""));
  }

  const entropy = pool ? Math.round((password.length || Math.min(128, Math.max(8, length))) * Math.log2(pool.length)) : 0;
  return (
    <div>
      <Row>
        <label className="flex items-center gap-2 text-[calc(12px*var(--ts))] text-fg-muted">{t.passwordLength}<input type="number" min={8} max={128} value={length} onChange={(event) => setLength(Number(event.target.value))} className="w-20 rounded border border-line bg-surface-2 px-1.5 py-1 font-mono" /></label>
        <button type="button" onClick={generate} className="rounded bg-accent px-2.5 py-1 text-[calc(12px*var(--ts))] font-semibold text-accent-ink">{t.passwordGenerate}</button>
        {password && <CopyButton value={password} label={t.copyResult} />}
      </Row>
      <div className="flex flex-wrap gap-3 text-[calc(12px*var(--ts))] text-fg-muted">
        {([["lower", "a-z"], ["upper", "A-Z"], ["digits", "0-9"], ["symbols", "!@#"]] as const).map(([key, label]) => (
          <label key={key} className="flex items-center gap-1.5"><input type="checkbox" checked={sets[key]} onChange={(event) => setSets((current) => ({ ...current, [key]: event.target.checked }))} />{label}</label>
        ))}
      </div>
      <pre className="mt-3 min-h-[56px] overflow-auto rounded-md border border-line bg-surface-2 p-2.5 font-mono text-[calc(13px*var(--ts))] text-fg">{password || "—"}</pre>
      <p className="mt-2 text-[calc(12px*var(--ts))] text-fg-muted">{t.passwordEntropy}: <strong className="text-fg">{entropy} bits</strong> · {locale === "en" ? "estimated from length and alphabet, not a guarantee." : "estimativa pelo comprimento e alfabeto, não uma garantia."}</p>
      <p className="mt-1 text-[calc(11.5px*var(--ts))] text-fg-faint">{t.passwordNote}</p>
    </div>
  );
}

const SIZE_UNITS: Record<string, number> = { B: 1, kB: 1_000, MB: 1_000_000, GB: 1_000_000_000, KiB: 1_024, MiB: 1_048_576, GiB: 1_073_741_824 };

function SizeTool() {
  const t = useCopy();
  const [value, setValue] = useState("1");
  const [unit, setUnit] = useState("MB");
  const bytes = Number(value) * (SIZE_UNITS[unit] ?? 1);
  const format = (input: number) => (Number.isFinite(input) ? new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2 }).format(input) : "—");
  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-[1fr_140px]">
        <TextField label={t.sizeValue} value={value} onChange={setValue} />
        <label className="block"><span className="kicker mb-1 block">{t.sizeUnit}</span><select value={unit} onChange={(event) => setUnit(event.target.value)} className={inputClass}>{Object.keys(SIZE_UNITS).map((entry) => <option key={entry}>{entry}</option>)}</select></label>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Value label="Bytes" value={`${format(bytes)} B`} />
        <Value label="Decimal" value={`${format(bytes / 1_000_000)} MB`} />
        <Value label="Binário" value={`${format(bytes / 1_048_576)} MiB`} />
        <Value label="GB / GiB" value={`${format(bytes / 1_000_000_000)} GB · ${format(bytes / 1_073_741_824)} GiB`} />
      </div>
      <p className="mt-2 text-[calc(11.5px*var(--ts))] text-fg-faint">{t.sizeNote}</p>
    </div>
  );
}
