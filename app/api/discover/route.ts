import { NextResponse } from "next/server";
import { z } from "zod";
import { discoverContent } from "@/lib/discover";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { API_MESSAGES, requestLocale } from "@/lib/api-locale";

const Schema = z.object({
  q: z.string().min(2).max(160),
  limit: z.coerce.number().int().min(1).max(8).optional(),
});

export async function GET(request: Request) {
  const messages = API_MESSAGES[requestLocale(request)];
  const limited = rateLimit(`discover:${clientKey(request)}`, 120, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: messages.tooMany },
      { status: 429, headers: { "retry-after": String(Math.ceil((limited.resetAt - Date.now()) / 1000)) } },
    );
  }

  const url = new URL(request.url);
  const parsed = Schema.safeParse({
    q: url.searchParams.get("q") ?? undefined,
    limit: url.searchParams.get("limit") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: messages.invalid }, { status: 400 });
  }

  const groups = discoverContent(parsed.data.q, parsed.data.limit ?? 4, requestLocale(request));
  return NextResponse.json(
    { groups, query: parsed.data.q },
    { headers: { "cache-control": "public, max-age=30, stale-while-revalidate=120" } },
  );
}
