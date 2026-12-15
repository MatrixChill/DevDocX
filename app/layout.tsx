import type { Metadata, Viewport } from "next";
import { Inter_Tight, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "./styles/motion-fx.css";
import { Shell, type CommandEntry, type NavGroup } from "@/components/shell";
import { VISUAL_STYLES } from "@/lib/styles";
import { PROMPTS } from "@/lib/prompts";
import { TRAILS } from "@/lib/trails";
import { GROUPS, categoriesInGroup } from "@/lib/taxonomy";
import { GROUP_COUNTS, CATALOG_STATS, categoryCount } from "@/lib/catalog";
import { preferencesScript } from "@/lib/preferences";
import { PointerGlow } from "@/components/pointer-glow";
import { GuidedTour } from "@/components/guided-tour";
import { LocaleProvider, localeScript, type Locale } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale-server";
import { PROMPT_CATEGORY_LABELS_EN, promptFor, trailFor } from "@/lib/editorial";

const ui = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const code = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-code",
  display: "swap",
  // The mono face is used for small labels, never for the first screen of the
  // home page. Keeping it out of the preload queue leaves bandwidth for the
  // display and UI faces, which the LCP paragraph and title need (measured:
  // FCP = LCP = 3.3 s under applied Slow 4G before this change).
  preload: false,
});

const metadataBase = new URL("https://devdocx-web.vercel.app");

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const en = locale === "en";
  const title = en
    ? "DevDocX — Everything a developer needs. In one place."
    : "DevDocX — Tudo o que um programador precisa. Num só lugar.";
  const description = en
    ? "An open catalogue of development tools, AI, design and productivity. Search, filters, comparison, skills, MCPs and visual styles — with declared sources and verification."
    : "Catálogo aberto de ferramentas de desenvolvimento, IA, design e produtividade. Pesquisa, filtros, comparação, skills, MCPs e estilos visuais — com fontes e verificação declaradas.";
  return {
    metadataBase,
    title: { default: title, template: "%s · DevDocX" },
    description,
    keywords: [
      "developer tools",
      "design systems",
      "AI agents",
      "skills",
      "MCP servers",
      "dev catalog",
      "DevDocX",
    ],
    applicationName: "DevDocX",
    authors: [{ name: "DevDocX contributors" }],
    openGraph: {
      type: "website",
      title,
      description: en
        ? "Discover, compare and build with a verified catalogue of development, AI and design tools."
        : "Descobre, compara e constrói com um catálogo verificado de ferramentas de desenvolvimento, IA e design.",
      siteName: "DevDocX",
      locale: en ? "en_GB" : "pt_PT",
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
  };
}


export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#08090b" },
    { media: "(prefers-color-scheme: light)", color: "#f6f4ee" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const nav: NavGroup[] = GROUPS.map((group) => ({
  id: group.id,
  name: group.name,
  blurb: group.blurb,
  count: GROUP_COUNTS.get(group.id) ?? 0,
  categories: categoriesInGroup(group.id).map((c) => ({
    slug: c.slug,
    name: c.name,
    icon: c.icon,
    count: categoryCount(c.slug),
  })),
}));

function buildCommands(locale: Locale): CommandEntry[] {
  const en = locale === "en";
  return [
    ...VISUAL_STYLES.map((style) => ({
      kind: "style" as const,
      href: `/design/${style.id}`,
      label: style.name,
      hint: en ? "Visual style" : "Estilo visual",
    })),
    ...PROMPTS.map((prompt) => ({
      kind: "prompt" as const,
      href: `/prompts/${prompt.slug}`,
      label: promptFor(prompt, locale).title,
      hint: en ? PROMPT_CATEGORY_LABELS_EN[prompt.category] ?? prompt.category : prompt.category,
    })),
    ...TRAILS.map((trail) => ({
      kind: "trail" as const,
      href: `/tutorials/${trail.slug}`,
      label: trailFor(trail, locale).title,
      hint: en ? "Guided trail" : "Percurso guiado",
    })),
  ];
}

const themeScript = `(function(){try{var t=localStorage.getItem('ddx-theme')||'ink';if(['ink','paper','amoled'].indexOf(t)===-1)t='ink';document.documentElement.dataset.theme=t;var l='guided';try{var p=JSON.parse(localStorage.getItem('ddx-profile')||'null');if(p&&p.level==='direct')l='direct';}catch(e){}document.documentElement.dataset.level=l;}catch(e){}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getServerLocale();
  const commands = buildCommands(locale);
  return (
    <html lang={locale} data-locale={locale} data-theme="ink" data-level="guided" data-effects="full" data-scroll-behavior="smooth" suppressHydrationWarning className={`${ui.variable} ${display.variable} ${code.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: localeScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="catalog-size" content={String(CATALOG_STATS.total)} />
      </head>
      <body>
        <LocaleProvider initialLocale={locale}>
          <Shell nav={nav} commands={commands}>
            {children}
          </Shell>
          <GuidedTour />
          <PointerGlow />
        </LocaleProvider>
      </body>
    </html>
  );
}
