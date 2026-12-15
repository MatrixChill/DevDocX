import clsx from "clsx";
import { brandForResource } from "@/lib/brand";

/**
 * Identifies a catalogue entry by its locally stored official mark when one
 * exists, otherwise by a stable monogram. Never invents a logo: a name that has
 * no mark in the generated registry is visibly a fallback. Marks identify the
 * product only; this is not an endorsement claim.
 */
export function ResourceMark({
  slug,
  name,
  aliases,
  size = 34,
  className,
  priority = false,
}: {
  slug: string;
  name: string;
  aliases?: string[];
  size?: number;
  className?: string;
  /** Load immediately for above-the-fold marks (resource hero, quick preview). */
  priority?: boolean;
}) {
  const brand = brandForResource({ name, aliases });
  const initials = name
    .replace(/[^\p{L}\p{N} ]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  // Wordmarks need more of the plate than square symbols to stay legible at 24–38 px.
  const wordmark = brand?.key === "netlify" || brand?.key === "matterjs";
  const inner = Math.round(size * (wordmark ? 0.9 : brand?.source === "logos" ? 0.68 : 0.6));

  return (
    <span
      className={clsx("resource-mark", brand && "resource-mark--brand", className)}
      style={{ width: size, height: size }}
      data-brand={brand?.key}
      aria-hidden="true"
    >
      {brand ? (
        // eslint-disable-next-line @next/next/no-img-element -- trusted local brand SVG; the optimizer only accepts raster sources
        <img
          src={brand.src}
          alt=""
          width={inner}
          loading={priority || size >= 56 ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          data-tone={brand.tone}
          className="resource-mark__img"
          // Keep the SVG's own aspect ratio. A wordmark is never stretched into
          // the square plate; it is contained and stays readable.
          style={{ width: inner, maxWidth: "100%", height: "auto", maxHeight: inner }}
        />
      ) : (
        <span className="resource-mark__initials" style={{ fontSize: Math.max(10, Math.round(size * 0.34)) }}>
          {initials || "DX"}
        </span>
      )}
    </span>
  );
}
