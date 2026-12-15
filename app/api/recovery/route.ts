import { NextResponse } from "next/server";
import { z } from "zod";
import { recoverSearch } from "@/lib/search-recovery";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { API_MESSAGES, requestLocale } from "@/lib/api-locale";

const Schema = z.object({
  q: z.string().min(2).max(160),
});

/**
 * The Command Palette imports no catalogue data. Its empty-result recovery is
 * computed here so the shell chunk stays small instead of bundling every
 * library, effect and prompt into every page.
 */
export async function GET(request: Request) {
  const messages = API_MESSAGES[requestLocale(request)];
  const limited = rateLimit(`recovery:${clientKey(request)}`, 120, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: messages.tooMany },
      { status: 429, headers: { "retry-after": String(Math.ceil((limited.resetAt - Date.now()) / 1000)) } },
    );
  }

  const url = new URL(request.url);
  const parsed = Schema.safeParse({ q: url.searchParams.get("q") ?? undefined });
  if (!parsed.success) {
    return NextResponse.json({ error: messages.invalid }, { status: 400 });
  }

  const locale = requestLocale(request);
  const query = parsed.data.q.trim();
  const groups = recoverSearch(query, locale).groups.slice(0, 2).map((group) => ({
    title: group.title[locale],
    rows: group.items.slice(0, 3).map((row) => ({
      href: row.href,
      label: row.label,
      hint: `${row.hint} · ${locale === "en" ? "suggested path" : "caminho sugerido"}`,
      kind: row.kind,
    })),
  }));

  return NextResponse.json(
    { groups, query },
    { headers: { "cache-control": "public, max-age=60, stale-while-revalidate=300", vary: "x-ddx-locale" } },
  );
}
