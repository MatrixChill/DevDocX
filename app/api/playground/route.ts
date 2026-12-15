import { NextResponse } from "next/server";
import { z } from "zod";
import { API_MESSAGES, requestLocale } from "@/lib/api-locale";
import {
  PLAYGROUND_MAX_BYTES,
  PLAYGROUND_RATE_LIMIT,
  PLAYGROUND_TIMEOUT_MS,
  buildPlaygroundRequest,
} from "@/lib/api-playground";
import { rateLimit, clientKey, pruneBuckets } from "@/lib/rate-limit";
import { bodyExceedsLimit, isSameOriginRequest, readBodyCapped } from "@/lib/request-guard";
import { resolvePublicHost } from "@/lib/playground-guard";
import { PinnedRequestError, requestPinned } from "@/lib/pinned-fetch";

/**
 * Read-only playground request.
 *
 * Safety properties, all testable:
 * - the body carries an endpoint id and values, never a URL;
 * - the built URL must stay on an allow-listed host over https;
 * - cross-site posts and oversized bodies are rejected before fetching;
 * - the upstream call connects to the address that was validated, not to a
 *   fresh DNS answer (`lib/pinned-fetch.ts`), with TLS and SNI intact;
 * - the call has a timeout, a byte cap, no cookies and no redirects;
 * - only a JSON response is returned, and nothing is cached.
 *
 * `PLAYGROUND_NETWORK=off` turns every outbound call off and keeps the page,
 * its documentation and its examples working.
 */
const BodySchema = z.object({
  endpoint: z.string().max(60),
  params: z.record(z.string(), z.union([z.string().max(120), z.number()])).default({}),
});

const MAX_BODY_BYTES = 4 * 1024;

export async function POST(request: Request) {
  const messages = API_MESSAGES[requestLocale(request)];

  if (!isSameOriginRequest(request) || bodyExceedsLimit(request, MAX_BODY_BYTES)) {
    return NextResponse.json({ error: messages.invalid }, { status: 403 });
  }

  pruneBuckets();
  const limited = rateLimit(`playground:${clientKey(request)}`, PLAYGROUND_RATE_LIMIT, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: messages.tooMany },
      { status: 429, headers: { "retry-after": String(Math.ceil((limited.resetAt - Date.now()) / 1000)) } },
    );
  }

  const rawBody = await readBodyCapped(request, MAX_BODY_BYTES);
  if (!rawBody.ok) {
    return NextResponse.json(
      { error: messages.invalid },
      { status: rawBody.reason === "too_large" ? 413 : 400 },
    );
  }
  let body: unknown;
  try {
    body = JSON.parse(rawBody.text);
  } catch {
    return NextResponse.json({ error: messages.invalid }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: messages.invalid }, { status: 400 });
  }

  const built = buildPlaygroundRequest(parsed.data.endpoint, parsed.data.params);
  if (!built.ok) {
    return NextResponse.json(
      { error: messages.invalid, reason: built.error, fields: built.fields },
      { status: built.error === "unknown-endpoint" ? 404 : 400 },
    );
  }

  if (process.env.PLAYGROUND_NETWORK === "off") {
    return NextResponse.json({ error: "network-disabled" }, { status: 503 });
  }

  // The allow list fixes the host, but DNS can still point inside. Resolve it
  // here, after validation, and connect to these exact addresses below.
  const target = new URL(built.url);
  const resolved = await resolvePublicHost(target.hostname);
  if (!resolved.ok) {
    return NextResponse.json({ error: "blocked-target", reason: resolved.reason }, { status: 403 });
  }

  const started = Date.now();
  let upstream: Awaited<ReturnType<typeof requestPinned>> | null = null;
  let failure: PinnedRequestError | null = null;

  for (const address of resolved.addresses.slice(0, 3)) {
    try {
      upstream = await requestPinned(target, address, {
        timeoutMs: PLAYGROUND_TIMEOUT_MS,
        maxBytes: PLAYGROUND_MAX_BYTES,
        headers: { "user-agent": "DevDocX-Playground/0.50 (+https://devdocx.local; read-only educational client)" },
      });
      break;
    } catch (error) {
      const pinned = error instanceof PinnedRequestError ? error : new PinnedRequestError("unreachable", "unknown failure");
      failure = pinned;
      // A timeout, a redirect or an oversized answer will not improve with
      // another address; only a connection failure is worth retrying.
      if (pinned.code !== "unreachable") break;
    }
  }

  if (!upstream) {
    const code = failure?.code ?? "unreachable";
    if (code === "timeout") {
      return NextResponse.json({ error: "upstream-timeout", ms: Date.now() - started }, { status: 504 });
    }
    if (code === "too-large") {
      return NextResponse.json({ error: "upstream-too-large" }, { status: 502 });
    }
    if (code === "redirect") {
      return NextResponse.json({ error: "upstream-redirect" }, { status: 502 });
    }
    return NextResponse.json({ error: "upstream-unreachable", ms: Date.now() - started }, { status: 504 });
  }

  if (!upstream.contentType.toLowerCase().includes("json")) {
    return NextResponse.json({ error: "upstream-not-json" }, { status: 502 });
  }

  let json: unknown = null;
  try {
    json = JSON.parse(upstream.body);
  } catch {
    return NextResponse.json({ error: "upstream-not-json" }, { status: 502 });
  }

  return NextResponse.json(
    {
      status: upstream.status,
      ms: Date.now() - started,
      bytes: upstream.bytes,
      endpoint: built.endpoint.id,
      url: built.url,
      body: json,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
