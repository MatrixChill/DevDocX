import Link from "next/link";
import { ArrowUpRight, ChevronDown, Compass, Play, Wrench } from "lucide-react";
import type { DiscoveryAction } from "@/lib/discovery-actions";

/**
 * Discovery actions with progressive disclosure.
 *
 * Two primary actions get the visual weight: try the effect and learn how to
 * implement it. The other eight real actions stay available inside a closed
 * disclosure, so the page does not present ten competing buttons.
 */
export function DiscoveryActions({
  items,
  locale,
}: {
  items: DiscoveryAction[];
  locale: "pt" | "en";
}) {
  if (items.length === 0) return null;
  const en = locale === "en";
  const primaryIds = new Set(["try-now", "implement"]);
  const primary = items.filter((item) => primaryIds.has(item.id));
  const secondary = items.filter((item) => !primaryIds.has(item.id));

  return (
    <section aria-labelledby="discovery-actions-title">
      <p className="kicker flex items-center gap-1.5">
        <Compass size={11} className="text-accent" aria-hidden="true" />
        {en ? "Discovery actions" : "Ações de descoberta"}
      </p>
      <h2 id="discovery-actions-title" className="display mt-1.5 text-[calc(20px*var(--ts))] leading-tight">
        {en ? "What do you want to do with this?" : "O que queres fazer com isto?"}
      </h2>
      <p className="mt-1.5 max-w-[68ch] text-[calc(12.5px*var(--ts))] leading-relaxed text-fg-muted">
        {en
          ? "Start with the two main actions. The other real paths are one click away under more actions."
          : "Começa pelas duas ações principais. Os outros caminhos reais estão a um clique em mais ações."}
      </p>

      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {primary.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="group flex h-full items-start justify-between gap-2 rounded-lg border border-accent/35 bg-accent/[0.07] p-3 transition hover:border-accent/60 hover:bg-accent/[0.12]"
            >
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-[calc(12.5px*var(--ts))] font-semibold leading-snug text-fg">
                  {item.id === "try-now" ? (
                    <Play size={12} className="shrink-0 text-accent" aria-hidden="true" />
                  ) : (
                    <Wrench size={12} className="shrink-0 text-accent" aria-hidden="true" />
                  )}
                  {item.label}
                </span>
                <span className="mt-0.5 block text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-muted">
                  {item.body}
                </span>
              </span>
              <ArrowUpRight
                size={12}
                className="mt-0.5 shrink-0 text-fg-faint transition group-hover:text-accent"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>

      {secondary.length > 0 && (
        <details className="group mt-2 rounded-lg border border-line bg-surface/50">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-[calc(12px*var(--ts))] font-medium text-fg-muted transition hover:text-fg [&::-webkit-details-marker]:hidden">
            <span>
              {en
                ? `More discovery actions (${secondary.length})`
                : `Mais ações de descoberta (${secondary.length})`}
            </span>
            <ChevronDown
              size={13}
              className="shrink-0 text-fg-faint transition group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ul className="grid gap-1.5 border-t border-line p-2 sm:grid-cols-2">
            {secondary.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="group/item flex h-full items-start justify-between gap-2 rounded-md px-2.5 py-2 transition hover:bg-surface-2"
                >
                  <span className="min-w-0">
                    <span className="block text-[calc(12px*var(--ts))] font-medium leading-snug text-fg group-hover/item:text-accent">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-[calc(11px*var(--ts))] leading-relaxed text-fg-muted">
                      {item.body}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={11}
                    className="mt-0.5 shrink-0 text-fg-faint transition group-hover/item:text-accent"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
