import type { Locale } from "@/lib/i18n";

/**
 * API responses are not rendered by the locale provider, so they read the
 * selected language from the same cookie the UI writes. An explicit header wins
 * for non-browser clients; otherwise English is used only when the request says
 * so. There is no hidden third state: unknown values fall back to Portuguese.
 */
export function requestLocale(request: Request): Locale {
  const header = request.headers.get("x-ddx-locale");
  if (header === "en" || header === "pt") return header;
  const cookie = request.headers.get("cookie")?.match(/(?:^|;\s*)ddx-locale=(en|pt)/)?.[1];
  if (cookie === "en" || cookie === "pt") return cookie;
  const accept = request.headers.get("accept-language")?.toLowerCase() ?? "";
  return accept.startsWith("en") || accept.includes(",en") ? "en" : "pt";
}

export const API_MESSAGES = {
  pt: {
    tooMany: "Demasiados pedidos. Tenta novamente dentro de um minuto.",
    tooManyShort: "Demasiados pedidos.",
    invalid: "Parâmetros inválidos.",
  },
  en: {
    tooMany: "Too many requests. Try again in a minute.",
    tooManyShort: "Too many requests.",
    invalid: "Invalid parameters.",
  },
} as const;
