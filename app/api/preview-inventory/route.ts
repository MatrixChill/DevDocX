import { NextResponse } from "next/server";
import { LIBRARY_ITEMS } from "@/lib/library";
import { CAPTURES, CAPTURE_STATS, captureFor } from "@/lib/preview-captures";

/**
 * Read-only preview coverage for `scripts/preview-inventory.mjs`.
 *
 * It returns counts only: no item text, no user data, no secrets. The script
 * turns this into `docs/PREVIEW-INVENTORY.md`, so the report reflects the items
 * the app actually serves instead of a regex over source files.
 */
export const dynamic = "force-static";

type Bucket = Record<string, number>;

function bump(bucket: Bucket, key: string) {
  bucket[key] = (bucket[key] ?? 0) + 1;
}

export function GET() {
  const byPreview: Bucket = {};
  const byKind: Bucket = {};
  const byKindPreview: Record<string, Bucket> = {};
  const bySource: Bucket = {};
  const byArea: Bucket = {};

  for (const item of LIBRARY_ITEMS) {
    bump(byPreview, item.preview);
    bump(byKind, item.kind);
    byKindPreview[item.kind] ??= {};
    bump(byKindPreview[item.kind]!, item.preview);
    bump(bySource, item.sourceName);
    bump(byArea, item.area);
  }

  const references = LIBRARY_ITEMS.filter((item) => item.kind === "inspiration");
  const referencesWithCapture = references.filter((item) => captureFor(item.sourceUrl)).length;
  const captures = {
    ...CAPTURE_STATS,
    targets: CAPTURES.length,
    references: references.length,
    referencesWithCapture,
    referencesPending: references.length - referencesWithCapture,
  };

  const topSources = Object.entries(bySource)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([name, count]) => ({ name, count }));

  return NextResponse.json(
    {
      generatedAt: new Date().toISOString(),
      total: LIBRARY_ITEMS.length,
      byPreview,
      byKind,
      byKindPreview,
      byArea,
      captures,
      topSources,
    },
    { headers: { "cache-control": "public, max-age=0, s-maxage=3600" } },
  );
}
