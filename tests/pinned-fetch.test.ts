import { createServer as createHttpsServer } from "node:https";
import { createServer as createNetServer } from "node:net";
import { readFileSync, existsSync } from "node:fs";
import { EventEmitter } from "node:events";
import type { AddressInfo } from "node:net";
import type { IncomingMessage } from "node:http";
import { describe, expect, it } from "vitest";
import { PinnedRequestError, pinnedLookup, readCapped, requestPinned } from "@/lib/pinned-fetch";
import { isPublicAddress, resolvePublicHost } from "@/lib/playground-guard";

/** The pinned lookup is the whole guarantee, so it is tested on its own. */
describe("pinned lookup", () => {
  it("returns the address it was given, never a DNS answer", () => {
    const lookup = pinnedLookup("203.0.113.7") as unknown as (
      hostname: string,
      options: { all?: boolean },
      callback: (error: null, address: string | { address: string; family: number }[], family?: number) => void,
    ) => void;

    let single: { address?: unknown; family?: unknown } = {};
    lookup("api.open-meteo.com", {}, (error, address, family) => {
      single = { address, family };
      expect(error).toBeNull();
    });
    expect(single).toEqual({ address: "203.0.113.7", family: 4 });

    let all: unknown = null;
    lookup("api.open-meteo.com", { all: true }, (error, address) => {
      expect(error).toBeNull();
      all = address;
    });
    expect(all).toEqual([{ address: "203.0.113.7", family: 4 }]);
  });

  it("reports IPv6 as family 6", () => {
    const lookup = pinnedLookup("2606:4700:4700::1111") as unknown as (
      hostname: string,
      options: { all?: boolean },
      callback: (error: null, address: string, family?: number) => void,
    ) => void;
    let family: number | undefined;
    lookup("example.test", {}, (_error, _address, value) => {
      family = value;
    });
    expect(family).toBe(6);
  });
});

describe("the guard decides what is public", () => {
  it("refuses a loopback or private answer before the transport is called", async () => {
    const loopback = await resolvePublicHost("localhost", async () => [{ address: "127.0.0.1", family: 4 }]);
    expect(loopback).toEqual({ ok: false, reason: "private-address" });
    expect(isPublicAddress("127.0.0.1")).toBe(false);
    expect(isPublicAddress("10.0.0.5")).toBe(false);
    expect(isPublicAddress("169.254.169.254")).toBe(false);
    expect(isPublicAddress("::1")).toBe(false);
    expect(isPublicAddress("1.1.1.1")).toBe(true);
  });
});

describe("pinned request", () => {
  it("refuses a non-https URL before opening a socket", async () => {
    await expect(
      requestPinned(new URL("http://example.com/"), "1.1.1.1", { timeoutMs: 1000, maxBytes: 1000 }),
    ).rejects.toMatchObject({ code: "not-https" });
  });

  it("refuses a hostname where an address is required", async () => {
    await expect(
      requestPinned(new URL("https://example.com/"), "example.com", { timeoutMs: 1000, maxBytes: 1000 }),
    ).rejects.toMatchObject({ code: "blocked-address" });
  });

  it("connects to the pinned address and keeps certificate verification on", async () => {
    // The hostname cannot resolve. If the client used DNS, the error would be
    // ENOTFOUND before any TCP connection. The self-signed certificate must then
    // fail verification, which proves two things at once: the socket went to the
    // pinned loopback address, and TLS was not relaxed to make it pass.
    const { cert, key } = selfSigned();
    let reached = 0;
    const server = createHttpsServer({ cert, key }, (_request, response) => {
      reached += 1;
      response.writeHead(200, { "content-type": "application/json" });
      response.end("{}");
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const port = (server.address() as AddressInfo).port;

    try {
      await requestPinned(new URL(`https://unresolvable.invalid:${port}/`), "127.0.0.1", {
        timeoutMs: 4000,
        maxBytes: 10_000,
      }).catch((error: PinnedRequestError) => {
        expect(error).toBeInstanceOf(PinnedRequestError);
        expect(error.code).toBe("unreachable");
        // A TLS error, not a DNS error.
        expect(error.message).toMatch(/certificate|self.signed|CERT/i);
      });
      // The TCP connection arrived; only the certificate stopped the request.
      expect(reached).toBe(0);
    } finally {
      server.close();
    }
  });

  it("times out against a socket that accepts and never answers", async () => {
    const server = createNetServer(() => {
      /* accept the connection and stay silent */
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const port = (server.address() as AddressInfo).port;

    try {
      const started = Date.now();
      await expect(
        requestPinned(new URL(`https://silent.test:${port}/`), "127.0.0.1", { timeoutMs: 300, maxBytes: 1000 }),
      ).rejects.toMatchObject({ code: "timeout" });
      expect(Date.now() - started).toBeLessThan(5000);
    } finally {
      server.close();
    }
  });

  it("stops reading a body above the byte cap", async () => {
    const response = new EventEmitter() as unknown as IncomingMessage;
    Object.assign(response, { destroy: () => {} });
    const promise = readCapped(response, 10);
    response.emit("data", Buffer.from("0123456789abc"));
    await expect(promise).rejects.toMatchObject({ code: "too-large" });
  });

  it("returns a small body with its byte count", async () => {
    const response = new EventEmitter() as unknown as IncomingMessage;
    const promise = readCapped(response, 100);
    response.emit("data", Buffer.from('{"ok":true}'));
    response.emit("end");
    await expect(promise).resolves.toEqual({ body: '{"ok":true}', bytes: 11 });
  });
});

/** Test-only certificate: never trusted by the transport, which is the point. */
function selfSigned(): { cert: Buffer; key: Buffer } {
  const certPath = "tests/fixtures/self-signed.crt";
  const keyPath = "tests/fixtures/self-signed.key";
  if (!existsSync(certPath) || !existsSync(keyPath)) {
    throw new Error(
      "missing tests/fixtures/self-signed.{crt,key}; regenerate with `openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj /CN=self-signed.test -keyout tests/fixtures/self-signed.key -out tests/fixtures/self-signed.crt`",
    );
  }
  return { cert: readFileSync(certPath), key: readFileSync(keyPath) };
}
