import { NextResponse } from "next/server";
import { z } from "zod";
import { buildPalette } from "@/lib/palette-search";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { API_MESSAGES, requestLocale } from "@/lib/api-locale";

const Schema = z.object({
  q: z.string().min(2).max(160),
  limit: z.coerce.number().int().min(1).max(8).optional(),
});

/**
 * The Command Palette's only search request. It runs the same intent parser,
 * API Hub filter and recovery used by `/explore`, so both surfaces cannot drift
 * apart on "free API no credit card" or an unknown word.
 */
export async function GET(request: Request) {
  const messages = API_MESSAGES[requestLocale(request)];
  const limited = rateLimit(`palette:${clientKey(request)}`, 120, 60_000);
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

  const locale = requestLocale(request);
  const result = buildPalette(parsed.data.q, locale, parsed.data.limit ?? 6);
  return NextResponse.json(result, {
    headers: { "cache-control": "public, max-age=30, stale-while-revalidate=120", vary: "x-ddx-locale" },
  });
}
