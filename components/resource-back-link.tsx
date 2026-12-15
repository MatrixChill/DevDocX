"use client";

import Link from "next/link";
import { useCallback, useSyncExternalStore } from "react";
import { ArrowLeft } from "lucide-react";
import { rememberReturn } from "@/components/resource-open-link";
import { useI18n } from "@/lib/i18n";

type ReturnState = { path: string; y: number; at: number };

const subscribe = () => () => {};

/**
 * Returns to the exact listing URL the card came from and asks the shell to
 * restore its scroll offset. Falls back to /explore for direct links.
 * useSyncExternalStore keeps the server markup stable while reading the
 * client-only return target, without a post-hydration effect.
 */
export function ResourceBackLink({ slug }: { slug: string }) {
  const { locale } = useI18n();
  const read = useCallback((): string => {
    try {
      const raw = sessionStorage.getItem(`ddx:return:${slug}`);
      if (!raw) return "/explore";
      const state = JSON.parse(raw) as ReturnState;
      if (Date.now() - state.at > 15 * 60_000) return "/explore";
      return state.path;
    } catch {
      return "/explore";
    }
  }, [slug]);

  const from = useSyncExternalStore(subscribe, read, () => "/explore");

  return (
    <Link
      href={from}
      data-return-slug={slug}
      transitionTypes={["nav-back", "resource-close"]}
      onClick={() => rememberReturn(slug)}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-1 text-[calc(13px*var(--ts))] text-fg-muted transition hover:text-fg"
    >
      <ArrowLeft size={14} /> {locale === "en" ? "Back to the catalogue" : "Voltar ao catálogo"}
    </Link>
  );
}
