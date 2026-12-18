"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useI18n } from "@/lib/i18n";

const ITEMS = [
  { href: "/security", pt: "Hub", en: "Hub" },
  { href: "/security/lab", pt: "Security Lab", en: "Security Lab" },
  { href: "/security/ai", pt: "IA e segurança", en: "AI security" },
  { href: "/security/research", pt: "Investigação", en: "Research" },
  { href: "/security/knowledge", pt: "Conhecimento", en: "Knowledge" },
];

export function SecurityNav() {
  const pathname = usePathname();
  const { locale } = useI18n();
  return (
    <nav className="sec-subnav" aria-label={locale === "en" ? "Cybersecurity sections" : "Secções de cibersegurança"}>
      {ITEMS.map((item) => {
        const active = item.href === "/security" ? pathname === "/security" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={clsx("sec-subnav__link", active && "is-active")}
          >
            <span aria-hidden="true" className="sec-subnav__marker" />
            {locale === "en" ? item.en : item.pt}
          </Link>
        );
      })}
    </nav>
  );
}
