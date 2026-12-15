"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const RETURN_KEY = "ddx:return";
const KIND_KEY = "ddx:nav-kind";
const SCROLL_PREFIX = "ddx:scroll:";

type ReturnState = { path: string; y: number; at: number };

function remember(slug: string) {
  try {
    const state: ReturnState = {
      path: `${window.location.pathname}${window.location.search}`,
      y: window.scrollY,
      at: Date.now(),
    };
    sessionStorage.setItem(`ddx:return:${slug}`, JSON.stringify(state));
  } catch {
    /* private mode: browser back still works */
  }
}

export function ResourceOpenLink({
  href,
  slug,
  label,
  className,
  children,
  "data-pointer-card": pointerCard,
}: {
  href: string;
  slug: string;
  /** Optional: when the link already has visible text, that text is a better
   * accessible name than a shortened aria-label. */
  label?: string;
  className?: string;
  children?: React.ReactNode;
  /** Marks the card for the pointer reflection layer on the home grid. */
  "data-pointer-card"?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={className}
      data-pointer-card={pointerCard}
      transitionTypes={["resource-open"]}
      onClick={() => remember(slug)}
    >
      {children}
    </Link>
  );
}

function scrollTo(y: number) {
  // Set the scrolling element as well as the window: a just-finished view
  // transition can leave window.scrollTo temporarily inert in Chromium.
  window.scrollTo({ top: y, behavior: "instant" });
  const root = document.scrollingElement;
  if (root) root.scrollTop = y;
  if (document.body) document.body.scrollTop = y;
}

/**
 * One scroll owner for the app. It distinguishes a push from browser history,
 * restores the exact listing offset for an explicit return, and never lets a
 * stale return target move an unrelated navigation.
 *
 * `scrollRestoration = manual` avoids the browser and Next fighting over the
 * same offset; every restoration here is deterministic.
 */
export function ReturnScrollRestorer() {
  const pathname = usePathname();

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const target = new URL(anchor.href, window.location.href);
      if (target.origin !== window.location.origin) return;
      if (`${target.pathname}${target.search}` === `${window.location.pathname}${window.location.search}`) return;
      // The link island may still be hydrating on a fast return. The shell
      // listener is already live, so copy the return target here as well.
      if (anchor.dataset.returnSlug) rememberReturn(anchor.dataset.returnSlug);
      try {
        sessionStorage.setItem(`${SCROLL_PREFIX}${window.location.pathname}${window.location.search}`, String(window.scrollY));
        sessionStorage.setItem(KIND_KEY, "push");
      } catch {
        /* navigation still works without history hints */
      }
    };

    const onPop = () => {
      try {
        sessionStorage.setItem(KIND_KEY, "pop");
      } catch {
        /* no history hints */
      }
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    let retryUrl = 0;
    let dispose: () => void = () => {};

    // `usePathname` changes before the query string is committed in some
    // production navigations. Read the final URL on the next task, or a return
    // to /explore?q=… would be compared against bare /explore and dropped.
    const run = () => {
      if (cancelled) return;
      retryUrl = 0;
      let pending: ReturnState | null = null;
      try {
        const rawPending = sessionStorage.getItem(RETURN_KEY);
        if (rawPending) pending = JSON.parse(rawPending) as ReturnState;
      } catch {
        /* ignore */
      }
      // A return target written just before navigation still belongs to the
      // detail page's effect for a moment. Only the destination may consume it.
      if (pending && !pending.path.startsWith(pathname)) return;
      const expectedSearch = pending ? pending.path.slice(pathname.length) : "";
      const ready =
        window.location.pathname === pathname &&
        (!expectedSearch || window.location.search === expectedSearch);
      if (!ready && attempts < 40) {
        attempts += 1;
        retryUrl = window.setTimeout(run, 24);
        return;
      }

      const key = `${pathname}${window.location.search}`;
      let kind = "initial";
      try {
        kind = sessionStorage.getItem(KIND_KEY) ?? "initial";
        sessionStorage.removeItem(KIND_KEY);
      } catch {
        /* ignore */
      }

      let target: number | null = null;
      let raw: string | null = null;
      try {
        raw = sessionStorage.getItem(RETURN_KEY);
        // Consume the return intent once, even when it does not apply.
        if (raw) sessionStorage.removeItem(RETURN_KEY);
        if (raw) {
          const state = JSON.parse(raw) as ReturnState;
          if (state.path === key && Date.now() - state.at < 15 * 60_000) target = state.y;
        }
        if (target === null && kind === "pop") {
          const saved = sessionStorage.getItem(`${SCROLL_PREFIX}${key}`);
          if (saved) target = Number(saved);
        }
        if (target === null && kind === "push") target = 0;
      } catch {
        /* private mode: leave the browser default */
      }

      if (target === null) return;
      const value = target;
      let userMoved = false;
      const markMoved = () => {
        userMoved = true;
      };
      const apply = () => {
        if (cancelled || userMoved) return;
        scrollTo(value);
      };

      // A View Transition freezes scrolling while its snapshots are live. The
      // first rAF covers the instant path; the finished promise covers Chromium.
      const first = window.requestAnimationFrame(() => window.requestAnimationFrame(apply));
      const active = (document as Document & {
        activeViewTransition?: { finished: Promise<void> };
      }).activeViewTransition;
      active?.finished.then(apply).catch(() => undefined);
      const late = window.setTimeout(apply, 650);
      // Navigation can start its own transition after this effect runs. Reassert
      // the exact offset briefly; any real wheel/touch/key input cancels it.
      const started = Date.now();
      const retry = window.setInterval(() => {
        if (cancelled || userMoved || Date.now() - started > 4_000) {
          window.clearInterval(retry);
          return;
        }
        apply();
      }, 120);
      window.addEventListener("wheel", markMoved, { passive: true, once: true });
      window.addEventListener("touchstart", markMoved, { passive: true, once: true });
      window.addEventListener("keydown", markMoved, { once: true });

      dispose = () => {
        window.cancelAnimationFrame(first);
        window.clearTimeout(late);
        window.clearInterval(retry);
        window.removeEventListener("wheel", markMoved);
        window.removeEventListener("touchstart", markMoved);
        window.removeEventListener("keydown", markMoved);
      };
    };

    const start = window.setTimeout(run, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(start);
      if (retryUrl) window.clearTimeout(retryUrl);
      dispose();
    };
  }, [pathname]);

  return null;
}

export function rememberReturn(slug: string) {
  try {
    const raw = sessionStorage.getItem(`ddx:return:${slug}`);
    if (!raw) return;
    const state = JSON.parse(raw) as ReturnState;
    if (Date.now() - state.at > 15 * 60_000) return;
    sessionStorage.setItem(RETURN_KEY, JSON.stringify(state));
  } catch {
    /* no return target */
  }
}
