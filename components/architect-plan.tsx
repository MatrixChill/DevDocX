"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  Check,
  CircleAlert,
  Copy,
  Layers,
  ListChecks,
  Plus,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import clsx from "clsx";
import type { ArchitectPlan } from "@/lib/architect";
import { addPlanToWorkspace, planMarkdown } from "@/lib/blueprint";
import { FavoriteButton } from "@/components/favorite-button";
import { Badge } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { securityLayer, securityLayerLabel } from "@/lib/security-role";

const PRICE: Record<string, { pt: string; en: string }> = {
  free: { pt: "gratuito", en: "free" },
  freemium: { pt: "plano gratuito", en: "free plan" },
  trial: { pt: "teste", en: "trial" },
  paid: { pt: "pago", en: "paid" },
  usage: { pt: "uso pago", en: "usage-based" },
  student: { pt: "estudante", en: "student" },
  unknown: { pt: "preço por confirmar", en: "price to confirm" },
};

function Section({
  icon: Icon,
  title,
  children,
  hint,
}: {
  icon: typeof Layers;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line bg-surface/50 p-3.5">
      <h3 className="flex items-center gap-1.5 text-[calc(12.5px*var(--ts))] font-semibold text-fg">
        <Icon size={13} className="text-accent" /> {title}
      </h3>
      {hint && <p className="mt-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">{hint}</p>}
      <div className="mt-2">{children}</div>
    </section>
  );
}

function TechCard({ tech, locale }: { tech: ArchitectPlan["technologies"][number]; locale: "pt" | "en" }) {
  const en = locale === "en";
  const price = PRICE[tech.pricing]?.[locale] ?? tech.pricing;
  const layer = securityLayer(tech);
  const layerText = layer ? securityLayerLabel(layer, locale) : null;
  // "Regras de deteção · Regras de deteção" is noise: the role already says it.
  const showLayer = layerText && !tech.role.toLowerCase().includes(layerText.toLowerCase());
  return (
    <article className="flex flex-col rounded-lg border border-line bg-surface px-2.5 py-2">
      <div className="flex items-start justify-between gap-1.5">
        <div className="min-w-0">
          <p className="font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.08em] text-fg-faint">
            {showLayer ? `${layerText} · ${tech.role}` : tech.role}
          </p>
          <Link href={`/resources/${tech.slug}`} className="text-[calc(13px*var(--ts))] font-semibold leading-snug hover:text-accent">
            {tech.name}
          </Link>
        </div>
        <FavoriteButton slug={tech.slug} name={tech.name} compact />
      </div>
      <p className="mt-1 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">{tech.why}</p>
      <p className="mt-1.5 flex flex-wrap items-center gap-1 font-mono text-[calc(10px*var(--ts))] uppercase tracking-[0.05em] text-fg-faint">
        <span className={tech.pricing === "free" ? "text-ok" : tech.pricing === "unknown" ? "text-warn" : ""}>{price}</span>
        <span aria-hidden="true">·</span>
        <span>{tech.license}</span>
        <Link href={`/resources/${tech.slug}`} className="ml-auto normal-case tracking-normal text-fg-muted hover:text-accent">
          {en ? "Record" : "Ficha"} →
        </Link>
      </p>
    </article>
  );
}

export function ArchitectPlanView({
  plan,
  compact = false,
  contextLabel,
}: {
  plan: ArchitectPlan;
  compact?: boolean;
  contextLabel?: string;
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const [saved, setSaved] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const shownKnowledge = compact ? plan.knowledge.slice(0, 3) : plan.knowledge;
  const shownSteps = compact ? plan.steps.slice(0, 3) : plan.steps;

  function save() {
    const id = addPlanToWorkspace(plan);
    setSaved(id);
  }

  async function copyPlan() {
    try {
      await navigator.clipboard.writeText(planMarkdown(plan));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="rounded-2xl border border-accent/25 bg-accent/[0.035] p-3 sm:p-4" aria-label={en ? "Project plan" : "Plano do projeto"}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.14em] text-accent">
            {contextLabel ?? (en ? "Deterministic project plan" : "Plano de projeto determinístico")}
          </p>
          <h2 className="mt-0.5 text-[calc(15px*var(--ts))] font-semibold leading-snug">{plan.title}</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge tone={plan.difficulty.score >= 4 ? "warn" : "neutral"}>
            {plan.difficulty.score}/5 · {plan.difficulty.label}
          </Badge>
        </div>
      </div>

      <p className="mt-2 max-w-[76ch] text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">{plan.summary}</p>

      {plan.caveat && (
        <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-warn/30 bg-warn/[0.06] px-2.5 py-2 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
          <CircleAlert size={12} className="mt-0.5 shrink-0 text-warn" />
          {plan.caveat}
        </p>
      )}

      <div className={clsx("mt-3 grid gap-2.5", compact ? "" : "lg:grid-cols-2")}>
        <Section icon={BookOpen} title={en ? "Requirements" : "Requisitos"}>
          <ul className="space-y-1">
            {shownKnowledge.map((item) => (
              <li key={item} className="flex gap-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                {item}
              </li>
            ))}
          </ul>
          {compact && plan.knowledge.length > shownKnowledge.length && (
            <p className="mt-1 text-[calc(11px*var(--ts))] text-fg-faint">
              {en ? `+${plan.knowledge.length - shownKnowledge.length} more in the full plan` : `+${plan.knowledge.length - shownKnowledge.length} no plano completo`}
            </p>
          )}
        </Section>

        <Section icon={Layers} title={en ? "Architecture" : "Arquitetura"} hint={en ? "Layers and the decision behind each one." : "Camadas e a decisão por trás de cada uma."}>
          <ul className="space-y-1.5">
            {plan.architecture.map((layer) => (
              <li key={layer.layer} className="text-[calc(12px*var(--ts))] leading-relaxed">
                <span className="font-medium text-fg">{layer.layer}</span>
                <span className="text-fg-faint"> → </span>
                <span className="text-accent/90">{layer.choice}</span>
                <p className="mt-0.5 text-[calc(11.5px*var(--ts))] text-fg-muted">{layer.note}</p>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <div className="mt-3">
        <p className="mb-1.5 flex items-center gap-1.5 text-[calc(12.5px*var(--ts))] font-semibold">
          <Boxes size={13} className="text-accent" /> {en ? "Technologies and why" : "Tecnologias e porquê"}
        </p>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {plan.technologies.map((tech) => (
            <TechCard key={`${tech.role}-${tech.slug}`} tech={tech} locale={locale} />
          ))}
        </div>
      </div>

      {plan.tools.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 flex items-center gap-1.5 text-[calc(12.5px*var(--ts))] font-semibold">
            <Wrench size={13} className="text-accent" /> {en ? "Tools" : "Ferramentas"}
          </p>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {plan.tools.map((tech) => (
              <TechCard key={`${tech.role}-${tech.slug}`} tech={tech} locale={locale} />
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 grid gap-2.5 lg:grid-cols-2">
        <Section icon={ListChecks} title={en ? "Implementation plan" : "Plano de implementação"}>
          <ol className="space-y-2">
            {shownSteps.map((step) => (
              <li key={step.title}>
                <p className="text-[calc(12px*var(--ts))] font-medium text-fg">
                  {step.title.replace(/^\s*\d+[.)]\s*/, "")}
                </p>
                <p className="text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">{step.detail}</p>
                <ul className="mt-1 space-y-0.5">
                  {step.tasks.map((task) => (
                    <li key={task} className="flex gap-1.5 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">
                      <Check size={10} className="mt-[3px] shrink-0" /> {task}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          {compact && plan.steps.length > shownSteps.length && (
            <p className="mt-1 text-[calc(11px*var(--ts))] text-fg-faint">
              {en ? `+${plan.steps.length - shownSteps.length} phases in the full plan` : `+${plan.steps.length - shownSteps.length} fases no plano completo`}
            </p>
          )}
        </Section>

        <div className="space-y-2.5">
          <Section icon={ShieldCheck} title={en ? "Security care" : "Cuidados de segurança"}>
            <ul className="space-y-1">
              {plan.security.slice(0, compact ? 3 : plan.security.length).map((item) => (
                <li key={item} className="flex gap-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-warn/70" />
                  {item}
                </li>
              ))}
            </ul>
          </Section>
          <Section icon={Check} title={en ? "How to validate" : "Como validar"}>
            <ul className="space-y-1">
              {plan.validation.slice(0, compact ? 2 : plan.validation.length).map((item) => (
                <li key={item} className="flex gap-1.5 text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ok/70" />
                  {item}
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>

      {(plan.questions.length > 0 || plan.missing.length > 0 || plan.assumptions.length > 0) && (
        <div className="mt-2.5 rounded-xl border border-line bg-surface/40 px-2.5 py-2">
          <p className="font-mono text-[calc(10.5px*var(--ts))] uppercase tracking-[0.12em] text-fg-faint">
            {en ? "Still open" : "Ainda em aberto"}
          </p>
          <ul className="mt-1 space-y-0.5 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
            {[...plan.questions, ...plan.assumptions].map((item) => (
              <li key={item}>· {item}</li>
            ))}
            {plan.missing.map((item) => (
              <li key={item} className="text-fg-faint">
                · {en ? "Not in the catalogue, so not proposed" : "Sem correspondência no catálogo, por isso não proposto"}: {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={save}
          className="inline-flex h-8 items-center gap-1 rounded-lg bg-accent px-2.5 text-[calc(12px*var(--ts))] font-semibold text-accent-ink transition hover:brightness-105"
        >
          {saved ? <Check size={12} /> : <Plus size={12} />}
          {saved ? (en ? "Added to Workspace" : "No Workspace") : en ? "Add plan to Workspace" : "Adicionar plano ao Workspace"}
        </button>
        {saved && (
          <Link href={`/workspace?project=${saved}`} className="inline-flex h-8 items-center gap-1 rounded-lg border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted hover:border-accent/40 hover:text-fg">
            {en ? "Open project" : "Abrir projeto"} <ArrowUpRight size={11} />
          </Link>
        )}
        <Link
          href={`/build?idea=${encodeURIComponent(plan.title)}`}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted hover:border-accent/40 hover:text-fg"
        >
          {en ? "Customise in Build" : "Personalizar em Criar projeto"}
        </Link>
        <button
          type="button"
          onClick={copyPlan}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-line px-2.5 text-[calc(12px*var(--ts))] text-fg-muted hover:border-accent/40 hover:text-fg"
        >
          <Copy size={11} /> {copied ? (en ? "Copied" : "Copiado") : en ? "Copy plan" : "Copiar plano"}
        </button>
        {plan.learning.length > 0 && (
          <Link href={plan.learning[0]!.href} className="inline-flex h-8 items-center gap-1 px-1 text-[calc(12px*var(--ts))] text-accent hover:underline">
            <BookOpen size={11} /> {plan.learning[0]!.label}
          </Link>
        )}
      </div>
    </section>
  );
}
