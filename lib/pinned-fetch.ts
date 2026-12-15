/**
 * HTTPS client that connects to an address the caller already validated.
 *
 * `fetch(url)` resolves the host again, so a DNS answer can change between the
 * guard check and the connection (DNS rebinding / TOCTOU). This module removes
 * that gap: the caller resolves the host once, checks every answer, and passes
 * the chosen address here. Node's `lookup` hook returns that address and never
 * consults DNS again.
 *
 * TLS is not relaxed. The connection keeps `rejectUnauthorized` at its default
 * (true), sends `servername` for SNI, and Node verifies the certificate against
 * the original hostname, not against the IP.
 *
 * Redirects are never followed: a 3xx answer is returned as an error, because a
 * redirect could leave the allow list.
 *
 * Division of responsibility: this module connects to the address it is given.
 * `resolvePublicHost` in `lib/playground-guard.ts` is what decides an address is
 * public, and the route calls it first. Keeping the two apart means the
 * transport can be tested against a loopback server without a test-only bypass.
 */
import { request as httpsRequest } from "node:https";
import type { IncomingMessage } from "node:http";
import type { LookupFunction } from "node:net";

export type PinnedFailure =
  | "not-https"
  | "blocked-address"
  | "timeout"
  | "too-large"
  | "redirect"
  | "unreachable";

export class PinnedRequestError extends Error {
  readonly code: PinnedFailure;

  constructor(code: PinnedFailure, message: string) {
    super(message);
    this.name = "PinnedRequestError";
    this.code = code;
  }
}

export type PinnedResponse = {
  status: number;
  contentType: string;
  body: string;
  bytes: number;
};

export type PinnedOptions = {
  timeoutMs: number;
  maxBytes: number;
  headers?: Record<string, string>;
};

/**
 * A `lookup` implementation that always returns the given address. Node calls
 * it instead of `dns.lookup`, which is the whole point of the module.
 */
export function pinnedLookup(address: string): LookupFunction {
  const family = address.includes(":") ? 6 : 4;
  const lookup = (
    _hostname: string,
    options: { all?: boolean },
    callback: (
      error: NodeJS.ErrnoException | null,
      address: string | Array<{ address: string; family: number }>,
      family?: number,
    ) => void,
  ): void => {
    if (options?.all) {
      callback(null, [{ address, family }]);
      return;
    }
    callback(null, address, family);
  };
  return lookup as unknown as LookupFunction;
}

/** Exported so the stream cap can be tested without a live TLS session. */
export function readCapped(
  response: IncomingMessage,
  maxBytes: number,
): Promise<{ body: string; bytes: number }> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    response.on("data", (chunk: Buffer) => {
      total += chunk.byteLength;
      if (total > maxBytes) {
        response.destroy();
        reject(new PinnedRequestError("too-large", `response exceeded ${maxBytes} bytes`));
        return;
      }
      chunks.push(chunk);
    });
    response.on("end", () => resolve({ body: Buffer.concat(chunks).toString("utf8"), bytes: total }));
    response.on("error", (error) => reject(new PinnedRequestError("unreachable", error.message)));
  });
}

/**
 * One GET to `url`, connected to `address`, with a timeout, a byte cap and no
 * redirect following. Every failure is a `PinnedRequestError` with a stable
 * code, so a route can map it to a status without inspecting messages.
 */
export async function requestPinned(
  url: URL,
  address: string,
  options: PinnedOptions,
): Promise<PinnedResponse> {
  if (url.protocol !== "https:") {
    throw new PinnedRequestError("not-https", "only https is allowed");
  }
  if (!address || !/^[0-9a-f.:]+$/i.test(address)) {
    throw new PinnedRequestError("blocked-address", "an IP address is required, not a hostname");
  }
  if (options.timeoutMs <= 0) {
    throw new PinnedRequestError("timeout", "timeout must be positive");
  }

  return new Promise<PinnedResponse>((resolve, reject) => {
    let settled = false;
    const finish = (error: PinnedRequestError | null, value?: PinnedResponse) => {
      if (settled) return;
      settled = true;
      if (error) reject(error);
      else if (value) resolve(value);
    };

    const request = httpsRequest(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port || 443,
        path: `${url.pathname}${url.search}`,
        method: "GET",
        // SNI and certificate validation stay tied to the hostname.
        servername: url.hostname,
        lookup: pinnedLookup(address),
        headers: {
          accept: "application/json",
          ...options.headers,
        },
        timeout: options.timeoutMs,
      },
      (response) => {
        const status = response.statusCode ?? 0;

        if (status >= 300 && status < 400) {
          response.resume();
          finish(new PinnedRequestError("redirect", `upstream answered ${status}`));
          return;
        }

        const declared = Number(response.headers["content-length"] ?? 0);
        if (Number.isFinite(declared) && declared > options.maxBytes) {
          response.resume();
          finish(new PinnedRequestError("too-large", `declared ${declared} bytes`));
          return;
        }

        readCapped(response, options.maxBytes).then(
          ({ body, bytes }) =>
            finish(null, {
              status,
              contentType: String(response.headers["content-type"] ?? ""),
              body,
              bytes,
            }),
          (error: PinnedRequestError) => finish(error),
        );
      },
    );

    request.on("timeout", () => {
      request.destroy(new PinnedRequestError("timeout", `no answer in ${options.timeoutMs} ms`));
    });

    request.on("error", (error) => {
      if (error instanceof PinnedRequestError) finish(error);
      else finish(new PinnedRequestError("unreachable", error.message));
    });

    request.end();
  });
}
