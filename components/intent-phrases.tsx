import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
import { GOAL_BY_ID } from "@/lib/goals";
import { validIntentEntries } from "@/lib/intent-navigator";

/**
 * Natural-language entry points. Each sentence opens a real goal page built
 * from verified modules; no tool name is required to start.
 */
export function IntentPhrases({ locale }: { locale: "pt" | "en" }) {
  const en = locale === "en";
  const entries = validIntentEntries();

  return (
    <section aria-labelledby="intent-phrases-title" className="rounded-2xl border border-line bg-surface/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker flex items-center gap-1.5">
            <Compass size={11} className="text-accent" aria-hidden="true" />
            {en ? "Start with a sentence" : "Começa por uma frase"}
          </p>
          <h2 id="intent-phrases-title" className="display mt-1.5 text-[calc(21px*var(--ts))] leading-tight sm:text-[calc(25px*var(--ts))]">
            {en ? "Say what you want to make. We open the real path." : "Diz o que queres fazer. Abrimos o caminho real."}
          </h2>
        </div>
        <p className="max-w-[44ch] text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
          {en
            ? "Each sentence leads to a goal page with visual examples, tools, libraries, trails, prompts and next steps."
            : "Cada frase leva a uma página de objetivo com exemplos visuais, ferramentas, bibliotecas, percursos, prompts e próximos passos."}
        </p>
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry) => {
          const goal = GOAL_BY_ID.get(entry.goalId);
          if (!goal) return null;
          return (
            <li key={entry.id}>
              <Link
                href={`/goals/${entry.goalId}`}
                className="group flex h-full flex-col gap-1.5 rounded-xl border border-line bg-surface/60 p-3 transition hover:border-accent/45 hover:bg-surface"
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="text-[calc(13.5px*var(--ts))] font-medium leading-snug text-fg">
                    {en ? entry.phrase.en : entry.phrase.pt}
                  </span>
                  <ArrowUpRight size={12} className="mt-0.5 shrink-0 text-fg-faint transition group-hover:text-accent" aria-hidden="true" />
                </span>
                <span className="text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                  {en ? entry.outcome.en : entry.outcome.pt}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
