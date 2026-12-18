import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Layers, Sparkles, Wand2 } from "lucide-react";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { COMPONENT_CATEGORIES, COMPONENT_SOURCES, DESIGN_COMPONENTS } from "@/lib/components";
import { COMPONENT_CATEGORY_LABELS_EN, COMPONENT_DESC_EN } from "@/lib/components-en";
import { EFFECT_BY_ID } from "@/lib/effect-atlas";
import { galleryForSource } from "@/lib/platform-galleries";
import { EFFECT_COPY } from "@/lib/effect-atlas-en";
import { summaryFor } from "@/lib/localized";
import { platformDossierFor } from "@/lib/platform-dossiers";
import { LazyDemo } from "@/components/design/lazy-demo";
import { SaveToWorkspaceButton } from "@/components/ai/save-to-workspace-button";

function bi(value: { pt: string; en: string }, en: boolean) {
  return en ? value.en : value.pt;
}

/**
 * Complete platform section for a catalogue page: authentic local visual demo,
 * when to use it or choose another option, project ideas, individual gallery of
 * real resources, technologies, alternatives and assistant integration.
 *
 * `supplement` is used for AI platforms whose page already renders the AI
 * profile panel; it adds only the sections that panel does not cover.
 */
export function PlatformDossier({
  slug,
  locale,
  variant = "full",
}: {
  slug: string;
  locale: "pt" | "en";
  variant?: "full" | "supplement";
}) {
  const en = locale === "en";
  const resource = RESOURCE_BY_SLUG.get(slug);
  const dossier = platformDossierFor(slug);
  if (!resource || !dossier) return null;

  const demoEffect = dossier.demoEffectId ? EFFECT_BY_ID.get(dossier.demoEffectId) : undefined;
  const components = dossier.gallery.componentSource
    ? DESIGN_COMPONENTS.filter((component) => component.source === dossier.gallery.componentSource)
    : [];
  const effects = (dossier.gallery.effectIds ?? [])
    .map((id) => EFFECT_BY_ID.get(id))
    .filter((effect): effect is NonNullable<typeof effect> => Boolean(effect));
  const galleryResources = (dossier.gallery.resourceSlugs ?? [])
    .map((item) => RESOURCE_BY_SLUG.get(item))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const alternatives = dossier.alternatives
    .map((item) => RESOURCE_BY_SLUG.get(item))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const source = dossier.gallery.componentSource ? COMPONENT_SOURCES[dossier.gallery.componentSource] : undefined;
  const platformGallery = dossier.gallery.componentSource ? galleryForSource(dossier.gallery.componentSource) : undefined;
  const dependencies = Array.from(
    new Set(
      components
        .map((component) => component.dependency)
        .filter((dependency) => dependency && dependency !== "Nenhuma" && dependency !== "none"),
    ),
  );
  const technologies = Array.from(new Set([...resource.compatibility, ...dependencies]));
  const compareHref = `/compare?items=${[resource.slug, ...alternatives.slice(0, 2).map((item) => item.slug)].join(",")}`;
  const assistantHref = `/assistant?q=${encodeURIComponent(bi(dossier.assistantPrompt, en))}`;
  const full = variant === "full";

  return (
    <section
      id="platform-dossier"
      aria-labelledby="platform-dossier-title"
      className="scroll-mt-24 rounded-xl border border-accent/25 bg-surface/40 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="kicker text-accent/90">
            {full
              ? en
                ? "Platform · complete guide"
                : "Plataforma · guia completo"
              : en
                ? "Platform · when to use and gallery"
                : "Plataforma · quando usar e galeria"}
          </p>
          <h2 id="platform-dossier-title" className="display mt-1 text-[calc(20px*var(--ts))]">
            {full
              ? en
                ? `How to use ${resource.name} and when to choose another option.`
                : `Como usar ${resource.name} e quando escolher outra solução.`
              : en
                ? `When to choose ${resource.name} or another option.`
                : `Quando escolher ${resource.name} ou outra opção.`}
          </h2>
        </div>
        <span className="rounded-full border border-line px-2.5 py-1 font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.1em] text-fg-faint">
          {en ? "own demo · real links" : "demo própria · ligações reais"}
        </span>
      </div>

      {full && (
        <p className="mt-2 max-w-[74ch] text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
          {bi(dossier.role, en)}
        </p>
      )}

      {full && demoEffect && (
        <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="overflow-hidden rounded-lg border border-line">
            <div className="h-[220px]">
              <LazyDemo kind={demoEffect.demo} />
            </div>
            <p className="border-t border-line bg-surface/60 px-3 py-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
              {en
                ? `Local DevDocX demonstration of the technique (${EFFECT_COPY[demoEffect.id]?.name ?? demoEffect.name}). It is our own recreation, not a screenshot of the official site.`
                : `Demonstração local do DevDocX para a técnica (${demoEffect.name}). É uma recriação própria, não uma captura do site oficial.`}
            </p>
          </div>
          <div className="rounded-lg border border-line bg-surface p-3">
            <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Where it stands out" : "Em que se destaca"}
            </p>
            <ul className="mt-2 space-y-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
              {dossier.standsOut.map((item) => (
                <li key={item.pt} className="flex gap-2">
                  <Check size={12} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                  <span>{bi(item, en)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href={`/effects/${demoEffect.id}`}
                className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1 text-[calc(11.5px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-accent"
              >
                {en ? "Open effect" : "Abrir efeito"} <ArrowUpRight size={10} aria-hidden="true" />
              </Link>
              <Link
                href="/effects/lab"
                className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1 text-[calc(11.5px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-accent"
              >
                {en ? "Signature Lab" : "Signature Lab"} <ArrowUpRight size={10} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-surface p-3">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "When to use it" : "Quando utilizar"}
          </p>
          <p className="mt-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{bi(dossier.whenUse, en)}</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-3">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "When to choose another option" : "Quando escolher outra solução"}
          </p>
          <ul className="mt-1.5 space-y-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
            {dossier.whenOther.map((item) => {
              const target = item.slug ? RESOURCE_BY_SLUG.get(item.slug) : undefined;
              return (
                <li key={item.text.pt} className="flex gap-2">
                  <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-copper/70" />
                  <span>
                    {bi(item.text, en)}
                    {target && (
                      <>
                        {" "}
                        <Link href={`/resources/${target.slug}`} className="text-accent underline underline-offset-2 hover:no-underline">
                          {target.name}
                        </Link>
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-line bg-surface p-3">
        <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
          {en ? "Project examples" : "Exemplos de projetos"}
        </p>
        <ul className="mt-1.5 grid gap-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted sm:grid-cols-2">
          {dossier.projects.map((project) => (
            <li key={project.pt} className="flex gap-2">
              <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent/70" />
              <span>{bi(project, en)}</span>
            </li>
          ))}
        </ul>
      </div>

      {(components.length > 0 || effects.length > 0 || galleryResources.length > 0) && (
        <div className="mt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
              {en ? "Resource gallery" : "Galeria de recursos"}
            </p>
            <span className="text-[calc(11px*var(--ts))] text-fg-faint">
              {en
                ? "Each item opens a real page with its own demo and licence."
                : "Cada item abre uma página real com demonstração e licença próprias."}
            </span>
          </div>

          {components.length > 0 && source && (
            <div className="mt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[calc(11.5px*var(--ts))] text-fg-muted">
                  {en
                    ? `${components.length} components from ${source.name} recreated in DevDocX.`
                    : `${components.length} componentes de ${source.name} recriados no DevDocX.`}
                </p>
                {platformGallery && (
                  <Link
                    href={`/design/platforms/${platformGallery.slug}`}
                    className="inline-flex items-center gap-1 rounded-md border border-accent/35 bg-accent/10 px-2.5 py-1 text-[calc(11px*var(--ts))] font-medium text-accent transition hover:bg-accent/20"
                  >
                    {en ? "Open platform gallery" : "Abrir galeria da plataforma"} <ArrowUpRight size={10} aria-hidden="true" />
                  </Link>
                )}
              </div>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {components.map((component) => {
                  const category = COMPONENT_CATEGORIES.find((item) => item.id === component.category);
                  return (
                    <li key={component.id}>
                      <Link
                        href={`/design/components/${component.id}`}
                        className="group flex h-full flex-col rounded-lg border border-line bg-surface/60 p-2.5 transition hover:border-accent/40"
                      >
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-[calc(12px*var(--ts))] font-medium leading-snug text-fg group-hover:text-accent">
                            {component.name}
                          </span>
                          <ArrowUpRight size={11} className="mt-0.5 shrink-0 text-fg-faint" aria-hidden="true" />
                        </span>
                        <span className="mt-1 line-clamp-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">
                          {en ? COMPONENT_DESC_EN[component.id] ?? component.description : component.description}
                        </span>
                        <span className="mt-1.5 font-mono text-[calc(9.5px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">
                          {en ? COMPONENT_CATEGORY_LABELS_EN[component.category] ?? category?.label ?? component.category : category?.label ?? component.category} · {component.tier.toUpperCase()}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {effects.length > 0 && (
            <div className="mt-3">
              <p className="text-[calc(11.5px*var(--ts))] text-fg-muted">
                {en ? "Related effects with a live demonstration" : "Efeitos relacionados com demonstração ao vivo"}
              </p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {effects.map((effect) => (
                  <li key={effect.id}>
                    <Link
                      href={`/effects/${effect.id}`}
                      className="group flex h-full flex-col rounded-lg border border-line bg-surface/60 p-2.5 transition hover:border-accent/40"
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-[calc(12px*var(--ts))] font-medium leading-snug text-fg group-hover:text-accent">
                          {en ? EFFECT_COPY[effect.id]?.name ?? effect.name : effect.name}
                        </span>
                        <ArrowUpRight size={11} className="mt-0.5 shrink-0 text-fg-faint" aria-hidden="true" />
                      </span>
                      <span className="mt-1 line-clamp-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">
                        {en ? EFFECT_COPY[effect.id]?.summary ?? effect.summary : effect.summary}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {galleryResources.length > 0 && (
            <div className="mt-3">
              <p className="text-[calc(11.5px*var(--ts))] text-fg-muted">
                {en ? "Related resources in the catalogue" : "Recursos relacionados no catálogo"}
              </p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {galleryResources.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/resources/${item.slug}`}
                      className="group flex h-full flex-col rounded-lg border border-line bg-surface/60 p-2.5 transition hover:border-accent/40"
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-[calc(12px*var(--ts))] font-medium leading-snug text-fg group-hover:text-accent">
                          {item.name}
                        </span>
                        <ArrowUpRight size={11} className="mt-0.5 shrink-0 text-fg-faint" aria-hidden="true" />
                      </span>
                      <span className="mt-1 line-clamp-2 text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">
                        {summaryFor(item, locale)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {full && technologies.length > 0 && (
        <div className="mt-4">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Technologies and requirements" : "Tecnologias e requisitos"}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {technologies.map((item) => (
              <span key={item} className="rounded-full border border-line bg-surface px-2 py-0.5 text-[calc(11px*var(--ts))] text-fg-muted">
                {item}
              </span>
            ))}
          </div>
          <p className="mt-1.5 text-[calc(11px*var(--ts))] leading-relaxed text-fg-faint">
            {en
              ? "Declared compatibility and component dependencies. Installation commands, price and licence are in the fact sheet and the sections above."
              : "Compatibilidade declarada e dependências dos componentes. Comandos de instalação, preço e licença estão na ficha técnica e nas secções acima."}
          </p>
        </div>
      )}

      <div className="mt-4">
        <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
          {en ? "Alternatives and comparison" : "Alternativas e comparação"}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {alternatives.map((alternative) => (
            <Link
              key={alternative.slug}
              href={`/resources/${alternative.slug}`}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[calc(11.5px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-accent"
            >
              {alternative.name} <ArrowRight size={10} aria-hidden="true" />
            </Link>
          ))}
          {alternatives.length > 0 && (
            <Link
              href={compareHref}
              className="inline-flex items-center gap-1 rounded-full border border-accent/35 bg-accent/10 px-2.5 py-1 text-[calc(11.5px*var(--ts))] text-accent transition hover:bg-accent/20"
            >
              <Layers size={10} aria-hidden="true" /> {en ? "Compare in the table" : "Comparar na tabela"}
            </Link>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <Link
          href={assistantHref}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-accent/35 bg-accent/10 px-3 text-[calc(12px*var(--ts))] font-medium text-accent transition hover:bg-accent/20"
        >
          <Wand2 size={12} aria-hidden="true" /> {en ? "Ask the assistant about this platform" : "Perguntar ao assistente sobre esta plataforma"}
        </Link>
        <Link
          href={`/explore?q=${encodeURIComponent(resource.name)}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[calc(12px*var(--ts))] text-fg-muted transition hover:border-accent/40 hover:text-fg"
        >
          <Sparkles size={12} aria-hidden="true" /> {en ? "More like this" : "Mais coisas como esta"}
        </Link>
        <SaveToWorkspaceButton
          title={resource.name}
          slug={resource.slug}
          kind="library"
          url={resource.url}
          note={bi(dossier.role, en).slice(0, 280)}
        />
      </div>
    </section>
  );
}
