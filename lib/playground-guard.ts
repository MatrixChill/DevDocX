/**
 * Network guard for the API Playground.
 *
 * The allow list already fixes the host, but a hostname can resolve to a private
 * address (DNS rebinding, a compromised upstream, a local override). This module
 * resolves the host and rejects any private, loopback, link-local, multicast or
 * reserved address before a request is sent.
 *
 * Every function is pure apart from `resolvePublicHost`, which takes an injected
 * resolver so tests can prove the decision without network access.
 */
import { lookup } from "node:dns/promises";

export type GuardResult =
  | { ok: true; addresses: string[] }
  | { ok: false; reason: "private-address" | "unresolvable" | "no-address" };

/** IPv4 ranges that must never be reachable from the playground. */
const BLOCKED_V4: [string, number][] = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

function toV4Int(address: string): number | null {
  const parts = address.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    value = (value << 8) + octet;
  }
  return value >>> 0;
}

export function isBlockedIpv4(address: string): boolean {
  const value = toV4Int(address);
  if (value === null) return true;
  return BLOCKED_V4.some(([base, bits]) => {
    const baseValue = toV4Int(base);
    if (baseValue === null) return true;
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    return (value & mask) === (baseValue & mask);
  });
}

/**
 * True for any IPv6 address that is not a global unicast address: loopback,
 * unspecified, link-local, unique-local, multicast, IPv4-mapped private space,
 * 6to4 and Teredo.
 */
export function isBlockedIpv6(address: string): boolean {
  const value = address.toLowerCase().split("%")[0] ?? "";
  if (!value.includes(":")) return true;
  if (value === "::1" || value === "::") return true;
  if (value.startsWith("fe80") || value.startsWith("fc") || value.startsWith("fd")) return true;
  if (value.startsWith("ff")) return true;
  if (value.startsWith("2001:db8")) return true;
  if (value.startsWith("2002:") || value.startsWith("2001:0:")) return true;
  const mapped = value.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped?.[1]) return isBlockedIpv4(mapped[1]);
  return false;
}

export function isPublicAddress(address: string): boolean {
  const family = address.includes(":") ? 6 : 4;
  return family === 4 ? !isBlockedIpv4(address) : !isBlockedIpv6(address);
}

type LookupFn = (
  hostname: string,
) => Promise<{ address: string; family: number }[]>;

/**
 * Resolves a host and rejects it when any answer points inside a private or
 * reserved range. A DNS failure is treated as a refusal, not as permission.
 */
export async function resolvePublicHost(
  hostname: string,
  resolver: LookupFn = async (host) => lookup(host, { all: true, verbatim: true }),
): Promise<GuardResult> {
  let answers: { address: string; family: number }[];
  try {
    answers = await resolver(hostname);
  } catch {
    return { ok: false, reason: "unresolvable" };
  }
  if (answers.length === 0) return { ok: false, reason: "no-address" };
  const addresses = answers.map((answer) => answer.address);
  if (addresses.some((address) => !isPublicAddress(address))) {
    return { ok: false, reason: "private-address" };
  }
  return { ok: true, addresses };
}
