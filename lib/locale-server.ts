import { cookies } from "next/headers";
import type { Locale } from "@/lib/i18n";

/**
 * Keep this literal in sync with LOCALE_COOKIE in lib/i18n.tsx. Importing a
 * value from that "use client" module into a server component yields the value
 * undefined at runtime, so the server would always fall back to Portuguese.
 */
const LOCALE_COOKIE = "ddx-locale";

/**
 * The client store is the source of truth; setLocale also writes this cookie so
 * server-rendered pages can pick the right copy on the first request. Without a
 * cookie the product keeps its original Portuguese URLs and content.
 */
export async function getServerLocale(): Promise<Locale> {
  const store = await cookies();
  return store.get(LOCALE_COOKIE)?.value === "en" ? "en" : "pt";
}

export function pick<T>(locale: Locale, pt: T, en: T): T {
  return locale === "en" ? en : pt;
}
