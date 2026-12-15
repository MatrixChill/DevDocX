/**
 * Preview captures for the public open-source edition.
 *
 * Captures of third-party websites (public/previews) are not redistributed in
 * this edition. References keep their official link and show an identified
 * pending preview or a DevDocX illustration; no drawing is presented as a
 * screenshot of another product.
 */
export type CaptureStatus = "captured" | "blocked" | "failed";

export type CaptureEntry = {
  id: string;
  url: string;
  capturedAt: string;
  status: CaptureStatus;
  desktop: string | null;
  mobile: string | null;
  full?: string | null;
  pixelWidth?: number | null;
  pixelHeight?: number | null;
  dpr?: number | null;
  mobilePixelWidth?: number | null;
  mobilePixelHeight?: number | null;
  fullHeight?: number | null;
  fullDocumentHeight?: number | null;
  fullClamped?: boolean | null;
  title: string | null;
  finalUrl: string | null;
  width: number | null;
  height: number | null;
  mobileWidth: number | null;
  mobileHeight: number | null;
  bytes: number;
  note: string | null;
};

export const CAPTURES: CaptureEntry[] = [];
export const CAPTURE_GENERATED_AT = "public edition — third-party captures are not redistributed";

export function captureFor(_url?: string | null): CaptureEntry | null {
  return null;
}

export const CAPTURE_STATS = {
  total: 0,
  captured: 0,
  valid: 0,
  storedFiles: 0,
  mobile: 0,
  blocked: 0,
  failed: 0,
  generatedAt: CAPTURE_GENERATED_AT,
  highDensity: 0,
  fullPage: 0,
  fullPageClamped: 0,
  withoutPixelSize: 0,
};

export function captureSrc(src: string): string {
  return src;
}

export function captureLabel(entry: CaptureEntry, locale: "pt" | "en"): string {
  return locale === "en"
    ? `Authentic capture · ${entry.capturedAt}`
    : `Captura autêntica · ${entry.capturedAt}`;
}
