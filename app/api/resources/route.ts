import { NextResponse } from "next/server";
import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import { toPublic } from "@/lib/public";
import { rateLimit, clientKey } from "@/lib/rate-limit";
import { API_MESSAGES, requestLocale } from "@/lib/api-locale";

/**
 * Batch lookup by slug, used by client-side features (favorites, compare) that
 * must not embed the whole catalog in the client bundle.
 */
export async function GET(request: Request) {
  const messages = API_MESSAGES[requestLocale(request)];
  const limited = rateLimit(`resources:${clientKey(request)}`, 120, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: messages.tooManyShort }, { status: 429 });
  }

  const url = new URL(request.url);
  const raw = url.searchParams.getAll("slug").join(",");
  const slugs = raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length < 90)
    .slice(0, 30);

  if (slugs.length === 0) {
    return NextResponse.json({ items: [] });
  }

  const items = slugs
    .map((slug) => RESOURCE_BY_SLUG.get(slug))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .map(toPublic);

  return NextResponse.json(
    { items },
    { headers: { "cache-control": "public, max-age=60, stale-while-revalidate=300" } },
  );
}
