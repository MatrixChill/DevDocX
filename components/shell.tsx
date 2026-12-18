"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { startTransition, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, ViewTransition } from "react";
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  Bot,
  ChevronDown,
  Command as CommandIcon,
  Compass,
  GitBranch,
  GitCompare,
  GraduationCap,
  Heart,
  Hammer,
  Home,
  Layers,
  LibraryBig,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  Sparkles,
  SwatchBook,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import clsx from "clsx";
import { ThemeToggle } from "@/components/theme-toggle";
import { PwaRegister } from "@/components/pwa-register";
import { Atmosphere } from "@/components/atmosphere";
import { ModeToggle } from "@/components/mode-toggle";
import { openOnboarding } from "@/lib/onboarding-events";
import { OnboardingMount } from "@/components/onboarding-mount";
import { EffectsToggle } from "@/components/effects-toggle";
import { LiquidDefs } from "@/components/liquid-defs";

const CommandPalette = dynamic(() => import("@/components/command-palette"), { ssr: false });
const PageHelp = dynamic(() => import("@/components/page-help").then((mod) => mod.PageHelp), { ssr: false });
import { Icon } from "@/components/icon";
import { ReturnScrollRestorer } from "@/components/resource-open-link";
import { usePageIdentityLabel } from "@/lib/page-identity";
import { MatrixMorph } from "@/components/matrix-morph";
import { MatrixPageEntry } from "@/components/matrix-page-entry";
import { MatrixAmbience } from "@/components/matrix-ambience";
import { RouteVeil } from "@/components/route-veil";
import { ResourceMark } from "@/components/resource-mark";
import { NAV_AREAS, NAV_SEARCH_ALIASES, navAreaForPath, navItemIsActive, navAreaText, navItemText, pageLabel, type NavArea, type NavIconName } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";
import { LocaleToggle } from "@/components/locale-toggle";

export type NavCategory = { slug: string; name: string; icon: string; count: number };
export type NavGroup = { id: string; name: string; blurb: string; count: number; categories: NavCategory[] };

/** Extra destinations the palette can reach, supplied by the server layout. */
export type CommandEntry = {
  kind: "style" | "prompt" | "trail";
  href: string;
  label: string;
  hint?: string;
};

const NAV_ICONS: Record<NavIconName, typeof Home> = {
  home: Home,
  compass: Compass,
  book: BookOpen,
  palette: SwatchBook,
  hammer: Hammer,
  library: LibraryBig,
  bookmark: Bookmark,
  sparkles: Sparkles,
  shield: Shield,
  settings: Settings,
};

function BrandMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 4H4v16h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
      <path d="M16 4h4v16h-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
      <path d="M13.4 8.5 10.6 15.5" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}

export function Shell({
  nav,
  commands = [],
  children,
}: {
  nav: NavGroup[];
  commands?: CommandEntry[];
  children: React.ReactNode;
}) {
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const [mobileOpenAt, setMobileOpenAt] = useState<string | null>(null);
  const mobileOpen = mobileOpenAt === pathname;
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  // The sheet takes focus when it opens and gives it back to the trigger on
  // Escape, so a keyboard user never stays behind the overlay.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setMobileOpenAt(null);
      mobileMenuButtonRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteSeed, setPaletteSeed] = useState("");
  const activeArea = navAreaForPath(pathname);
  const sectionRoot = pathname.split("/").filter(Boolean)[0] ?? "home";
  const lastPath = useRef(pathname);

  // A client-side route change must land the reading focus on the new page,
  // not leave it on a removed card. Comparing against the last path instead
  // of a boolean also keeps React StrictMode's double initial effect quiet.
  useEffect(() => {
    const previous = lastPath.current;
    lastPath.current = pathname;
    if (previous === pathname) return;
    const heading = document.querySelector<HTMLElement>("#conteudo h1");
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    // A stable, testable hydration signal. Server HTML stays fully readable
    // before this; client-only transitions can be asserted after it.
    document.documentElement.dataset.hydrated = "true";
    return () => {
      delete document.documentElement.dataset.hydrated;
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    const onOpen = (event: Event) => {
      const seed = (event as CustomEvent<{ query?: string }>).detail?.query ?? "";
      setPaletteSeed(seed);
      setPaletteOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("ddx:open-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("ddx:open-palette", onOpen);
    };
  }, []);

  return (
    <div className="relative min-h-dvh">
      {/* This boundary deliberately sits outside the page tree. A VT wrapping
          `{children}` becomes the parent of every card boundary and suppresses
          their nested shares; a keyed sibling only draws the section sweep. */}
      <ViewTransition
        key={`section-wipe-${sectionRoot}`}
        enter={{ "section-change": "section-wipe", default: "none" }}
        exit={{ "section-change": "section-wipe", default: "none" }}
        default="none"
      >
        <div className="section-wipe" aria-hidden="true" />
      </ViewTransition>
      <Atmosphere />
      <LiquidDefs />
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink"
      >
        {t("nav.skip")}
      </a>

      <header className="app-header" style={{ viewTransitionName: "site-header" }}>
        <div className="app-header__inner">
          <button
            ref={mobileMenuButtonRef}
            type="button"
            onClick={() => setMobileOpenAt(pathname)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line text-fg-muted transition hover:text-fg lg:hidden"
            aria-label={t("nav.openMenu")}
          >
            <Menu size={18} />
          </button>

          <Link href="/" className="group flex shrink-0 items-center gap-2 pr-1">
            <span className="text-fg transition group-hover:text-accent">
              <BrandMark />
            </span>
            <span className="brand-word text-[calc(17px*var(--ts))] font-semibold tracking-tight">DevDocX</span>
            <span className="hidden font-mono text-[calc(11px*var(--ts))] uppercase tracking-[0.16em] text-fg-faint xl:inline">
              / discover
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-haspopup="dialog"
            className="search-trigger"
            data-tour="search"
          >
            <Search size={16} />
            <span className="truncate">{t("nav.searchPlaceholder")}</span>
            <kbd className="ml-auto hidden shrink-0 items-center gap-0.5 rounded border border-line px-1.5 py-0.5 font-mono text-[calc(12px*var(--ts))] text-fg-faint sm:flex">
              <CommandIcon size={10} />K
            </kbd>
          </button>

          <Link
            href="/assistant"
            aria-label={t("nav.openAi")}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-accent/35 bg-accent/10 px-2.5 text-[calc(13px*var(--ts))] font-medium text-accent transition hover:bg-accent/15 sm:px-3"
          >
            <Sparkles size={15} /> <span className="hidden sm:inline">DevDocX AI</span>
          </Link>

          <div className="hidden items-center gap-0.5 sm:flex">
            <LocaleToggle compact />
            {/* The gear opens settings. The tour keeps its own labelled action
                in the rail footer and in the help panel. */}
            <Link
              href="/settings"
              aria-label={t("nav.settings")}
              aria-current={pathname.startsWith("/settings") ? "page" : undefined}
              title={t("nav.settings")}
              className={clsx(
                "inline-flex h-10 w-10 items-center justify-center rounded-lg transition hover:bg-surface-2 hover:text-fg",
                pathname.startsWith("/settings") ? "text-accent" : "text-fg-muted",
              )}
            >
              <Settings size={16} />
            </Link>
            <ModeToggle />
            <EffectsToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="app-shell">
        <aside className="app-rail" aria-label={t("nav.areas")}>
          <nav className="app-rail__nav">
            {NAV_AREAS.filter((area) => area.rail !== false).map((area) => {
              const IconTag = NAV_ICONS[area.icon];
              const active = activeArea.id === area.id;
              const areaText = navAreaText(area, locale);
              return (
                <Link
                  key={area.id}
                  href={area.href}
                  // A section is not the current page when one of its children
                  // is: the rail can stay highlighted, but only the destination
                  // the visitor opened announces aria-current.
                  aria-current={pathname === area.href ? "page" : undefined}
                  transitionTypes={sectionTransitionTypes(area.href, activeArea)}
                  className={clsx("rail-link", active && "rail-link--active")}
                  title={areaText.description}
                >
                  <span className="rail-link__icon">
                    <IconTag size={19} strokeWidth={active ? 2.15 : 1.7} />
                  </span>
                  <span className="rail-link__label">{areaText.short}</span>
                </Link>
              );
            })}
          </nav>
          <div className="app-rail__foot">
            <button
              type="button"
              onClick={openOnboarding}
              className="rail-link"
              title={t("nav.personalize")}
              aria-label={t("nav.tour")}
            >
              <span className="rail-link__icon">
                <GraduationCap size={18} />
              </span>
              <span className="rail-link__label">{t("nav.tour")}</span>
            </button>
            <Link
              href="/settings"
              className={clsx("rail-link", pathname.startsWith("/settings") && "rail-link--active")}
              aria-current={pathname.startsWith("/settings") ? "page" : undefined}
              title={t("nav.footerSettings")}
            >
              <span className="rail-link__icon">
                <Settings size={18} />
              </span>
              <span className="rail-link__label">{t("nav.settings")}</span>
            </Link>
          </div>
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-60 lg:hidden">
            <button
              className="absolute inset-0 bg-bg-deep/80 backdrop-blur-sm"
              aria-label={t("nav.closeMenu")}
              onClick={() => setMobileOpenAt(null)}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t("nav.menuTitle")}
              className="mobile-sheet absolute inset-x-0 bottom-0 max-h-[86dvh] overflow-y-auto rounded-t-2xl border-t border-line bg-bg px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong" aria-hidden="true" />
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="text-[calc(17px*var(--ts))] font-semibold">{t("nav.menuTitle")}</span>
                <LocaleToggle />
                <button
                  autoFocus
                  onClick={() => setMobileOpenAt(null)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-fg-muted"
                  aria-label={t("nav.closeMenu")}
                >
                  <X size={17} />
                </button>
              </div>
              <Link
                href="/assistant"
                onClick={() => setMobileOpenAt(null)}
                className="mb-3 flex items-center gap-3 rounded-xl border border-accent/30 bg-accent/10 px-3 py-3 text-[calc(14px*var(--ts))] font-medium text-accent"
              >
                <Sparkles size={17} />
                <span className="flex-1">{t("nav.askAi")}</span>
                <ArrowRight size={14} />
              </Link>
              {NAV_AREAS.filter((area) => area.items.length > 0).map((area) => {
                const IconTag = NAV_ICONS[area.icon];
                const areaText = navAreaText(area, locale);
                return (
                  <section key={area.id} className="border-t border-line py-3 first:border-0">
                    <p className="flex items-center gap-2 px-1 pb-1.5 text-[calc(13px*var(--ts))] font-semibold text-fg">
                      <IconTag size={14} className="text-accent" /> {areaText.label}
                    </p>
                    <ul className="grid gap-0.5">
                      {area.items.map((item) => {
                        const itemText = navItemText(item, locale);
                        return (
                        <li key={`${area.id}-${item.href}`}>
                          <Link
                            href={item.href}
                            onClick={() => setMobileOpenAt(null)}
                            aria-current={navItemIsActive(pathname, item.href) ? "page" : undefined}
                            className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-[calc(14px*var(--ts))] text-fg-muted hover:bg-surface-2 hover:text-fg"
                          >
                            <span>{itemText.label}</span>
                            <span className="max-w-[46%] truncate text-right text-[calc(12px*var(--ts))] text-fg-faint">
                              {itemText.hint}
                            </span>
                          </Link>
                        </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
              <div className="mt-2 grid gap-1 border-t border-line pt-3">
                <Link
                  href="/settings"
                  onClick={() => setMobileOpenAt(null)}
                  aria-current={pathname.startsWith("/settings") ? "page" : undefined}
                  className="flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-[calc(14px*var(--ts))] text-fg-muted hover:bg-surface-2 hover:text-fg"
                >
                  <Settings size={15} /> {t("nav.settings")}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpenAt(null);
                    openOnboarding();
                  }}
                  className="flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-left text-[calc(14px*var(--ts))] text-fg-muted hover:bg-surface-2 hover:text-fg"
                >
                  <GraduationCap size={15} /> {t("nav.tour")}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="app-content">
          <ContextBar area={activeArea} pathname={pathname} locale={locale} />
          <main id="conteudo" className="has-bottom-nav min-w-0 pb-20 lg:pb-0">
            <Breadcrumbs pathname={pathname} commands={commands} locale={locale} />
            {children}
          </main>
        </div>
      </div>

      <footer className="site-footer border-t border-line bg-surface/40">
        <div className="mx-auto grid max-w-[1680px] gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-fg">
              <BrandMark size={18} />
              <span className="text-[calc(15px*var(--ts))] font-semibold">DevDocX</span>
            </div>
            <p className="mt-2 max-w-xs text-[calc(13px*var(--ts))] leading-relaxed text-fg-muted">
              {t("nav.footerTagline")}
            </p>
            <p className="mt-3 font-mono text-[calc(12px*var(--ts))] uppercase tracking-[0.14em] text-fg-faint">
              Discover. Build. Evolve.
            </p>
          </div>
          <FooterColumn
            title={t("nav.footerProduct")}
            links={[
              ["/start", t("nav.footerStart")],
              ["/library", t("nav.library")],
              ["/explore", t("nav.footerCatalogue")],
              ["/tutorials", t("nav.footerTrails")],
              ["/prompts", t("nav.footerPrompts")],
              ["/glossary", t("nav.footerGlossary")],
              ["/design", t("nav.footerDesign")],
              ["/packs", t("nav.footerPacks")],
              ["/lab", t("nav.footerLab")],
              ["/mixer", t("nav.footerMixer")],
            ]}
          />
          <FooterColumn
            title={t("nav.footerResources")}
            links={[
              ["/skills", t("nav.footerSkills")],
              ["/compare", t("nav.footerCompare")],
              ["/free", t("nav.footerFree")],
              ["/favorites", t("nav.footerFavorites")],
              ["/assistant", t("nav.footerAssistant")],
              ["/settings", t("nav.footerSettings")],
            ]}
          />
          <div>
            <p className="kicker mb-3">{t("nav.footerProject")}</p>
            <ul className="space-y-2 text-[calc(13px*var(--ts))] text-fg-muted">
              <li>
                <a className="hover:text-fg" href="https://github.com/MatrixChill/DevDocX" target="_blank" rel="noreferrer noopener">
                  GitHub
                </a>
              </li>
              <li>
                <Link className="hover:text-fg" href="/docs">{t("nav.footerDocs")}</Link>
              </li>
              <li>
                <Link className="hover:text-fg" href="/docs/catalog">{t("nav.footerHowWeCurate")}</Link>
              </li>
              <li>
                <Link className="hover:text-fg" href="/docs/sources">{t("nav.footerSources")}</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1680px] flex-col gap-2 border-t border-line px-5 py-4 text-[calc(12px*var(--ts))] text-fg-faint sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} DevDocX · {t("nav.footerCopyright")}</span>
          <span className="font-mono uppercase tracking-[0.12em]">{t("nav.footerNoTracking")}</span>
        </div>
      </footer>

      <MobileNav pathname={pathname} onMore={() => setMobileOpenAt(pathname)} locale={locale} />
      <ReturnScrollRestorer />
      <MatrixAmbience />
      <MatrixPageEntry />
      <RouteVeil />
      <MatrixMorph />

      {paletteOpen && (
        <CommandPalette onClose={() => setPaletteOpen(false)} nav={nav} commands={commands} initialQuery={paletteSeed} />
      )}
      <PageHelp pathname={pathname} />
      <OnboardingMount />
      <PwaRegister />
    </div>
  );
}

function Breadcrumbs({ pathname, commands, locale }: { pathname: string; commands: CommandEntry[]; locale: "pt" | "en" }) {
  const clean = pathname.replace(/\/$/, "");
  // A detail page publishes its real name; the raw id never becomes a crumb.
  const identity = usePageIdentityLabel(clean);
  if (pathname === "/" || pathname.startsWith("/resources/")) return null;
  const segments = clean.split("/").filter(Boolean);
  if (segments.length === 0) return null;

  const resolve = (href: string) => {
    if (href === clean && identity) return identity;
    // Command labels are Portuguese only; in English the localised page label
    // must win, or a crumb reads "Definições" inside an English page.
    if (locale === "en") {
      const translated = pageLabel(href, locale);
      if (translated) return translated;
    }
    const direct = commands.find((entry) => entry.href === href);
    if (direct) return direct.label;
    const page = pageLabel(href, locale);
    if (page) return page;
    const last = href.split("/").filter(Boolean).at(-1) ?? "";
    return last.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  };

  const crumbs = segments
    .map((segment, index) => {
      const href = `/${segments.slice(0, index + 1).join("/")}`;
      return { href, label: resolve(href) };
    })
    // `/library/item` is a route prefix, not a page a person can open.
    .filter((crumb) => crumb.href !== "/library/item");

  return (
    <nav aria-label={locale === "en" ? "Breadcrumb" : "Breadcrumb"} className="mx-auto max-w-[1180px] px-5 pt-4">
      <ol className="flex flex-wrap items-center gap-1.5 text-[calc(12.5px*var(--ts))] text-fg-muted">
        <li>
          <Link href="/" className="inline-flex items-center gap-1 hover:text-fg">
            <Home size={12} /> {locale === "en" ? "Home" : "Início"}
          </Link>
        </li>
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.href} className="flex items-center gap-1.5">
              <span aria-hidden="true" className="text-fg-faint">/</span>
              {last ? (
                <span aria-current="page" className="text-fg">{crumb.label}</span>
              ) : (
                <Link href={crumb.href} className="hover:text-fg">{crumb.label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function sectionTransitionTypes(href: string, current: NavArea): string[] {
  const target = navAreaForPath(href);
  if (target.id === current.id) return ["section-change"];
  const from = NAV_AREAS.findIndex((area) => area.id === current.id);
  const to = NAV_AREAS.findIndex((area) => area.id === target.id);
  return ["section-change", to > from ? "section-forward" : "section-back"];
}

function ContextBar({ area, pathname, locale }: { area: NavArea; pathname: string; locale: "pt" | "en" }) {
  const linksRef = useRef<HTMLElement>(null);
  // On a phone the submenu is one scrollable row, so the current page may start
  // off-screen. Bring it into view without touching the vertical position.
  useEffect(() => {
    const row = linksRef.current;
    const active = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!row || !active || row.scrollWidth <= row.clientWidth) return;
    // Scroll this row only. `scrollIntoView` can move the document and aborts a
    // view transition that is running at the same time.
    const left = active.offsetLeft - (row.clientWidth - active.clientWidth) / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: "instant" });
  }, [pathname, area.id]);
  // Home has no submenu, and a destination without items gets no empty band.
  if (area.id === "home" || area.items.length === 0) return null;
  const IconTag = NAV_ICONS[area.icon];
  const areaText = navAreaText(area, locale);
  return (
    <div className="context-bar">
      <div className="context-bar__inner">
        <div className="context-bar__area">
          <IconTag size={15} className="text-accent" />
          <span>{areaText.label}</span>
          <span className="context-bar__description">{areaText.description}</span>
        </div>
        <nav
          ref={linksRef}
          aria-label={`${locale === "en" ? "Navigation for" : "Navegação de"} ${areaText.label}`}
          className="context-bar__links"
        >
          {area.items.map((item) => {
            // A parent destination (for example /design) is not active when a
            // more specific item in the same bar is active. Otherwise the
            // Typography Studio showed two current items at once.
            const active =
              navItemIsActive(pathname, item.href) &&
              !area.items.some(
                (other) =>
                  other.href !== item.href &&
                  other.href.startsWith(`${item.href}/`) &&
                  navItemIsActive(pathname, other.href),
              );
            const itemText = navItemText(item, locale);
            return (
              <Link
                key={`${area.id}-${item.href}`}
                href={item.href}
                aria-current={active ? "page" : undefined}
                transitionTypes={["section-change"]}
                className={clsx("context-link", active && "context-link--active")}
              >
                {itemText.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

function MobileNav({ pathname, onMore, locale }: { pathname: string; onMore: () => void; locale: "pt" | "en" }) {
  const items = [
    { href: "/", label: locale === "en" ? "Home" : "Início", icon: Home },
    { href: "/library", label: locale === "en" ? "Library" : "Biblioteca", icon: Compass },
    { href: "/design", label: locale === "en" ? "Design" : "Design", icon: SwatchBook },
    { href: "/build", label: locale === "en" ? "Build" : "Construir", icon: Hammer },
  ];
  return (
    <nav aria-label={locale === "en" ? "Main navigation" : "Navegação principal"} className="mobile-nav fixed inset-x-0 bottom-0 z-50 lg:hidden">
      <ul className="mx-auto flex max-w-md items-stretch justify-between px-2">
        {items.map((item) => {
          const IconTag = item.icon;
          const active = navItemIsActive(pathname, item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={clsx("mobile-nav__link", active && "mobile-nav__link--active")}
              >
                <IconTag size={19} strokeWidth={active ? 2.2 : 1.8} />
                {item.label}
              </Link>
            </li>
          );
        })}
        <li className="flex-1">
          <button type="button" onClick={onMore} className="mobile-nav__link w-full" aria-label={locale === "en" ? "More areas" : "Mais áreas"}>
            <Menu size={19} />
            {locale === "en" ? "More" : "Mais"}
          </button>
        </li>
      </ul>
    </nav>
  );
}

function FooterColumn({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="kicker mb-3">{title}</p>
      <ul className="space-y-2 text-[calc(13px*var(--ts))] text-fg-muted">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link className="liquid-link hover:text-fg" href={href}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
