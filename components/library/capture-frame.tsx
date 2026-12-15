"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { captureSrc, type CaptureEntry } from "@/lib/preview-captures";
import type { Locale } from "@/lib/i18n";
import { CaptureViewer } from "@/components/library/capture-viewer";

/**
 * An authentic capture in a card or on a record page.
 *
 * The card variant is only the image: provenance and dimensions belong below
 * the preview, in the card footer or in the viewer, not on top of the website.
 * The expanded variant is the full viewer with variants and zoom.
 */
export type CaptureLayout = "grid" | "compact" | "list";

/**
 * `sizes` must describe the real box, not the viewport.
 *
 * Measured at 1440: an inspiration card spans two 272 px columns and is 603 px
 * wide; on a 390 px phone it is one of two columns, about 171 px. The old value
 * capped every desktop card at 640 and told a phone the card was 100vw, so a
 * 2x phone fetched 828 px for a 177 px box while a 2x desktop stayed at 640.
 */
function sizesFor(layout: CaptureLayout, mobile: boolean): string {
  if (layout === "list") return "190px";
  if (layout === "compact") return "(max-width: 640px) calc(50vw - 24px), 250px";
  if (mobile) return "calc(50vw - 24px)";
  // Measured box widths: 705 px at 768 (the card spans the full row), 565 px
  // at 1024, 603 px at 1440.
  return "(max-width: 900px) calc(100vw - 40px), (max-width: 1100px) 62vw, 603px";
}

export function CaptureFrame({
  capture,
  name,
  locale,
  compact = false,
  expanded = false,
  layout = "grid",
}: {
  capture: CaptureEntry;
  name: string;
  locale: Locale;
  compact?: boolean;
  expanded?: boolean;
  layout?: CaptureLayout;
}) {
  if (expanded && !compact) {
    return <CaptureViewer capture={capture} name={name} locale={locale} />;
  }

  return <CaptureImage capture={capture} name={name} locale={locale} compact={compact} layout={layout} />;
}

/**
 * A phone must not receive a cropped desktop screenshot when a real mobile
 * capture exists. The choice is made after mount, so server HTML stays stable.
 */
function CaptureImage({
  capture,
  name,
  locale,
  compact,
  layout,
}: {
  capture: CaptureEntry;
  name: string;
  locale: Locale;
  compact: boolean;
  layout: CaptureLayout;
}) {
  const en = locale === "en";
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const useMobile = narrow && Boolean(capture.mobile);
  const src = useMobile ? capture.mobile : capture.desktop;
  if (!src) return null;

  const width = useMobile
    ? capture.mobilePixelWidth ?? (capture.mobileWidth ?? 390) * 2
    : capture.pixelWidth ?? (capture.width ?? 1440) * (capture.dpr ?? 1);
  const height = useMobile
    ? capture.mobilePixelHeight ?? (capture.mobileHeight ?? 844) * 2
    : capture.pixelHeight ?? (capture.height ?? 900) * (capture.dpr ?? 1);

  return (
    <figure className={`library-capture${compact ? " is-compact" : ""}${useMobile ? " is-mobile" : ""}`}>
      <div className="library-capture__frame">
        <Image
          src={captureSrc(src)}
          alt={
            en
              ? `Screenshot of ${name} captured ${capture.capturedAt}`
              : `Captura de ecrã de ${name}, obtida em ${capture.capturedAt}`
          }
          fill
          quality={90}
          sizes={sizesFor(layout, useMobile)}
          priority={!compact}
          className="library-capture__img"
        />
      </div>
      {!compact && (
        <figcaption className="library-capture__caption">
          <span>
            {en ? "Authentic capture" : "Captura autêntica"} · {capture.capturedAt} · {width}×{height} px
            {capture.dpr && capture.dpr > 1 ? ` · ${capture.dpr}×` : ""}
          </span>
          <a href={capture.finalUrl ?? capture.url} target="_blank" rel="noreferrer noopener">
            {en ? "Source" : "Fonte"}
          </a>
        </figcaption>
      )}
    </figure>
  );
}
