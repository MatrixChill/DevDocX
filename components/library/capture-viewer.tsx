"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ExternalLink, Expand, Maximize, Minimize, Monitor, Smartphone } from "lucide-react";
import { captureSrc, type CaptureEntry } from "@/lib/preview-captures";
import type { Locale } from "@/lib/i18n";

type Variant = "desktop" | "mobile" | "full";
type Zoom = "fit" | "zoom";

/**
 * Full-resolution viewer for an authentic capture.
 *
 * Presentation rules:
 * - the toolbar sits below the image, never on top of the page content;
 * - the image keeps its real ratio (16:10 desktop, 9:19.5 mobile);
 * - "original" opens the untouched file, so no CSS scale is mistaken for detail;
 * - fullscreen and 2x zoom are explicit controls, not hidden gestures.
 */
export function CaptureViewer({
  capture,
  name,
  locale,
}: {
  capture: CaptureEntry;
  name: string;
  locale: Locale;
}) {
  const en = locale === "en";
  const stage = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState<Variant>("desktop");
  const [zoom, setZoom] = useState<Zoom>("fit");
  const [fullscreen, setFullscreen] = useState(false);

  const src =
    variant === "mobile" && capture.mobile
      ? capture.mobile
      : variant === "full" && capture.full
        ? capture.full
        : capture.desktop;
  if (!src) return null;

  const width =
    variant === "mobile"
      ? capture.mobilePixelWidth ?? (capture.mobileWidth ?? 390) * 2
      : variant === "full"
        ? capture.width ?? 1440
        : capture.pixelWidth ?? (capture.width ?? 1440) * (capture.dpr ?? 1);
  const height =
    variant === "mobile"
      ? capture.mobilePixelHeight ?? (capture.mobileHeight ?? 844) * 2
      : variant === "full"
        ? capture.fullHeight ?? capture.height ?? 900
        : capture.pixelHeight ?? (capture.height ?? 900) * (capture.dpr ?? 1);

  // Older captures recorded no document height. A 3200 px image is then at the
  // capture limit, and the label must say so instead of implying a whole page.
  const clamped =
    variant === "full" &&
    (capture.fullClamped ??
      (capture.fullDocumentHeight
        ? capture.fullDocumentHeight > (capture.fullHeight ?? 0)
        : (capture.fullHeight ?? 0) >= 3200));

  async function toggleFullscreen() {
    const node = stage.current;
    if (!node) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setFullscreen(false);
      } else {
        await node.requestFullscreen();
        setFullscreen(true);
      }
    } catch {
      setFullscreen(false);
    }
  }

  return (
    <div className="capture-viewer">
      <div className="capture-viewer__stage" data-variant={variant} data-zoom={zoom} ref={stage}>
        <div className={`capture-viewer__canvas ${zoom === "zoom" ? "is-zoomed" : ""} ${variant === "full" ? "is-full" : ""}`}>
          <Image
            width={variant === "full" ? width : undefined}
            height={variant === "full" ? height : undefined}
            {...(variant === "full" ? {} : { fill: true })}
            src={captureSrc(src)}
            alt={
              en
                ? `Screenshot of ${name}, ${variant} view, captured ${capture.capturedAt}`
                : `Captura de ecrã de ${name}, vista ${variant === "mobile" ? "mobile" : variant === "full" ? "completa" : "desktop"}, obtida em ${capture.capturedAt}`
            }
            quality={90}
            sizes={
              // Fit view needs a 720 px dialog; fullscreen and 2x zoom need the
              // largest step, and the browser fetches it only when asked.
              fullscreen || zoom === "zoom" || variant === "mobile"
                ? "100vw"
                : "(max-width: 900px) calc(100vw - 40px), 720px"
            }
            className="capture-viewer__img"
            style={variant === "full" ? { width: "100%", height: "auto", position: "static" } : undefined}
            priority
          />
        </div>
      </div>

      <div className="capture-viewer__bar">
        <div className="capture-viewer__group" role="group" aria-label={en ? "Capture variant" : "Variante da captura"}>
          <button type="button" onClick={() => setVariant("desktop")} aria-pressed={variant === "desktop"}>
            <Monitor size={12} /> Desktop
          </button>
          {capture.mobile && (
            <button type="button" onClick={() => setVariant("mobile")} aria-pressed={variant === "mobile"}>
              <Smartphone size={12} /> Mobile
            </button>
          )}
          {capture.full && (
            <button type="button" onClick={() => setVariant("full")} aria-pressed={variant === "full"}>
              <Expand size={12} /> {en ? "Full page" : "Página completa"}
            </button>
          )}
        </div>

        <div className="capture-viewer__group">
          <button
            type="button"
            onClick={() => setZoom(zoom === "fit" ? "zoom" : "fit")}
            aria-pressed={zoom === "zoom"}
            title={en ? "Zoom to 2x; scroll to pan" : "Ampliar para 2x; desliza para percorrer"}
          >
            {zoom === "zoom" ? (en ? "1× fit" : "Ajustar") : "2×"}
          </button>
          <button type="button" onClick={toggleFullscreen} aria-pressed={fullscreen}>
            {fullscreen ? <Minimize size={12} /> : <Maximize size={12} />}
            {en ? "Fullscreen" : "Ecrã inteiro"}
          </button>
          <a href={src} target="_blank" rel="noreferrer noopener">
            {en ? "Original" : "Original"} <ExternalLink size={11} />
          </a>
        </div>
      </div>

      <p className="capture-viewer__meta">
        {en ? "Authentic capture" : "Captura autêntica"} · {capture.capturedAt} · {width}×{height} px ·{" "}
        {Math.max(1, Math.round((capture.bytes ?? 0) / 1024))} KB ·{" "}
        <a href={capture.finalUrl ?? capture.url} target="_blank" rel="noreferrer noopener">
          {en ? "source" : "fonte"}
        </a>
      </p>

      {variant === "full" && clamped && (
        <p className="capture-viewer__limit" role="note">
          {capture.fullDocumentHeight
            ? en
              ? `This full-page image stops at ${height} px. The page is ${capture.fullDocumentHeight} px tall, so the end is not in the image.`
              : `Esta imagem de página completa termina aos ${height} px. A página tem ${capture.fullDocumentHeight} px, por isso o fim não está na imagem.`
            : en
              ? `This image stops at ${height} px, the capture limit. The total page height was not recorded.`
              : `Esta imagem termina aos ${height} px, o limite de captura. A altura total da página não foi registada.`}
        </p>
      )}
    </div>
  );
}
