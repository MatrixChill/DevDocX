import { NextResponse } from "next/server";
import { z } from "zod";
import { searchUniversal, universalForRefs } from "@/lib/universal-index";
import { universalPicks } from "@/lib/ai/universal-context";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { API_MESSAGES, requestLocale } from "@/lib/api-locale";

const Schema = z.object({
  q: z.string().max(300).optional(),
  refs: z.string().max(4000).optional(),
  limit: z.coerce.number().int().min(1).max(24).optional(),
  mode: z.enum(["name", "question"]).optional(),
});

export async function GET(request: Request) {
  const messages = API_MESSAGES[requestLocale(request)];
  const limited = rateLimit(`universal:${clientKey(request)}`, 120, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: messages.tooManyShort }, { status: 429 });
  }

  const url = new URL(request.url);
  const parsed = Schema.safeParse({
    q: url.searchParams.get("q") ?? undefined,
    refs: url.searchParams.get("refs") ?? undefined,
    limit: url.searchParams.get("limit") ?? undefined,
    mode: url.searchParams.get("mode") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: messages.invalid }, { status: 400 });
  }

  const { q, refs, limit = 12, mode = "name" } = parsed.data;
  const items = refs
    ? universalForRefs(refs.split(",").map((ref) => ref.trim()).filter(Boolean).slice(0, 60))
    : mode === "question"
      ? universalPicks(q ?? "", limit)
      : searchUniversal(q ?? "", limit);

  return NextResponse.json(
    { items, total: items.length },
    { headers: { "cache-control": "public, max-age=60, stale-while-revalidate=300" } },
  );
}
