/**
 * Request guards for the paid, stateful endpoints.
 *
 * These are deliberately small and testable: a route that spends an API key must
 * reject a cross-site form post and an oversized body before it does any work.
 * They are not a substitute for a shared rate limiter at the edge.
 */

export const MAX_CHAT_BODY_BYTES = 64 * 1024;

/** Browsers send Origin on cross-site POSTs; compare it with the effective host. */
export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    // No Origin: allow ordinary same-origin GETs and non-browser clients, but
    // never a request the browser itself marked as cross-site.
    return request.headers.get("sec-fetch-site") !== "cross-site";
  }
  if (origin === "null") return false;
  try {
    const originHost = new URL(origin).host;
    // Like the rate-limit key, forwarding headers are client input unless a
    // declared proxy overwrites them. Trusting x-forwarded-host by default let
    // a caller make the check agree with its own Origin header.
    const forwardedHost =
      process.env.TRUST_PROXY === "1"
        ? request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
        : undefined;
    const requestHost = forwardedHost || request.headers.get("host") || "";
    return originHost.length > 0 && originHost === requestHost;
  } catch {
    return false;
  }
}

/** Reject on the declared length before reading a body that is already too big. */
export function bodyExceedsLimit(request: Request, maxBytes = MAX_CHAT_BODY_BYTES): boolean {
  const raw = request.headers.get("content-length");
  if (!raw) return false;
  const length = Number(raw);
  return Number.isFinite(length) && length > maxBytes;
}

/**
 * Read a request body with a hard byte cap, even when Content-Length is absent
 * (chunked transfer). A declared length over the cap is refused before any byte
 * is read; a stream that crosses the cap is cancelled at that point.
 */
export async function readBodyCapped(
  request: Request,
  maxBytes = MAX_CHAT_BODY_BYTES,
): Promise<{ ok: true; text: string } | { ok: false; reason: "too_large" | "invalid" }> {
  if (bodyExceedsLimit(request, maxBytes)) return { ok: false, reason: "too_large" };
  if (!request.body) return { ok: true, text: "" };
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return { ok: false, reason: "too_large" };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, reason: "invalid" };
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, text: new TextDecoder().decode(merged) };
}
