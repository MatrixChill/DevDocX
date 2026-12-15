import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { getServerLocale } from "@/lib/locale-server";
import { securityLabsFor } from "@/lib/security-i18n";
import { SecurityLab } from "@/components/security-lab";

export const dynamic = "force-dynamic";

const COPY = {
  pt: {
    title: "Security Lab",
    description:
      "Treze laboratórios locais de cibersegurança com dados fictícios: phishing, URLs, palavras-passe, hashing, sessões, MFA, permissões, logs e deteção.",
    back: "Voltar ao hub",
    eyebrow: "local lab // fictional data",
    heading: "Praticar sem tocar em ninguém.",
    lede:
      "Cada laboratório explica o conceito, o problema, o impacto e a prevenção. Os dados são inventados e o cálculo acontece no teu browser.",
    ruleTitle: "Limite do laboratório",
    rule:
      "Não introduces credenciais reais, não apontes ferramentas para sistemas externos e não uses este material como autorização. O objetivo é reconhecer e defender.",
    count: "laboratórios",
    index: "Índice",
  },
  en: {
    title: "Security Lab",
    description:
      "Thirteen local cybersecurity labs with fictional data: phishing, URLs, passwords, hashing, sessions, MFA, permissions, logs and detection.",
    back: "Back to hub",
    eyebrow: "local lab // fictional data",
    heading: "Practise without touching anyone.",
    lede:
      "Every lab explains the concept, the problem, the impact and prevention. Data is invented and computation happens in your browser.",
    ruleTitle: "Lab boundary",
    rule:
      "Do not enter real credentials, do not point tools at external systems and do not treat this material as authorisation. The goal is recognition and defence.",
    count: "labs",
    index: "Index",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  return { title: copy.title, description: copy.description };
}

export default async function SecurityLabPage() {
  const locale = await getServerLocale();
  const copy = COPY[locale];
  const labs = securityLabsFor(locale);
  return (
    <div>
      <section className="sec-hero">
        <div className="sec-hero__grid" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1120px] px-5 py-10 sm:py-12">
          <Link href="/security" className="sec-note inline-flex items-center gap-1 hover:text-fg">
            <ArrowLeft size={12} aria-hidden="true" /> {copy.back}
          </Link>
          <p className="sec-eyebrow mt-5">
            <ShieldAlert size={13} aria-hidden="true" /> {copy.eyebrow}
          </p>
          <h1 className="sec-title mt-3">{copy.heading}</h1>
          <p className="sec-lede mt-4">{copy.lede}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="sec-chain__node">{labs.length} {copy.count}</span>
            <span className="sec-chain__node">localhost</span>
            <span className="sec-chain__node">no upload</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1120px] px-5 py-8">
        <div className="mb-5 border-l-2 border-warn bg-warn/10 px-4 py-3">
          <p className="text-[calc(12px*var(--ts))] font-semibold text-fg">{copy.ruleTitle}</p>
          <p className="mt-1 max-w-[80ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">{copy.rule}</p>
        </div>
        <SecurityLab labs={labs} />
        <div className="mt-8">
          <h2 className="sec-kicker">{copy.index}</h2>
          <div className="sec-lab-grid mt-3">
            {labs.map((lab) => (
              <div key={lab.id} className="sec-lab-card">
                <p className="sec-lab-card__num">{lab.number}</p>
                <p className="sec-lab-card__title">{lab.title}</p>
                <p className="sec-lab-card__kicker">{lab.kicker}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
