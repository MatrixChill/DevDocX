"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, Copy, Loader2, Play, RotateCcw, ShieldCheck } from "lucide-react";
import { PLAYGROUND_ENDPOINTS, PLAYGROUND_BY_ID, PLAYGROUND_RATE_LIMIT, PLAYGROUND_TIMEOUT_MS } from "@/lib/api-playground";
import type { Locale } from "@/lib/i18n";

type Result =
  | { kind: "idle" }
  | { kind: "error"; message: string; detail?: string; fields?: string[] }
  | { kind: "ok"; status: number; ms: number; bytes: number; body: unknown; url: string };

const LANGUAGES = ["JavaScript", "TypeScript", "Python", "C#", "Java", "Go", "Rust", "PHP", "cURL"] as const;
type Language = (typeof LANGUAGES)[number];

function snippet(language: Language, url: string): string {
  const parsed = new URL(url);
  const query = [...parsed.searchParams.entries()];
  const path = `${parsed.origin}${parsed.pathname}`;
  switch (language) {
    case "JavaScript":
      return `const url = new URL("${path}");\n${query.map(([key, value]) => `url.searchParams.set("${key}", "${value}");`).join("\n")}\n\nconst response = await fetch(url);\nif (!response.ok) throw new Error(\`HTTP \${response.status}\`);\nconsole.log(await response.json());`;
    case "TypeScript":
      return `const url = new URL("${path}");\n${query.map(([key, value]) => `url.searchParams.set("${key}", "${value}");`).join("\n")}\n\nconst response: Response = await fetch(url);\nconst data: unknown = await response.json();\nconsole.log(data);`;
    case "Python":
      return `import requests\n\nresponse = requests.get(\n    "${path}",\n    params=${JSON.stringify(Object.fromEntries(query))},\n    timeout=10,\n)\nresponse.raise_for_status()\nprint(response.json())`;
    case "C#":
      return `using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(10) };\nvar url = "${url}";\nusing var response = await client.GetAsync(url);\nresponse.EnsureSuccessStatusCode();\nvar json = await response.Content.ReadAsStringAsync();\nConsole.WriteLine(json);`;
    case "Java":
      return `var client = java.net.http.HttpClient.newHttpClient();\nvar request = java.net.http.HttpRequest.newBuilder()\n    .uri(java.net.URI.create("${url}"))\n    .timeout(java.time.Duration.ofSeconds(10))\n    .GET()\n    .build();\nvar response = client.send(request, java.net.http.HttpResponse.BodyHandlers.ofString());\nSystem.out.println(response.body());`;
    case "Go":
      return `client := &http.Client{Timeout: 10 * time.Second}\nresponse, err := client.Get("${url}")\nif err != nil {\n\tlog.Fatal(err)\n}\ndefer response.Body.Close()\nbody, err := io.ReadAll(response.Body)\nif err != nil {\n\tlog.Fatal(err)\n}\nfmt.Println(string(body))`;
    case "Rust":
      return `let client = reqwest::Client::builder()\n    .timeout(std::time::Duration::from_secs(10))\n    .build()?;\nlet response = client.get("${url}").send().await?;\nlet status = response.status();\nlet body = response.text().await?;\nprintln!("{status} {body}");`;
    case "PHP":
      return `$context = stream_context_create([\n    "http" => ["timeout" => 10, "header" => "Accept: application/json"],\n]);\n$body = file_get_contents("${url}", false, $context);\nif ($body === false) {\n    throw new RuntimeException("Request failed");\n}\n$data = json_decode($body, true, 512, JSON_THROW_ON_ERROR);\nprint_r($data);`;
    default:
      return `curl --max-time 10 -sS "${url}"`;
  }
}

export function ApiPlayground({ locale, initialEndpoint }: { locale: Locale; initialEndpoint?: string }) {
  const en = locale === "en";
  const [endpointId, setEndpointId] = useState(
    initialEndpoint && PLAYGROUND_BY_ID.has(initialEndpoint) ? initialEndpoint : PLAYGROUND_ENDPOINTS[0]!.id,
  );
  const endpoint = PLAYGROUND_BY_ID.get(endpointId)!;
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(endpoint.params.map((param) => [param.key, param.example])),
  );
  const [result, setResult] = useState<Result>({ kind: "idle" });
  const [busy, setBusy] = useState(false);
  const [language, setLanguage] = useState<Language>("JavaScript");
  const [copied, setCopied] = useState(false);

  const previewUrl = useMemo(() => {
    try {
      const url = new URL(endpoint.build(values));
      return url.toString();
    } catch {
      return "";
    }
  }, [endpoint, values]);

  function pickEndpoint(id: string) {
    const next = PLAYGROUND_BY_ID.get(id);
    if (!next) return;
    setEndpointId(id);
    setValues(Object.fromEntries(next.params.map((param) => [param.key, param.example])));
    setResult({ kind: "idle" });
  }

  async function send() {
    setBusy(true);
    setResult({ kind: "idle" });
    try {
      const response = await fetch("/api/playground", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ endpoint: endpoint.id, params: values }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload) {
        setResult({
          kind: "error",
          message: payload?.error ?? (en ? "The request was refused." : "O pedido foi recusado."),
          detail: payload?.reason,
          fields: payload?.fields,
        });
        return;
      }
      setResult({ kind: "ok", status: payload.status, ms: payload.ms, bytes: payload.bytes, body: payload.body, url: payload.url });
    } catch {
      setResult({ kind: "error", message: en ? "Network error. Try again." : "Erro de rede. Tenta novamente." });
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(snippet(language, previewUrl));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <aside className="rounded-xl border border-line bg-surface p-4">
        <label className="block text-[11px] uppercase tracking-[0.14em] text-fg-faint" htmlFor="playground-endpoint">
          {en ? "Approved endpoint" : "Endpoint aprovado"}
        </label>
        <select
          id="playground-endpoint"
          value={endpointId}
          onChange={(event) => pickEndpoint(event.target.value)}
          className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 text-[13px]"
        >
          {PLAYGROUND_ENDPOINTS.map((option) => (
            <option key={option.id} value={option.id}>{option.name}</option>
          ))}
        </select>
        <p className="mt-2 text-[11px] leading-relaxed text-fg-muted">{en ? endpoint.descriptionEn : endpoint.descriptionPt}</p>

        <div className="mt-4 space-y-3">
          {endpoint.params.map((param) => (
            <label key={param.key} className="block text-[12px]">
              <span className="text-fg-muted">{en ? param.labelEn : param.labelPt}</span>
              {param.type === "enum" ? (
                <select
                  value={values[param.key] ?? ""}
                  onChange={(event) => setValues((current) => ({ ...current, [param.key]: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 text-[13px]"
                >
                  {param.options?.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              ) : (
                <input
                  type={param.type === "number" ? "number" : "text"}
                  value={values[param.key] ?? ""}
                  min={param.min}
                  max={param.max}
                  step={param.type === "number" ? "any" : undefined}
                  onChange={(event) => setValues((current) => ({ ...current, [param.key]: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 text-[13px]"
                />
              )}
            </label>
          ))}
        </div>

        <div className="mt-4 flex gap-2">
          <button type="button" onClick={send} disabled={busy} className="library-cta flex-1 justify-center disabled:opacity-60">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            {en ? "Send request" : "Enviar pedido"}
          </button>
          <button
            type="button"
            onClick={() => {
              setValues(Object.fromEntries(endpoint.params.map((param) => [param.key, param.example])));
              setResult({ kind: "idle" });
            }}
            className="badge"
            aria-label={en ? "Reset parameters" : "Repor parâmetros"}
          >
            <RotateCcw size={13} />
          </button>
        </div>

        <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-fg-faint">
          <ShieldCheck size={11} className="mt-0.5 shrink-0" />
          {en
            ? `Server-side allow list, ${PLAYGROUND_TIMEOUT_MS / 1000}s timeout, 200 kB cap, ${PLAYGROUND_RATE_LIMIT} requests/minute per client. Nothing is sent until you press the button.`
            : `Allow list no servidor, timeout de ${PLAYGROUND_TIMEOUT_MS / 1000}s, limite de 200 kB, ${PLAYGROUND_RATE_LIMIT} pedidos/minuto por cliente. Nada é enviado até premires o botão.`}
        </p>
      </aside>

      <section className="min-w-0 space-y-3">
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[calc(14px*var(--ts))] font-semibold">{en ? "Response" : "Resposta"}</h2>
            {result.kind === "ok" && (
              <div className="flex flex-wrap gap-1.5 text-[10px]">
                <span className={`badge ${result.status < 400 ? "badge--accent" : ""}`}>HTTP {result.status}</span>
                <span className="badge">{result.ms} ms</span>
                <span className="badge">{result.bytes} B</span>
                <span className="badge">{en ? "real response" : "resposta real"}</span>
              </div>
            )}
          </div>

          {result.kind === "idle" && (
            <p className="mt-3 text-[12px] leading-relaxed text-fg-muted">
              {en
                ? "Choose an endpoint, adjust the allowed parameters and send. The response is shown as received, without editing."
                : "Escolhe um endpoint, ajusta os parâmetros permitidos e envia. A resposta é mostrada como foi recebida, sem edição."}
            </p>
          )}

          {result.kind === "error" && (
            <div className="mt-3 rounded-lg border border-warn/40 bg-warn/5 p-3 text-[12px] text-fg">
              <p className="flex items-center gap-1.5 font-medium"><AlertTriangle size={13} className="text-warn" /> {result.message}</p>
              {result.detail && <p className="mt-1 text-fg-muted">{result.detail}</p>}
              {result.fields?.length ? <p className="mt-1 text-fg-muted">{en ? "Check: " : "Verifica: "}{result.fields.join(", ")}</p> : null}
            </div>
          )}

          {result.kind === "ok" && (
            <>
              <pre className="mt-3 max-h-[380px] overflow-auto rounded-lg border border-line bg-bg-deep p-3 text-[11px] leading-relaxed text-fg-muted">
                <code>{JSON.stringify(result.body, null, 2)}</code>
              </pre>
              <p className="mt-2 break-all text-[10px] text-fg-faint">{result.url}</p>
            </>
          )}
        </div>

        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[calc(14px*var(--ts))] font-semibold">{en ? "Integration code" : "Código de integração"}</h2>
            <button type="button" onClick={copy} className="badge">
              {copied ? <Check size={11} /> : <Copy size={11} />} {en ? "Copy" : "Copiar"}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {LANGUAGES.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setLanguage(option)}
                className={`badge ${language === option ? "badge--accent" : ""}`}
                aria-pressed={language === option}
              >
                {option}
              </button>
            ))}
          </div>
          <pre className="mt-3 max-h-[300px] overflow-auto rounded-lg border border-line bg-bg-deep p-3 text-[11px] leading-relaxed text-fg-muted">
            <code>{snippet(language, previewUrl || endpoint.build(values))}</code>
          </pre>
          <p className="mt-2 text-[10px] text-fg-faint">
            {en
              ? "Generated from this endpoint only. No credentials are included; authenticated APIs use environment variables and run locally."
              : "Gerado apenas a partir deste endpoint. Não inclui credenciais; APIs autenticadas usam variáveis de ambiente e correm localmente."}
          </p>
        </div>
      </section>
    </div>
  );
}
