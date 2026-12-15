import { NextResponse } from "next/server";
import { z } from "zod";
import { searchResources, EMPTY_QUERY } from "@/lib/search";
import { retrieveForQuestion } from "@/lib/ai/retrieval";
import { toPublic } from "@/lib/public";
import { rateLimit, clientKey } from "@/lib/rate-limit";
import { API_MESSAGES, requestLocale } from "@/lib/api-locale";

const QuerySchema = z.object({
  q: z.string().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(40).optional(),
  category: z.string().max(80).optional(),
  group: z.string().max(40).optional(),
});

export async function GET(request: Request) {
  const messages = API_MESSAGES[requestLocale(request)];
  const limited = rateLimit(`search:${clientKey(request)}`, 120, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: messages.tooMany },
      { status: 429, headers: { "retry-after": String(Math.ceil((limited.resetAt - Date.now()) / 1000)) } },
    );
  }

  const url = new URL(request.url);
  const parsed = QuerySchema.safeParse({
    q: url.searchParams.get("q") ?? undefined,
    limit: url.searchParams.get("limit") ?? undefined,
    category: url.searchParams.get("category") ?? undefined,
    group: url.searchParams.get("group") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: messages.invalid }, { status: 400 });
  }

  const { q, limit = 8, category, group } = parsed.data;

  // The assistant sends a whole sentence. Every-token matching would score it
  // zero, so it asks for question mode and gets the looser, ranked retrieval.
  if (url.searchParams.get("mode") === "question" && q) {
    const items = retrieveForQuestion(q, { limit });
    return NextResponse.json(
      { items: items.map(toPublic), total: items.length, query: q },
      { headers: { "cache-control": "public, max-age=30, stale-while-revalidate=120" } },
    );
  }

  const query = {
    ...EMPTY_QUERY,
    q: q ?? "",
    category,
    group,
    perPage: limit,
  };

  const result = searchResources(query);
  return NextResponse.json(
    {
      items: result.items.map(toPublic),
      total: result.total,
      query: q ?? "",
    },
    { headers: { "cache-control": "public, max-age=30, stale-while-revalidate=120" } },
  );
}
