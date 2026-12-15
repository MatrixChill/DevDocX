import { NextResponse } from "next/server";
import { z } from "zod";
import { LIBRARY_BY_ID, LIBRARY_ITEMS, searchLibrary, type LibraryKind } from "@/lib/library";
import { rateLimit, clientKey } from "@/lib/rate-limit";
import { API_MESSAGES, requestLocale } from "@/lib/api-locale";

const QuerySchema = z.object({
  q: z.string().max(160).optional(),
  kind: z.string().max(40).optional(),
  ids: z.string().max(4000).optional(),
  limit: z.coerce.number().int().min(1).max(60).optional(),
});

export async function GET(request: Request) {
  const locale = requestLocale(request);
  const messages = API_MESSAGES[locale];
  const limited = rateLimit(`library:${clientKey(request)}`, 120, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: messages.tooManyShort }, { status: 429 });
  }

  const url = new URL(request.url);
  const parsed = QuerySchema.safeParse({
    q: url.searchParams.get("q") ?? undefined,
    kind: url.searchParams.get("kind") ?? undefined,
    ids: url.searchParams.get("ids") ?? undefined,
    limit: url.searchParams.get("limit") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: messages.invalid }, { status: 400 });
  }

  const { q, kind, ids, limit = 24 } = parsed.data;

  if (ids) {
    const requested = ids
      .split(",")
      .map((id) => id.trim())
      .filter((id) => id.length > 0 && id.length < 120)
      .slice(0, 60);
    const items = requested
      .map((id) => LIBRARY_BY_ID.get(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((item) => ({
        id: item.id,
        kind: item.kind,
        name: item.name,
        sourceName: item.sourceName,
        description: locale === "en" ? item.descriptionEn ?? item.descriptionPt : item.descriptionPt,
        license: item.license,
        preview: item.preview,
        href: item.href,
      }));
    return NextResponse.json({ items }, { headers: { "cache-control": "public, max-age=60" } });
  }

  const pool = kind && ["component", "effect", "video", "inspiration", "asset3d"].includes(kind)
    ? LIBRARY_ITEMS.filter((item) => item.kind === (kind as LibraryKind))
    : LIBRARY_ITEMS;
  const items = (q ? searchLibrary(q, pool) : pool).slice(0, limit).map((item) => ({
    id: item.id,
    kind: item.kind,
    name: item.name,
    sourceName: item.sourceName,
    description: item.descriptionPt,
    descriptionEn: item.descriptionEn ?? null,
    license: item.license,
    pricing: item.pricing,
    preview: item.preview,
    href: item.href,
  }));

  return NextResponse.json(
    { items, total: items.length, query: q ?? "" },
    { headers: { "cache-control": "public, max-age=30, stale-while-revalidate=120" } },
  );
}
