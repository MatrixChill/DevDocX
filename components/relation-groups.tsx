import Link from "next/link";
import { ArrowRight, Compass, Sparkles, Wand2 } from "lucide-react";
import type { RelationGroup, RelationItem } from "@/lib/relations";
import type { Locale } from "@/lib/i18n";
import { ResourceMark } from "@/components/resource-mark";

function HrefFor(item: RelationItem): string | null {
  if (item.resource) return `/resources/${item.resource.slug}`;
  if (item.trail) return `/tutorials/${item.trail.slug}`;
  if (item.prompt) return `/prompts/${item.prompt.slug}`;
  if (item.effect) return `/effects/${item.effect.id}`;
  return null;
}

function LabelFor(item: RelationItem): string {
  return item.resource?.name ?? item.trail?.title ?? item.prompt?.title ?? item.effect?.name ?? "";
}

function GroupIcon({ id }: { id: RelationGroup["id"] }) {
  if (id === "trails") return <Compass size={13} />;
  if (id === "effects") return <Sparkles size={13} />;
  if (id === "prompts") return <Wand2 size={13} />;
  return <ArrowRight size={13} />;
}

export function RelationGroups({ groups, locale }: { groups: RelationGroup[]; locale: Locale }) {
  if (groups.length === 0) return null;
  const en = locale === "en";
  return (
    <section className="space-y-3" aria-labelledby="relation-groups-title">
      <div>
        <p className="kicker">{en ? "Derived from declared fields" : "Derivado de campos declarados"}</p>
        <h2 id="relation-groups-title" className="display mt-1 text-[calc(21px*var(--ts))]">
          {en ? "Paths around this resource" : "Caminhos à volta deste recurso"}
        </h2>
        <p className="mt-1 max-w-[72ch] text-[calc(12px*var(--ts))] leading-relaxed text-fg-muted">
          {en
            ? "Category, tags, pricing, licence, compatibility, trails and prompts. No compatibility is inferred from a name and no model is required."
            : "Categoria, tags, preço, licença, compatibilidade, percursos e prompts. Nenhuma compatibilidade é inferida do nome e nenhum modelo é necessário."}
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {groups.map((group) => (
          <div key={group.id} className="rounded-xl border border-line bg-surface/40 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-1.5 text-[calc(13.5px*var(--ts))] font-semibold">
                  <span className="text-accent">
                    <GroupIcon id={group.id} />
                  </span>
                  {group.title[locale]}
                </h3>
                <p className="mt-1 text-[calc(10.5px*var(--ts))] leading-relaxed text-fg-faint">{group.note[locale]}</p>
              </div>
              <span className="font-mono text-[calc(10px*var(--ts))] text-fg-faint">{group.items.length}</span>
            </div>
            <ul className="mt-3 space-y-1.5">
              {group.items.map((item) => {
                const href = HrefFor(item);
                if (!href) return null;
                return (
                  <li key={`${group.id}-${href}`}>
                    <Link
                      href={href}
                      className="group flex items-start gap-2 rounded-md border border-transparent px-1.5 py-1.5 transition hover:border-line hover:bg-surface-2/60"
                    >
                      {item.resource ? (
                        <ResourceMark
                          slug={item.resource.slug}
                          name={item.resource.name}
                          aliases={item.resource.aliases}
                          size={22}
                          className="mt-0.5 shrink-0"
                        />
                      ) : (
                        <span className="mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded border border-line text-fg-faint">
                          <GroupIcon id={group.id} />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block text-[calc(12px*var(--ts))] font-medium leading-snug transition group-hover:text-accent">
                          {LabelFor(item)}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-[calc(10.5px*var(--ts))] leading-snug text-fg-faint">
                          {item.reason}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
