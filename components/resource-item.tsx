import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import clsx from "clsx";
import { ArrowUpRight, CheckCircle2, AlertCircle, CircleDashed } from "lucide-react";
import type { Resource } from "@/lib/types";
import { CATEGORY_BY_SLUG, categoryLabel } from "@/lib/taxonomy";
import { Badge, LicenseBadge, PricingBadge } from "@/components/ui";
import { FavoriteButton } from "@/components/favorite-button";
import { CopyButton } from "@/components/copy-button";
import { ResourceMark } from "@/components/resource-mark";
import { ResourceOpenLink } from "@/components/resource-open-link";
import { ResourcePreview } from "@/components/resource-preview";
import { QuickPreview } from "@/components/quick-preview";
import { brandForResource } from "@/lib/brand";
import { previewFor } from "@/lib/preview";
import { quickPreviewFor } from "@/lib/quick-preview";
import type { QuickPreviewData } from "@/lib/quick-preview";
import { summaryFor } from "@/lib/localized";
import type { Locale } from "@/lib/i18n";

export type ViewMode = "cards" | "compact" | "list" | "gallery";

function VerificationMark({ resource, locale = "pt" }: { resource: Resource; locale?: Locale }) {
  if (resource.verification === "link-verified") {
    return (
      <span title={locale === "en" ? `Link checked on ${resource.verifiedAt}` : `Link verificado em ${resource.verifiedAt}`} className="inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-ok">
        <CheckCircle2 size={11} /> {locale === "en" ? "checked" : "verificado"}
      </span>
    );
  }
  if (resource.verification === "needs-review") {
    return (
      <span title={locale === "en" ? "Link unavailable at the last check" : "Link indisponível na última verificação"} className="inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-warn">
        <AlertCircle size={11} /> {locale === "en" ? "under review" : "em revisão"}
      </span>
    );
  }
  return (
    <span title={locale === "en" ? "Discovered, link not yet checked" : "Descoberto, ainda sem verificação de link"} className="inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-fg-faint">
      <CircleDashed size={11} /> {locale === "en" ? "discovered" : "descoberto"}
    </span>
  );
}

export function ResourceItem({
  resource,
  view = "list",
  previewData,
  previous,
  next,
  showCategory = true,
  shared = true,
  locale = "pt",
}: {
  resource: Resource;
  view?: ViewMode;
  /** Precomputed once by ResourceGrid so previous/next does not rebuild every preview. */
  previewData?: QuickPreviewData;
  previous?: QuickPreviewData;
  next?: QuickPreviewData;
  showCategory?: boolean;
  /** Detail pages can show a resource that also exists on the source page.
      Naming it there would create an unintended second shared morph. */
  shared?: boolean;
  locale?: Locale;
}) {
  const summary = summaryFor(resource, locale);
  const en = locale === "en";
  const href = `/resources/${resource.slug}`;
  const category = CATEGORY_BY_SLUG.get(resource.category);
  const quickPreview = previewData ?? quickPreviewFor(resource, locale);

  if (view === "compact") {
    return (
      <div className="group flex items-center gap-2 border-b border-line px-1 py-2 transition hover:bg-surface-2/70">
        <ResourceOpenLink
          href={href}
          slug={resource.slug}
          label={`Abrir ficha de ${resource.name}`}
          className="min-w-0 flex-1 truncate text-[calc(13px*var(--ts))] font-medium text-fg hover:text-accent"
        >
          {resource.name}
        </ResourceOpenLink>
        <span className="hidden shrink-0 text-[calc(12px*var(--ts))] text-fg-faint sm:block">{categoryLabel(resource.category, locale)}</span>
        <span className="hidden shrink-0 md:block">
          <PricingBadge pricing={resource.pricing} locale={locale} />
        </span>
        <span className="hidden shrink-0 font-mono text-[calc(12px*var(--ts))] uppercase tracking-wide text-fg-faint lg:block">
          {resource.platforms.join(" · ")}
        </span>
        <QuickPreview data={quickPreview} previous={previous} next={next} locale={locale} />
        <FavoriteButton slug={resource.slug} name={resource.name} compact />
      </div>
    );
  }

  if (view === "gallery") {
    const spec = previewFor(resource, locale);
    const brand = brandForResource(resource);
    return (
      <ViewTransition name={`resource-card-${resource.slug}`} share="morph" default="none">
        <article className="resource-gallery-card">
          <ResourcePreview resource={resource} spec={spec} brand={brand} compact locale={locale} />
          <div className="resource-gallery-card__meta">
            <ViewTransition name={`resource-logo-${resource.slug}`} share="morph" default="none">
              <ResourceMark slug={resource.slug} name={resource.name} size={30} className="shrink-0" />
            </ViewTransition>
            <div className="min-w-0 flex-1">
              {showCategory && <p className="resource-gallery-card__category">{categoryLabel(resource.category, locale)}</p>}
              <p className="resource-gallery-card__title">
                <ResourceOpenLink href={href} slug={resource.slug} className="hover:text-accent">
                  <ViewTransition name={`resource-title-${resource.slug}`} share="text-morph" default="none">
                    <span>{resource.name}</span>
                  </ViewTransition>
                </ResourceOpenLink>
              </p>
            </div>
            <FavoriteButton slug={resource.slug} name={resource.name} compact />
          </div>
          <p className="resource-gallery-card__summary">{summary}</p>
          <div className="resource-gallery-card__footer">
            <PricingBadge pricing={resource.pricing} freeTierNotes={resource.freeTierNotes} locale={locale} />
            <span className="ml-auto" />
            <QuickPreview data={quickPreview} previous={previous} next={next} locale={locale} variant="button" />
          </div>
        </article>
      </ViewTransition>
    );
  }

  if (view === "cards") {
    return (
      <ViewTransition name={`resource-card-${resource.slug}`} share="morph" default="none">
        <article className="living-card resource-card group relative flex h-full flex-col gap-3 rounded-lg border border-line bg-surface p-4">
          <ResourceOpenLink
            href={href}
            slug={resource.slug}
            label={`Abrir ficha de ${resource.name}`}
            className="resource-card__hit"
          />
          <div className="resource-card__content relative z-10 flex h-full flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2.5">
                <ViewTransition name={`resource-logo-${resource.slug}`} share="morph" default="none">
                  <ResourceMark slug={resource.slug} name={resource.name} size={36} className="mt-0.5 shrink-0" />
                </ViewTransition>
                <div className="min-w-0">
                  {showCategory && <p className="kicker mb-1.5">{categoryLabel(resource.category, locale)}</p>}
                  <p className="resource-card__title text-[calc(16px*var(--ts))] font-semibold leading-snug text-fg transition group-hover:text-accent">
                    <ViewTransition name={`resource-title-${resource.slug}`} share="text-morph" default="none">
                      <span>{resource.name}</span>
                    </ViewTransition>
                  </p>
                </div>
              </div>
              <span className="resource-card__action relative z-20 flex items-center gap-1">
                <QuickPreview data={quickPreview} previous={previous} next={next} locale={locale} />
                <FavoriteButton slug={resource.slug} name={resource.name} compact />
              </span>
            </div>
            <p className="card-summary line-clamp-3 flex-1">{summary}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              <PricingBadge pricing={resource.pricing} freeTierNotes={resource.freeTierNotes} locale={locale} />
              <LicenseBadge group={resource.licenseGroup} license={resource.license} locale={locale} />
              {resource.install && resource.install[0] && (
                <span className="resource-card__action relative z-20">
                  <CopyButton value={resource.install[0].command} compact label={`Copiar ${resource.install[0].label}`} />
                </span>
              )}
            </div>
            <div className="mt-auto flex items-center justify-between border-t border-line pt-2">
              <VerificationMark resource={resource} locale={locale} />
              <a
                href={resource.url}
                target="_blank"
                rel="noreferrer noopener"
                className="resource-card__action relative z-20 inline-flex items-center gap-1 text-[calc(12px*var(--ts))] text-fg-faint transition hover:text-fg"
              >
                {en ? "official site" : "site oficial"} <ArrowUpRight size={11} />
              </a>
            </div>
          </div>
        </article>
      </ViewTransition>
    );
  }

  return (
    <article className="group relative flex items-start gap-3 border-b border-line px-1 py-3.5 transition hover:bg-surface-2/50">
      <ResourceMark slug={resource.slug} name={resource.name} size={32} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <ResourceOpenLink
            href={href}
            slug={resource.slug}
            label={`Abrir ficha de ${resource.name}`}
            className="text-[calc(14px*var(--ts))] font-semibold text-fg transition hover:text-accent"
          >
            {shared ? (
              <ViewTransition name={`resource-title-${resource.slug}`} share="text-morph" default="none">
                <span>{resource.name}</span>
              </ViewTransition>
            ) : (
              <span>{resource.name}</span>
            )}
          </ResourceOpenLink>
          {showCategory && (
            <span className="text-[calc(12px*var(--ts))] text-fg-faint">{categoryLabel(resource.category, locale)}</span>
          )}
          {resource.featured && <Badge tone="accent">{en ? "curated" : "curadoria"}</Badge>}
        </div>
        <p className="card-summary mt-1 line-clamp-2 max-w-3xl">{summary}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <PricingBadge pricing={resource.pricing} freeTierNotes={resource.freeTierNotes} locale={locale} />
          <LicenseBadge group={resource.licenseGroup} license={resource.license} locale={locale} />
          <span className="font-mono text-[calc(12px*var(--ts))] uppercase tracking-wide text-fg-faint">{resource.platforms.join(" · ")}</span>
          <VerificationMark resource={resource} locale={locale} />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <QuickPreview data={quickPreview} previous={previous} next={next} locale={locale} />
        {resource.install && resource.install[0] && (
          <span className="hidden sm:block">
            <CopyButton value={resource.install[0].command} compact label="Copiar comando de instalação" />
          </span>
        )}
        <a
          href={resource.url}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={`Abrir site oficial de ${resource.name}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line text-fg-faint transition hover:border-line-strong hover:text-fg"
        >
          <ArrowUpRight size={13} />
        </a>
        <FavoriteButton slug={resource.slug} name={resource.name} compact />
      </div>
    </article>
  );
}

export function ResourceGrid({
  resources,
  view,
  className,
  locale = "pt",
}: {
  resources: Resource[];
  view: ViewMode;
  className?: string;
  locale?: Locale;
}) {
  const previews = resources.map((resource) => quickPreviewFor(resource, locale));
  if (view === "gallery") {
    return (
      <div className={clsx("stagger-in grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3", className)}>
        {resources.map((r, index) => (
          <div key={r.slug} style={{ "--i": Math.min(index, 12) } as CSSProperties}>
            <ResourceItem
              resource={r}
              view="gallery"
              locale={locale}
              previewData={previews[index]}
              previous={previews[index - 1]}
              next={previews[index + 1]}
            />
          </div>
        ))}
      </div>
    );
  }
  if (view === "cards") {
    return (
      <div className={clsx("stagger-in grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3", className)}>
        {resources.map((r, index) => (
          <div key={r.slug} style={{ "--i": Math.min(index, 12) } as CSSProperties}>
            <ResourceItem
              resource={r}
              view="cards"
              locale={locale}
              previewData={previews[index]}
              previous={previews[index - 1]}
              next={previews[index + 1]}
            />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={clsx("border-t border-line", className)}>
      {resources.map((r, index) => (
        <ResourceItem
          key={r.slug}
          resource={r}
          view={view}
          locale={locale}
          previewData={previews[index]}
          previous={previews[index - 1]}
          next={previews[index + 1]}
        />
      ))}
    </div>
  );
}
