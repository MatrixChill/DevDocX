import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CircleAlert, Layers, Wrench } from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import { IDEA_BY_SLUG, IDEAS, ideaPrompt } from "@/lib/data/ideas";
import { API_BY_ID } from "@/lib/data/apis";
import { SERVICE_BY_ID } from "@/lib/data/services";
import { SDKS } from "@/lib/data/sdks";
import { COMMUNITIES } from "@/lib/data/communities";
import { LIBRARY_BY_ID } from "@/lib/library";
import { IdeaImport } from "@/components/ideas/idea-import";

const DIFFICULTY = {
  iniciante: { pt: "Iniciante", en: "Beginner" },
  intermédio: { pt: "Intermédio", en: "Intermediate" },
  avançado: { pt: "Avançado", en: "Advanced" },
} as const;

export function generateStaticParams() {
  return IDEAS.map((idea) => ({ id: idea.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const idea = IDEA_BY_SLUG.get(id);
  const locale = await getServerLocale();
  const en = locale === "en";
  if (!idea) return { title: en ? "Idea not found" : "Ideia não encontrada" };
  return {
    title: en ? idea.titleEn : idea.titlePt,
    description: en ? idea.summaryEn : idea.summaryPt,
    alternates: { canonical: `/ideas/${idea.slug}` },
  };
}

export default async function IdeaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const idea = IDEA_BY_SLUG.get(id);
  if (!idea) notFound();
  const locale = await getServerLocale();
  const en = locale === "en";
  const title = en ? idea.titleEn : idea.titlePt;
  const features = en ? idea.featuresEn : idea.featuresPt;
  const steps = en ? idea.stepsEn : idea.stepsPt;
  const prompt = ideaPrompt(idea, locale);

  const apis = idea.apis.map((apiId) => API_BY_ID.get(apiId)).filter((api) => Boolean(api));
  const services = idea.services.map((serviceId) => SERVICE_BY_ID.get(serviceId)).filter((service) => Boolean(service));
  const sdks = SDKS.filter((sdk) => sdk.languages.some((language) => idea.sdkLanguages.includes(language))).slice(0, 6);
  const items = idea.libraryIds.map((libraryId) => LIBRARY_BY_ID.get(libraryId)).filter((item) => Boolean(item));
  const communities = COMMUNITIES.filter((community) => idea.communities.includes(community.id));
  const related = IDEAS.filter((candidate) => candidate.slug !== idea.slug && candidate.difficulty === idea.difficulty).slice(0, 3);

  return (
    <main className="mx-auto max-w-[1040px] px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge badge--accent"><Layers size={10} /> {en ? "Project idea" : "Ideia de projeto"}</span>
        <span className="badge">{DIFFICULTY[idea.difficulty][locale]}</span>
        <span className="badge">{idea.apis.length} {en ? "APIs" : "APIs"}</span>
      </div>
      <h1 className="hero-type mt-4 max-w-[26ch] text-[clamp(2rem,4.4vw,3.1rem)]">{title}</h1>
      <p className="mt-3 max-w-[70ch] text-[calc(14px*var(--ts))] leading-relaxed text-fg-muted">
        {en ? idea.summaryEn : idea.summaryPt}
      </p>

      <section className="mt-5 flex gap-3 rounded-xl border border-line bg-surface p-4">
        <CircleAlert size={16} className="mt-0.5 shrink-0 text-accent" />
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Preview state" : "Estado do preview"}
          </p>
          <p className="mt-1 text-[13px] text-fg-muted">{en ? idea.previewNoteEn : idea.previewNotePt}</p>
        </div>
      </section>

      <IdeaImport idea={idea} locale={locale} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <h2 className="text-[calc(18px*var(--ts))] font-semibold">{en ? "Features" : "Funcionalidades"}</h2>
          <ul className="mt-3 space-y-2 text-[13px] text-fg-muted">
            {features.map((feature) => (
              <li key={feature} className="flex gap-2"><span className="text-accent">—</span>{feature}</li>
            ))}
          </ul>

          <h2 className="mt-8 text-[calc(18px*var(--ts))] font-semibold">{en ? "Implementation plan" : "Plano de implementação"}</h2>
          <ol className="mt-3 space-y-2 text-[13px] text-fg-muted">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="font-mono text-[11px] text-accent">{String(index + 1).padStart(2, "0")}</span>
                {step}
              </li>
            ))}
          </ol>

          <h2 className="mt-8 text-[calc(18px*var(--ts))] font-semibold">{en ? "Starting prompt" : "Prompt inicial"}</h2>
          <pre
            tabIndex={0}
            role="region"
            aria-label={en ? "Starting prompt, scrollable" : "Prompt inicial, deslocável"}
            className="mt-3 max-h-[360px] overflow-auto rounded-xl border border-line bg-surface p-4 text-[11.5px] leading-relaxed text-fg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {prompt}
          </pre>
        </div>

        <aside className="space-y-6">
          <section>
            <h2 className="flex items-center gap-2 text-[calc(15px*var(--ts))] font-semibold"><Wrench size={14} /> APIs</h2>
            <ul className="mt-2 space-y-1.5 text-[12.5px]">
              {apis.map((api) => (
                <li key={api!.id}>
                  <Link href={`/apis/${api!.id}`} className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                    {api!.name} <ArrowUpRight size={11} />
                  </Link>
                </li>
              ))}
              {apis.length === 0 && <li className="text-fg-faint">{en ? "No API required." : "Nenhuma API necessária."}</li>}
            </ul>
          </section>

          <section>
            <h2 className="text-[calc(15px*var(--ts))] font-semibold">{en ? "Services" : "Serviços"}</h2>
            <ul className="mt-2 space-y-1.5 text-[12.5px]">
              {services.map((service) => (
                <li key={service!.id}>
                  <Link href={`/services?category=${service!.category}`} className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                    {service!.name} <ArrowUpRight size={11} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-[calc(15px*var(--ts))] font-semibold">{en ? "SDKs in your language" : "SDKs na tua linguagem"}</h2>
            <ul className="mt-2 space-y-1.5 text-[12.5px]">
              {sdks.map((sdk) => (
                <li key={sdk.id}>
                  <a href={sdk.docsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                    {sdk.name} <ArrowUpRight size={11} />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-[calc(15px*var(--ts))] font-semibold">{en ? "Components and effects" : "Componentes e efeitos"}</h2>
            <ul className="mt-2 space-y-1.5 text-[12.5px]">
              {items.map((item) => (
                <li key={item!.id}>
                  <Link href={`/library/item/${item!.id}`} className="text-fg-muted hover:text-fg">{item!.name}</Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-[calc(15px*var(--ts))] font-semibold">{en ? "Communities" : "Comunidades"}</h2>
            <ul className="mt-2 space-y-1.5 text-[12.5px]">
              {communities.map((community) => (
                <li key={community.id}>
                  <a href={community.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                    {community.name} <ArrowUpRight size={11} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-[calc(16px*var(--ts))] font-semibold">{en ? "Other ideas at this level" : "Outras ideias deste nível"}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {related.map((candidate) => (
              <li key={candidate.slug}>
                <Link href={`/ideas/${candidate.slug}`} className="badge">{en ? candidate.titleEn : candidate.titlePt}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
