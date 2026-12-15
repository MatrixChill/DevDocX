import type { Locale } from "@/lib/i18n";
import type { Resource } from "@/lib/types";

/**
 * One place decides which edition of a resource summary a surface renders.
 * Both editions are checked in; nothing is translated at request time.
 */
export function summaryFor(
  resource: Pick<Resource, "summary" | "summaryEn">,
  locale: Locale,
): string {
  return locale === "en" ? resource.summaryEn : resource.summary;
}
