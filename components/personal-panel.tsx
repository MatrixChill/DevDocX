"use client";

import Link from "next/link";
import { ArrowRight, Compass, Layers, Sparkles } from "lucide-react";
import { PACK_BY_SLUG } from "@/lib/packs";
import { TRAIL_BY_SLUG } from "@/lib/trails";
import { recommend, useProfile } from "@/lib/profile";
import { useI18n } from "@/lib/i18n";
import { TRAIL_LEVEL_LABELS_EN, trailFor } from "@/lib/editorial";
import { packFor } from "@/lib/support-editorial";
import { openOnboarding } from "@/components/onboarding";

export function PersonalPanel() {
  const { profile, ready } = useProfile();
  const { locale, t } = useI18n();

  if (!ready) {
    return <div className="glass-panel h-[132px] rounded-2xl" aria-hidden="true" />;
  }

  if (!profile) {
    return (
      <div className="glass-panel relative overflow-hidden rounded-2xl p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/[0.09] blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-[52ch]">
            <p className="kicker">Onboarding</p>
            <h2 className="display mt-1.5 text-[calc(22px*var(--ts))]">{t("personal.title")}</h2>
            <p className="mt-1.5 text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
              {t("personal.body")}
            </p>
          </div>
          <button
            type="button"
            onClick={openOnboarding}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-4 text-[calc(12.5px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
          >
            {t("personal.cta")} <ArrowRight size={13} />
          </button>
        </div>
      </div>
    );
  }

  const pick = recommend(profile);
  const baseTrail = TRAIL_BY_SLUG.get(pick.trail);
  const basePack = PACK_BY_SLUG.get(pick.pack);
  const trail = baseTrail ? trailFor(baseTrail, locale) : undefined;
  const pack = basePack ? packFor(basePack, locale) : undefined;
  const labels = profile.interests.length > 0 ? profile.interests.slice(0, 3).join(" · ") : t("personal.allCatalogue");

  return (
    <div className="glass-panel relative overflow-hidden rounded-2xl p-5 sm:p-6">
      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-accent/[0.08] blur-3xl" />
      <div className="relative flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">{t("personal.forYou")}</p>
          <h3 className="display mt-1 text-[calc(22px*var(--ts))]">
            {profile.level === "guided" ? t("personal.guidedTitle") : t("personal.directTitle")}
          </h3>
          <p className="mt-1 text-[calc(12px*var(--ts))] text-fg-faint">
            {profile.level === "guided" ? t("personal.guided") : t("personal.direct")} · {labels}
          </p>
        </div>
        <button type="button" onClick={openOnboarding} className="text-[calc(12px*var(--ts))] text-fg-faint underline underline-offset-2 hover:text-fg">
          {t("personal.adjust")}
        </button>
      </div>

      <div className="relative mt-4 grid gap-2.5 sm:grid-cols-2">
        {trail && (
          <Link
            href={`/tutorials/${trail.slug}`}
            className="group flex items-start gap-3 rounded-xl border border-line bg-surface/50 p-3.5 transition hover:border-accent/40 hover:bg-surface"
          >
            <Compass size={15} className="mt-0.5 shrink-0 text-accent" />
            <span className="min-w-0">
              <span className="block text-[calc(12.5px*var(--ts))] font-medium">
                {trail.title}
              </span>
              <span className="mt-0.5 block text-[calc(12px*var(--ts))] text-fg-faint">
                {t("personal.trail")} · {trail.minutes} min · {trail.steps.length} {locale === "en" ? "steps" : "passos"}
              </span>
            </span>
            <ArrowRight size={14} className="ml-auto shrink-0 text-fg-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
          </Link>
        )}
        {pack && (
          <Link
            href={`/packs/${pack.slug}`}
            className="group flex items-start gap-3 rounded-xl border border-line bg-surface/50 p-3.5 transition hover:border-accent/40 hover:bg-surface"
          >
            <Layers size={15} className="mt-0.5 shrink-0 text-copper" />
            <span className="min-w-0">
              <span className="block text-[calc(12.5px*var(--ts))] font-medium">{pack.name}</span>
              <span className="mt-0.5 block text-[calc(12px*var(--ts))] text-fg-faint">
                {t("personal.pack")} · {pack.items.length} {t("personal.items")} · {locale === "en" ? TRAIL_LEVEL_LABELS_EN[pack.level] : pack.level}
              </span>
            </span>
            <ArrowRight size={14} className="ml-auto shrink-0 text-fg-faint transition group-hover:translate-x-0.5 group-hover:text-copper" />
          </Link>
        )}
      </div>

      <div className="relative mt-3 flex flex-wrap items-center gap-3 text-[calc(12px*var(--ts))] text-fg-faint">
        <Link href="/assistant" className="inline-flex items-center gap-1 hover:text-fg">
          <Sparkles size={11} /> {t("personal.ask")}
        </Link>
        <span aria-hidden="true">·</span>
        <Link href={profile.freeOnly ? "/explore?pricing=free" : "/explore"} className="hover:text-fg">
          {t("personal.explore")}
        </Link>
      </div>
    </div>
  );
}
