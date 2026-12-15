"use client";

import { LazyDemo } from "@/components/design/lazy-demo";
import { CaptureFrame, type CaptureLayout } from "@/components/library/capture-frame";
import type { Locale } from "@/lib/i18n";
import type { LibraryItem } from "@/lib/library";
import { captureFor } from "@/lib/preview-captures";

/**
 * A card is a preview, not a label. Each kind gets the presentation its content
 * deserves, built locally with CSS:
 *
 * - interactive components and effects run the real demo;
 * - website references get a composition study, clearly labelled as ours;
 * - fonts, palettes, icons, textures, audio and 3D models get a specimen;
 * - tools without a demo get a small interface sketch for their category.
 *
 * Nothing here claims to be a screenshot of the original product.
 */
export function LibraryCardMedia({
  item,
  locale,
  expanded = false,
  layout = "grid",
}: {
  item: LibraryItem;
  locale: Locale;
  /** True in Quick Look: captures open in the full viewer. */
  expanded?: boolean;
  /** The gallery view the image is drawn in; it decides the `sizes` value. */
  layout?: CaptureLayout;
}) {
  const en = locale === "en";
  if (item.demo) {
    return (
      <div className="library-card__live">
        <LazyDemo kind={item.demo} />
        <span className="library-card__study-note">{en ? "Our own live demo" : "Demonstração própria"}</span>
      </div>
    );
  }

  const capture = captureFor(item.sourceUrl);
  if (capture) {
    return (
      <CaptureFrame
        capture={capture}
        name={item.name}
        locale={locale}
        compact={!expanded}
        expanded={expanded}
        layout={layout}
      />
    );
  }

  // No authentic capture exists for this entry yet. The drawing stays, but the
  // label says pending preview instead of implying that it is a screenshot.
  const note = en ? "Illustrative · preview pending" : "Ilustrativo · preview pendente";

  if (item.kind === "inspiration") {
    const mobile = item.tags.some((tag) => ["mobile", "mobile-app", "ios", "android"].includes(tag));
    return (
      <div className={`library-study library-study--reference ${mobile ? "is-mobile" : ""}`} aria-hidden="true">
        <StudyReference item={item} />
        <span className="library-card__study-note">{note}</span>
      </div>
    );
  }

  if (item.kind === "video") {
    return (
      <div className="library-study library-study--video" aria-hidden="true">
        <span className="study-video__chrome">
          <i />
          <i />
          <i />
          <em>{item.sourceName}</em>
        </span>
        <span className="study-video__stage">
          <span className="study-video__play" />
          <span className="study-video__caption">{item.name}</span>
        </span>
        <span className="study-video__timeline">
          <i />
        </span>
        <span className="library-card__study-note">{note}</span>
      </div>
    );
  }

  if (item.kind === "asset3d") {
    return (
      <div className="library-study library-study--asset" data-asset={assetFamily(item.subcategory)} aria-hidden="true">
        <AssetSpecimen item={item} />
        <span className="library-card__study-note">{note}</span>
      </div>
    );
  }

  if (item.kind === "effect") {
    return (
      <div className="library-study library-study--effect" data-family={effectFamily(item)} aria-hidden="true">
        <span className="study-effect__orb" />
        <span className="study-effect__grid" />
        <span className="study-effect__label">{item.name}</span>
        <span className="library-card__study-note">{note}</span>
      </div>
    );
  }

  return (
    <div className="library-study library-study--component" data-shape={componentShape(item.subcategory)} aria-hidden="true">
      <ComponentSketch name={item.name} source={item.sourceName} />
      <span className="library-card__study-note">{note}</span>
    </div>
  );
}

/* --------------------------------------------------------------- references */

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0] ?? url;
  }
}

function StudyReference({ item }: { item: LibraryItem }) {
  return (
    <>
      <span className="study-site__bar">
        <i />
        <i />
        <i />
        <em>{host(item.sourceUrl)}</em>
      </span>
      <span className="study-site__body">
        <span className="study-site__nav">
          <b>{item.name}</b>
          <i />
          <i />
          <i />
        </span>
        <span className="study-site__hero">
          <strong>{item.name}</strong>
          <i />
          <i />
          <em />
        </span>
        <span className="study-site__blocks">
          <i />
          <i />
          <i />
        </span>
      </span>
    </>
  );
}

/* ------------------------------------------------------------------- assets */

function assetFamily(subcategory: string) {
  const key = subcategory.toLowerCase();
  if (["fonts", "font", "typography"].includes(key)) return "font";
  if (["palettes", "palette", "colors", "colours"].includes(key)) return "palette";
  if (["icons", "icon"].includes(key)) return "icons";
  if (["gradients", "gradient", "textures", "texture"].includes(key)) return "texture";
  if (["audio", "sound", "sfx"].includes(key)) return "audio";
  if (["models", "materials", "hdri"].includes(key)) return "model";
  return "frame";
}

function hash(value: string) {
  let total = 7;
  for (let index = 0; index < value.length; index += 1) total = (total * 31 + value.charCodeAt(index)) % 9973;
  return total;
}

function AssetSpecimen({ item }: { item: LibraryItem }) {
  const family = assetFamily(item.subcategory);
  if (family === "font") {
    return (
      <span className="study-asset__font">
        <b>Aa</b>
        <span>{item.name}</span>
        <em>Hamburgefonstiv 0123</em>
      </span>
    );
  }
  if (family === "palette") {
    const base = hash(item.id) % 360;
    return (
      <span className="study-asset__palette">
        {[0, 1, 2, 3, 4].map((step) => (
          <i key={step} style={{ background: `oklch(${42 + step * 11}% 0.13 ${(base + step * 24) % 360})` }} />
        ))}
      </span>
    );
  }
  if (family === "icons") {
    return (
      <span className="study-asset__icons">
        {["✦", "◈", "◇", "◎", "▣", "✳"].map((glyph) => (
          <i key={glyph}>{glyph}</i>
        ))}
      </span>
    );
  }
  if (family === "texture") {
    return <span className="study-asset__texture" data-seed={hash(item.id) % 3} />;
  }
  if (family === "audio") {
    return (
      <span className="study-asset__audio">
        {Array.from({ length: 16 }, (_, index) => (
          <i key={index} style={{ height: `${18 + (hash(item.id + index) % 70)}%` }} />
        ))}
      </span>
    );
  }
  if (family === "model") {
    return (
      <span className="study-asset__model">
        <i className="face top" />
        <i className="face left" />
        <i className="face right" />
      </span>
    );
  }
  return (
    <span className="study-asset__frame">
      <i />
      <i />
      <i />
      <b>{item.name}</b>
    </span>
  );
}

/* ------------------------------------------------------------------ effects */

function effectFamily(item: LibraryItem) {
  const text = `${item.subcategory} ${item.tags.join(" ")}`.toLowerCase();
  if (text.includes("particle")) return "particles";
  if (text.includes("type") || text.includes("text")) return "type";
  if (text.includes("glass") || text.includes("refract")) return "glass";
  if (text.includes("shader") || text.includes("noise")) return "shader";
  if (text.includes("motion") || text.includes("scroll") || text.includes("transition")) return "motion";
  return "light";
}

/* --------------------------------------------------------------- components */

function componentShape(subcategory: string) {
  const key = subcategory.toLowerCase();
  if (key.includes("form") || key.includes("input")) return "form";
  if (key.includes("overlay") || key.includes("modal") || key.includes("dialog")) return "overlay";
  if (key.includes("nav") || key.includes("menu") || key.includes("sidebar")) return "nav";
  if (key.includes("data") || key.includes("table") || key.includes("chart")) return "data";
  if (key.includes("feedback") || key.includes("loader") || key.includes("toast")) return "feedback";
  if (key.includes("layout") || key.includes("grid") || key.includes("card")) return "layout";
  return "block";
}

function ComponentSketch({ name, source }: { name: string; source: string }) {
  return (
    <span className="study-ui">
      <span className="study-ui__chrome">
        <i />
        <i />
        <i />
      </span>
      <span className="study-ui__canvas">
        <span className="study-ui__a" />
        <span className="study-ui__b" />
        <span className="study-ui__c" />
        <span className="study-ui__label">{name}</span>
      </span>
      <span className="study-ui__foot">{source}</span>
    </span>
  );
}
