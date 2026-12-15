import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, CircleHelp, FlaskConical, KeyRound } from "lucide-react";
import { ResourceMark } from "@/components/resource-mark";
import { getServerLocale } from "@/lib/locale-server";
import { APIS, API_BY_ID, API_CATEGORY_LABEL } from "@/lib/data/apis";
import { PLAYGROUND_ENDPOINTS } from "@/lib/api-playground";
import { SavedButton } from "@/components/saved-button";

export function generateStaticParams() {
  return APIS.map((api) => ({ id: api.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const api = API_BY_ID.get(id);
  if (!api) return { title: "API" };
  return { title: api.name, description: api.summaryEn, alternates: { canonical: `/apis/${api.id}` } };
}

const yesNo = {
  pt: { yes: "Sim", no: "Não", limited: "Com limites", unknown: "Desconhecido", check: "Ver termos" },
  en: { yes: "Yes", no: "No", limited: "Limited", unknown: "Unknown", check: "Check terms" },
} as const;

export default async function ApiDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const api = API_BY_ID.get(id);
  if (!api) notFound();
  const locale = await getServerLocale();
  const en = locale === "en";
  const label = yesNo[locale];
  const endpoints = PLAYGROUND_ENDPOINTS.filter((endpoint) => endpoint.apiId === api.id);
  const related = APIS.filter((entry) => entry.category === api.category && entry.id !== api.id).slice(0, 5);

  const rows: { label: string; value: string; ok?: boolean }[] = [
    { label: en ? "Category" : "Categoria", value: API_CATEGORY_LABEL[api.category][locale] },
    { label: en ? "Authentication" : "Autenticação", value: api.auth === "none" ? (en ? "None" : "Nenhuma") : api.auth === "key" ? (en ? "API key" : "Chave de API") : "OAuth", ok: api.auth === "none" },
    {
      label: en ? "Pricing" : "Preço",
      value: api.pricing === "free" ? (en ? "Free" : "Gratuita") : api.pricing === "freemium" ? "Freemium" : api.pricing === "paid" ? (en ? "Paid" : "Paga") : label.unknown,
    },
    { label: en ? "Free tier" : "Plano gratuito", value: label[api.freeTier], ok: api.freeTier === "yes" },
    { label: en ? "Card required" : "Cartão necessário", value: label[api.cardRequired], ok: api.cardRequired === "no" },
    { label: "CORS", value: label[api.cors], ok: api.cors === "yes" },
    { label: en ? "Commercial use" : "Uso comercial", value: label[api.commercial], ok: api.commercial === "yes" },
    { label: en ? "Protocols" : "Protocolos", value: api.protocols.join(" · ") },
    { label: en ? "Response formats" : "Formato da resposta", value: api.formats.join(" · ") },
    { label: "SDKs", value: api.sdk.length ? api.sdk.join(" · ") : en ? "None listed by the vendor" : "Nenhum indicado pelo fornecedor" },
    { label: en ? "Data licence" : "Licença dos dados", value: api.dataLicense },
    { label: en ? "Verified" : "Verificação", value: api.verifiedAt },
  ];

  return (
    <main className="mx-auto max-w-[1000px] px-5 py-10 sm:py-14">
      <Link href="/apis" className="inline-flex items-center gap-1 text-[12px] text-fg-muted hover:text-fg">
        <ArrowLeft size={12} /> API Hub
      </Link>

      <header className="mt-4 flex flex-wrap items-start gap-4">
        <ResourceMark slug={`api-${api.id}`} name={api.name} size={56} priority />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge--accent">{API_CATEGORY_LABEL[api.category][locale]}</span>
            <span className="badge">{api.auth === "none" ? (en ? "no key" : "sem chave") : (en ? "key required" : "com chave")}</span>
          </div>
          <h1 className="hero-type mt-2 text-[clamp(1.9rem,4vw,2.8rem)]">{api.name}</h1>
          <p className="mt-2 max-w-[62ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">{en ? api.summaryEn : api.summaryPt}</p>
        </div>
        <div className="flex flex-col gap-2">
          <SavedButton itemRef={`api:${api.id}`} name={api.name} compact />
          <a href={api.docsUrl} target="_blank" rel="noreferrer noopener" className="library-cta">
            {en ? "Official documentation" : "Documentação oficial"} <ArrowUpRight size={13} />
          </a>
          {endpoints.length > 0 && (
            <Link href={`/apis/playground?endpoint=${endpoints[0]!.id}`} className="library-cta library-cta--ghost">
              <FlaskConical size={13} /> Playground
            </Link>
          )}
        </div>
      </header>

      {api.freeNote && (
        <p className="mt-6 rounded-xl border border-line bg-surface p-4 text-[12px] leading-relaxed text-fg-muted">
          <KeyRound size={13} className="mr-1 inline align-[-2px] text-accent" />
          {api.freeNote}
        </p>
      )}

      <section className="mt-6 grid gap-2 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3">
            <span className="text-[11px] uppercase tracking-[0.12em] text-fg-faint">{row.label}</span>
            <span className="max-w-[60%] text-right text-[12px] text-fg">
              {row.ok ? <CheckCircle2 size={11} className="mr-1 inline text-ok" /> : null}
              {row.value}
            </span>
          </div>
        ))}
      </section>

      <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-fg-faint">
        <CircleHelp size={12} className="mt-0.5 shrink-0" />
        {en
          ? "Unknown means the vendor does not document it on the linked page. Terms change; confirm before shipping. DevDocX stores no key and never proxies an arbitrary URL."
          : "Desconhecido significa que o fornecedor não o documenta na página ligada. As condições mudam; confirma antes de publicar. O DevDocX não guarda chaves nem faz proxy de URLs arbitrárias."}
      </p>

      <section className="mt-8">
        <h2 className="text-[calc(16px*var(--ts))] font-semibold">{en ? "Example endpoint" : "Endpoint de exemplo"}</h2>
        <p className="mt-1 text-[12px] text-fg-muted">
          {en
            ? "Base URL from the official documentation. Authenticated examples keep keys in environment variables."
            : "URL base da documentação oficial. Os exemplos autenticados mantêm as chaves em variáveis de ambiente."}
        </p>
        <pre className="mt-3 overflow-auto rounded-lg border border-line bg-bg-deep p-4 text-[12px] text-fg-muted">
          <code>{`${api.baseUrl}\nAuthorization: ${api.auth === "none" ? "(no header)" : "Bearer $API_KEY"}`}</code>
        </pre>
        {endpoints.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {endpoints.map((endpoint) => (
              <li key={endpoint.id}>
                <Link href={`/apis/playground?endpoint=${endpoint.id}`} className="badge badge--accent">
                  <FlaskConical size={10} /> {en ? endpoint.descriptionEn : endpoint.descriptionPt}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="text-[calc(16px*var(--ts))] font-semibold">{en ? "Same category" : "Na mesma categoria"}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {related.map((entry) => (
              <li key={entry.id}>
                <Link href={`/apis/${entry.id}`} className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-[12px] hover:border-line-strong">
                  <ResourceMark slug={`api-${entry.id}`} name={entry.name} size={22} />
                  <span className="truncate">{entry.name}</span>
                  <ArrowUpRight size={11} className="ml-auto text-fg-faint" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
